<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

function require_role(array $allowedRoles): void {
    start_secure_session();
    $role = $_SESSION['role'] ?? null;
    if (empty($_SESSION['user_id']) || !$role || !in_array($role, $allowedRoles, true)) {
        header('Location: login.php');
        exit;
    }
}