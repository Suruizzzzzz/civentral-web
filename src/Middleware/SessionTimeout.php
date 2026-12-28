<?php

namespace App\Middleware;

class SessionTimeout
{
    private $timeoutDuration;
    private $basePath;

    public function __construct($timeoutDuration = 1800, $basePath = '../')
    {
        $this->timeoutDuration = $timeoutDuration;
        $this->basePath = $basePath;
    }

    public function handle()
    {
        if (session_status() === PHP_SESSION_NONE && !headers_sent()) {
            session_start();
        }

        $lastActivity = $_SESSION['LAST_ACTIVITY'] ?? ($_SESSION['last_activity'] ?? null);

        if ($lastActivity !== null && (time() - (int) $lastActivity) > $this->timeoutDuration) {
            // Allow standard page views to prompt the user with the Stay-or-Leave confirmation modal
            $_SESSION['SESSION_IDLE_EXPIRED'] = true;
            return;
        }

        unset($_SESSION['SESSION_IDLE_EXPIRED']);
        $now = time();
        $_SESSION['LAST_ACTIVITY'] = $now;
        $_SESSION['last_activity'] = $now;
    }
}
