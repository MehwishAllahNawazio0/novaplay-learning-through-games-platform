<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';
start_secure_session();

if (!empty($_COOKIE['novaplay_remember'])) {
    $parts = explode(':', $_COOKIE['novaplay_remember'], 2);
    if (count($parts) === 2) {
        try { get_pdo()->prepare('DELETE FROM remember_tokens WHERE selector = ?')->execute([$parts[0]]); } catch (Throwable $e) {}
    }
    setcookie('novaplay_remember', '', time() - 3600, '/');
}

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}
session_destroy();
header('Location: login.php');
exit;


