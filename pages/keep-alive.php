<?php
/**
 * CIVENTRAL - SESSION KEEP-ALIVE ENDPOINT
 * Refreshes the active PHP session activity timestamp when the user is active
 * or chooses to stay signed in via the Session Timeout confirmation modal.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (!in_array($method, ['GET', 'POST', 'OPTIONS'], true)) {
    http_response_code(405);
    echo json_encode([
        'status' => 'error',
        'message' => 'Method Not Allowed.'
    ]);
    exit;
}

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$userId = $_SESSION['user_id'] ?? null;
$employeeId = $_SESSION['employee_id'] ?? null;

if (empty($userId) && empty($employeeId)) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Session expired. Please sign in again.'
    ]);
    exit;
}

if (!headers_sent()) {
    @session_regenerate_id(false);
}

$currentTime = time();
$_SESSION['LAST_ACTIVITY'] = $currentTime;
$_SESSION['last_activity'] = $currentTime;
unset($_SESSION['SESSION_IDLE_EXPIRED']);

http_response_code(200);
echo json_encode([
    'status' => 'success',
    'message' => 'Session extended',
    'timestamp' => $currentTime
]);
exit;
