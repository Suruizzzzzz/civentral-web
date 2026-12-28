<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('users.create', $basePath);

$targetUrl = 'user-directory.php?create=1';
if (!headers_sent()) {
    header('Location: ' . $targetUrl);
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0;url=<?php echo htmlspecialchars($targetUrl, ENT_QUOTES, 'UTF-8'); ?>">
  <title>Redirecting to User Directory...</title>
</head>
<body>
  <script>window.location.replace(<?php echo json_encode($targetUrl); ?>);</script>
  <p>Redirecting to <a href="<?php echo htmlspecialchars($targetUrl, ENT_QUOTES, 'UTF-8'); ?>">User Directory</a>...</p>
</body>
</html>
