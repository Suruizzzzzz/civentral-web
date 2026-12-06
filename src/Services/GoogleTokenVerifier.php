<?php

namespace App\Services;

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

class GoogleTokenVerifier
{
    private const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
    private const ALLOWED_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
    private const JWKS_CACHE_TTL = 300;

    /** @var string[] */
    private array $allowedClientIds;
    private string $cacheFile;

    /**
     * @param string[] $allowedClientIds
     */
    public function __construct(array $allowedClientIds = [], ?string $cacheFile = null)
    {
        if (!empty($allowedClientIds)) {
            $this->allowedClientIds = array_values(array_filter(array_map('trim', $allowedClientIds)));
        } else {
            $raw = (string) (getenv('GOOGLE_CLIENT_IDS') ?: ($_ENV['GOOGLE_CLIENT_IDS'] ?? ''));
            $this->allowedClientIds = array_values(array_filter(array_map('trim', explode(',', $raw))));
        }

        $this->cacheFile = $cacheFile ?? (rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'civentral_google_jwks.json');
    }

    /**
     * Verify a Google OIDC id_token and return normalized claims.
     *
     * @throws InvalidArgumentException when the token is invalid, expired, or unverified
     * @throws RuntimeException when Google OAuth is misconfigured or JWKS cannot be fetched
     */
    public function verifyIdToken(string $idToken): array
    {
        $idToken = trim($idToken);
        if ($idToken === '') {
            throw new InvalidArgumentException('Google ID token is required.');
        }

        if (empty($this->allowedClientIds)) {
            throw new RuntimeException('GOOGLE_CLIENT_IDS is not configured.');
        }

        $decoded = $this->decodeWithJwks($idToken);

        $iss = (string) ($decoded['iss'] ?? '');
        if (!in_array($iss, self::ALLOWED_ISSUERS, true)) {
            throw new InvalidArgumentException('Invalid Google token issuer.');
        }

        $aud = (string) ($decoded['aud'] ?? '');
        if ($aud === '' || !in_array($aud, $this->allowedClientIds, true)) {
            throw new InvalidArgumentException('Invalid Google token audience.');
        }

        $sub = trim((string) ($decoded['sub'] ?? ''));
        if ($sub === '') {
            throw new InvalidArgumentException('Google token is missing subject identifier.');
        }

        $email = strtolower(trim((string) ($decoded['email'] ?? '')));
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Google token does not contain a valid email.');
        }

        $emailVerified = $decoded['email_verified'] ?? false;
        if ($emailVerified !== true && $emailVerified !== 'true') {
            throw new InvalidArgumentException('Google email address is not verified.');
        }

        return [
            'sub' => $sub,
            'email' => $email,
            'email_verified' => true,
            'given_name' => trim((string) ($decoded['given_name'] ?? '')),
            'family_name' => trim((string) ($decoded['family_name'] ?? '')),
            'name' => trim((string) ($decoded['name'] ?? '')),
            'picture' => !empty($decoded['picture']) ? (string) $decoded['picture'] : null,
        ];
    }

    private function decodeWithJwks(string $idToken): array
    {
        $usedCache = false;
        $jwks = $this->loadJwks($usedCache);

        try {
            $keys = JWK::parseKeySet($jwks);
            $decoded = JWT::decode($idToken, $keys);
            return json_decode(json_encode($decoded), true) ?: [];
        } catch (Throwable $e) {
            // If we decoded against a cached JWKS, refresh once in case Google rotated keys.
            if ($usedCache) {
                try {
                    $freshJwks = $this->fetchJwksFromGoogle();
                    $this->saveJwksCache($freshJwks);
                    $keys = JWK::parseKeySet($freshJwks);
                    $decoded = JWT::decode($idToken, $keys);
                    return json_decode(json_encode($decoded), true) ?: [];
                } catch (Throwable $retryException) {
                    throw new InvalidArgumentException('Invalid or expired Google ID token.', 0, $retryException);
                }
            }

            throw new InvalidArgumentException('Invalid or expired Google ID token.', 0, $e);
        }
    }

    private function loadJwks(bool &$usedCache): array
    {
        if (is_file($this->cacheFile)) {
            $mtime = @filemtime($this->cacheFile);
            if ($mtime !== false && (time() - $mtime) < self::JWKS_CACHE_TTL) {
                $cached = @file_get_contents($this->cacheFile);
                if (is_string($cached) && $cached !== '') {
                    $decoded = json_decode($cached, true);
                    if (is_array($decoded) && !empty($decoded['keys'])) {
                        $usedCache = true;
                        return $decoded;
                    }
                }
            }
        }

        $usedCache = false;
        $jwks = $this->fetchJwksFromGoogle();
        $this->saveJwksCache($jwks);
        return $jwks;
    }

    private function fetchJwksFromGoogle(): array
    {
        if (!function_exists('curl_init')) {
            throw new RuntimeException('cURL extension is required to verify Google ID tokens.');
        }

        $ch = curl_init(self::GOOGLE_JWKS_URL);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);

        $response = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($response === false || $httpCode !== 200) {
            throw new RuntimeException('Unable to fetch Google JWKS: ' . ($curlError ?: "HTTP {$httpCode}"));
        }

        $jwks = json_decode($response, true);
        if (!is_array($jwks) || empty($jwks['keys'])) {
            throw new RuntimeException('Invalid JWKS payload received from Google.');
        }

        return $jwks;
    }

    private function saveJwksCache(array $jwks): void
    {
        $encoded = json_encode($jwks);
        if ($encoded !== false) {
            @file_put_contents($this->cacheFile, $encoded, LOCK_EX);
        }
    }
}
