<?php
// Prevent session lock issues during long DB queries
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');

// 1. Dynamic CORS Configuration
$allowedOrigins = [
    'http://localhost',
    'http://localhost:80',
    'http://localhost:3000',
    'http://127.0.0.1',
    'http://127.0.0.1:80'
];

if (isset($_SERVER['HTTP_ORIGIN'])) {
    $origin = $_SERVER['HTTP_ORIGIN'];
    if (in_array($origin, $allowedOrigins) || preg_match('/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Access-Control-Allow-Credentials: true');
    }
}

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// Preflight Handling
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../src/Services/AuditLogger.php';
if (file_exists(__DIR__ . '/../../vendor/autoload.php')) {
    require_once __DIR__ . '/../../vendor/autoload.php';
}
if (file_exists(__DIR__ . '/../../src/Services/JwtService.php')) {
    require_once __DIR__ . '/../../src/Services/JwtService.php';
}

// Response Helper
function respond(array $payload, int $statusCode = 200): void {
    http_response_code($statusCode);
    echo json_encode($payload);
    exit;
}

function getHeaderValue(string $headerName): ?string {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    foreach ($headers as $k => $v) {
        if (is_string($k) && strcasecmp($k, $headerName) === 0 && is_string($v)) {
            return trim($v);
        }
    }
    $serverKey = 'HTTP_' . strtoupper(str_replace('-', '_', $headerName));
    if (isset($_SERVER[$serverKey]) && is_string($_SERVER[$serverKey])) {
        return trim($_SERVER[$serverKey]);
    }
    return null;
}

function resolveAuthenticatedStaffContext($db): ?array {
    $userId = null;
    $authHeader = getHeaderValue('Authorization');
    if ($authHeader !== null && preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
        $jwt = trim($matches[1]);
        if ($jwt !== '' && class_exists('\App\Services\JwtService')) {
            try {
                $jwtSvc = new \App\Services\JwtService();
                $claims = $jwtSvc->verifyToken($jwt);
                if (is_array($claims) && !empty($claims['user_id'])) {
                    $userId = (int)$claims['user_id'];
                }
            } catch (\Throwable $e) {
                return null;
            }
        }
        if (!$userId) {
            return null;
        }
    } elseif (!empty($_SESSION['user_id'])) {
        $userId = (int)$_SESSION['user_id'];
    }

    if (!$userId || $userId <= 0) {
        return null;
    }

    $rows = $db->query(
        "SELECT u.user_id, u.role_id, r.role_prefix, r.is_global_access, r.is_system_role, p.department_id
         FROM users u
         LEFT JOIN roles r ON u.role_id = r.role_id
         LEFT JOIN positions p ON u.position_id = p.position_id
         WHERE u.user_id = :user_id
         LIMIT 1",
        ['user_id' => $userId]
    );

    if (empty($rows) || !is_array($rows[0])) {
        return null;
    }

    $row = $rows[0];
    $rolePrefix = strtoupper(trim((string)($row['role_prefix'] ?? '')));
    $isSuperadmin = !empty($row['is_global_access']) || in_array($rolePrefix, ['SA', 'SADM'], true);

    return [
        'user_id'          => (int)$row['user_id'],
        'role_id'          => isset($row['role_id']) ? (int)$row['role_id'] : null,
        'role_prefix'      => $rolePrefix,
        'is_global_access' => !empty($row['is_global_access']),
        'is_system_role'   => !empty($row['is_system_role']),
        'is_superadmin'    => $isSuperadmin,
        'department_id'    => !empty($row['department_id']) ? (int)$row['department_id'] : null,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    // 4. GET Handler (Fetch system audit logs with server-enforced department scoping)
    if ($method === 'GET') {
        $authCtx = resolveAuthenticatedStaffContext($db);
        if ($authCtx === null) {
            respond([
                'status' => 'error',
                'message' => 'Unauthorized. Authentication required.'
            ], 401);
        }

        if (!$authCtx['is_superadmin'] && empty($authCtx['department_id'])) {
            respond([
                'status' => 'error',
                'message' => 'Forbidden. No department scope assigned.'
            ], 403);
        }

        $whereClauses = [];
        $bindings = [];

        if ($authCtx['is_superadmin']) {
            $reqDeptId = filter_var($_GET['department_id'] ?? null, FILTER_VALIDATE_INT);
            if ($reqDeptId && $reqDeptId > 0) {
                $whereClauses[] = 'al.department_id = :department_id';
                $bindings['department_id'] = (int)$reqDeptId;
            }
        } else {
            // Forcibly lock non-superadmin staff to their own department scope
            $whereClauses[] = 'al.department_id = :department_id';
            $bindings['department_id'] = (int)$authCtx['department_id'];
        }

        $reqModule = trim((string)($_GET['module'] ?? ''));
        if ($reqModule !== '' && strtolower($reqModule) !== 'all') {
            $whereClauses[] = '(m.module_name = :module_name OR al.target_table = :module_table)';
            $bindings['module_name'] = $reqModule;
            $bindings['module_table'] = $reqModule;
        }

        $reqAction = trim((string)($_GET['action'] ?? ''));
        if ($reqAction !== '' && strtolower($reqAction) !== 'all') {
            $whereClauses[] = 'al.action LIKE :action_filter';
            $bindings['action_filter'] = '%' . $reqAction . '%';
        }

        $limit = filter_var($_GET['limit'] ?? 1000, FILTER_VALIDATE_INT);
        $limit = ($limit && $limit > 0) ? min(1000, (int)$limit) : 1000;

        $whereSql = !empty($whereClauses) ? ('WHERE ' . implode(' AND ', $whereClauses)) : '';

        $sqlLogs = "SELECT al.*, 
                           u.user_id, u.first_name, u.last_name, u.email, u.profile_picture,
                           r.role_name, r.role_prefix,
                           d.department_id, d.department_name, d.department_code,
                           m.module_id, m.module_name
                    FROM audit_logs al
                    LEFT JOIN users u ON al.actor_user_id = u.user_id
                    LEFT JOIN roles r ON u.role_id = r.role_id
                    LEFT JOIN departments d ON al.department_id = d.department_id
                    LEFT JOIN modules m ON al.module_id = m.module_id
                    {$whereSql}
                    ORDER BY al.created_at DESC
                    LIMIT {$limit}";
        $rawLogs = $db->query($sqlLogs, $bindings) ?: [];

        $logs = [];
        foreach ($rawLogs as $row) {
            $logs[] = [
                'audit_id' => $row['audit_id'],
                'actor_user_id' => $row['actor_user_id'],
                'session_id' => $row['session_id'],
                'department_id' => $row['department_id'],
                'module_id' => $row['module_id'],
                'resource_id' => $row['resource_id'],
                'action' => $row['action'],
                'target_table' => $row['target_table'],
                'target_id' => $row['target_id'],
                'description' => $row['description'],
                'ip_address' => $row['ip_address'],
                'request_method' => $row['request_method'],
                'request_uri' => $row['request_uri'],
                'browser' => $row['browser'],
                'operating_system' => $row['operating_system'],
                'status' => $row['status'],
                'context_json' => $row['context_json'],
                'created_at' => $row['created_at'],
                'users' => $row['user_id'] ? [
                    'user_id' => $row['user_id'],
                    'first_name' => $row['first_name'],
                    'last_name' => $row['last_name'],
                    'email' => $row['email'],
                    'profile_picture' => $row['profile_picture'],
                    'roles' => [
                        'role_name' => $row['role_name'],
                        'role_prefix' => $row['role_prefix']
                    ]
                ] : null,
                'departments' => $row['department_id'] ? [
                    'department_id' => $row['department_id'],
                    'department_name' => $row['department_name'],
                    'department_code' => $row['department_code']
                ] : null,
                'modules' => $row['module_id'] ? [
                    'module_id' => $row['module_id'],
                    'module_name' => $row['module_name']
                ] : null
            ];
        }

        if ($authCtx['is_superadmin']) {
            $departments = $db->query("SELECT department_id, department_code, department_name FROM departments ORDER BY department_name ASC");
        } else {
            $departments = $db->query(
                "SELECT department_id, department_code, department_name FROM departments WHERE department_id = :department_id ORDER BY department_name ASC",
                ['department_id' => (int)$authCtx['department_id']]
            );
        }
        $modules = $db->query("SELECT module_id, module_name FROM modules ORDER BY module_name ASC");

        respond([
            'status' => 'success',
            'data' => $logs ?: [],
            'departments' => $departments ?: [],
            'modules' => $modules ?: []
        ]);
    }

    // 5. POST Handler (Record audit event via Superadmin session OR X-Internal-Service-Key)
    if ($method === 'POST') {
        $submittedServiceKey = getHeaderValue('X-Internal-Service-Key');
        $configuredServiceKey = trim((string)($_ENV['CIVENTRAL_INTERNAL_SERVICE_KEY'] ?? getenv('CIVENTRAL_INTERNAL_SERVICE_KEY') ?: ''));
        $isInternalServiceCall = false;

        if ($submittedServiceKey !== null) {
            if ($configuredServiceKey === '' || !hash_equals($configuredServiceKey, $submittedServiceKey)) {
                respond([
                    'status' => 'error',
                    'message' => 'Unauthorized internal service key.'
                ], 401);
            }
            $isInternalServiceCall = true;
        } else {
            $sessionUserId = $_SESSION['user_id'] ?? null;
            if (!$sessionUserId) {
                respond([
                    'status' => 'error',
                    'message' => 'Unauthorized session. Please sign in to manage audit logs.'
                ], 401);
            }

            $currentUserRoles = $db->select('roles', ['role_id' => $_SESSION['role_id'] ?? 0]);
            $isAuthorized = false;
            if (!empty($currentUserRoles)) {
                $userRole = $currentUserRoles[0];
                if (
                    !empty($userRole['is_global_access']) ||
                    strtoupper($userRole['role_prefix'] ?? '') === 'SA' ||
                    strtoupper($userRole['role_prefix'] ?? '') === 'SADM' ||
                    !empty($userRole['is_system_role'])
                ) {
                    $isAuthorized = true;
                }
            }
            if (!$isAuthorized) {
                respond([
                    'status' => 'error',
                    'message' => 'Forbidden. You do not have administrative privileges to manage system audit logs.'
                ], 403);
            }
        }

        $rawInput = file_get_contents('php://input');
        $data = json_decode($rawInput, true) ?? $_POST;

        // Prevent actor impersonation for browser calls; allow explicit actor_user_id only on verified internal service calls
        $actorUserId = $isInternalServiceCall
            ? (filter_var($data['actor_user_id'] ?? null, FILTER_VALIDATE_INT) ?: null)
            : (int)$_SESSION['user_id'];
        $action = trim($data['action'] ?? 'View');
        $description = trim($data['description'] ?? '');
        $departmentId = filter_var($data['department_id'] ?? null, FILTER_VALIDATE_INT) ?: null;
        $moduleId = filter_var($data['module_id'] ?? null, FILTER_VALIDATE_INT) ?: null;
        $targetTable = !empty($data['target_table']) ? trim($data['target_table']) : null;
        $targetId = !empty($data['target_id']) ? strval($data['target_id']) : null;
        $status = in_array($data['status'] ?? '', ['Success', 'Failed']) ? $data['status'] : 'Success';
        $contextJson = !empty($data['context_json']) ? $data['context_json'] : null;

        $logPayload = [
            'actor_user_id' => $actorUserId,
            'department_id' => $departmentId,
            'module_id'     => $moduleId,
            'action'        => $action,
            'target_table'  => $targetTable,
            'target_id'     => $targetId,
            'description'   => $description,
            'status'        => $status,
            'context_json'  => $contextJson
        ];

        if ($isInternalServiceCall) {
            foreach (['X-Client-IP', 'Client-IP', 'X-IP-Address', 'IP-Address'] as $clientIpHeader) {
                $rawHeaderIp = getHeaderValue($clientIpHeader);
                if ($rawHeaderIp === null || $rawHeaderIp === '') {
                    continue;
                }
                foreach (explode(',', $rawHeaderIp) as $part) {
                    $candidateIp = trim($part);
                    if (
                        $candidateIp !== ''
                        && filter_var($candidateIp, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false
                    ) {
                        $logPayload['ip_address'] = $candidateIp;
                        break 2;
                    }
                }
            }
        }

        $newId = \App\Services\AuditLogger::log($logPayload);

        respond([
            'status' => 'success',
            'message' => 'Audit log entry created successfully.',
            'audit_id' => $newId
        ]);
    }

    // Method Not Allowed
    respond([
        'status' => 'error',
        'message' => 'Method Not Allowed.'
    ], 405);

} catch (Throwable $e) {
    error_log("Audit Logs API Error: " . $e->getMessage());
    respond([
        'status' => 'error',
        'message' => 'An internal database server error occurred. Please try again later.'
    ], 500);
}
?>
