<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';
start_secure_session();

// GET ?action=me => Frontend navbar ko batata hai ke kaun logged in hai
if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($_GET['action'] ?? '') === 'me') {
    if (!empty($_SESSION['user_id']) && !empty($_SESSION['role'])) {
        echo json_encode([
            'logged_in' => true,
            'user' => [
                'name'  => $_SESSION['display_name'] ?? $_SESSION['username'] ?? 'User',
                'role'  => $_SESSION['role'],
                'grade' => $_SESSION['grade_level'] ?? null,
            ],
        ]);
    } else {
        echo json_encode(['logged_in' => false]);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

$input = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Invalid request payload.']);
    exit;
}

$csrf = (string)($input['csrf_token'] ?? '');
if (!$csrf || !hash_equals($_SESSION['csrf_token'] ?? '', $csrf)) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'message' => 'Session expired. Please refresh and try again.']);
    exit;
}

$action       = strtolower(trim((string)($input['action'] ?? 'login')));
$selectedRole = strtolower(trim((string)($input['account_type'] ?? '')));
$name         = trim((string)($input['name'] ?? ''));
$password     = (string)($input['password'] ?? '');
$grade        = trim((string)($input['grade'] ?? '5'));
$remember     = !empty($input['remember']);

if (!in_array($selectedRole, ['admin', 'student', 'other'], true)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'field' => 'account_type', 'message' => 'Please choose an account type.']);
    exit;
}
if ($name === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'field' => 'name', 'message' => 'Please enter your name.']);
    exit;
}
if ($password === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'field' => 'password', 'message' => 'Please enter your password.']);
    exit;
}

$pdo = get_pdo();
$userKey = mb_strtolower($name);

try {
    if ($action === 'register') {
        if (!in_array($selectedRole, ['student', 'other'], true)) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'field' => 'account_type', 'message' => 'Admin accounts cannot be self-registered.']);
            exit;
        }
        if (strlen($password) < 5) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'field' => 'password', 'message' => 'Password must be at least 5 characters.']);
            exit;
        }

        $exists = $pdo->prepare('SELECT id FROM users WHERE LOWER(username) = ? LIMIT 1');
        $exists->execute([$userKey]);
        if ($exists->fetch()) {
            http_response_code(409);
            echo json_encode(['ok' => false, 'field' => 'name', 'message' => 'This name is already taken. Please sign in or pick another name.']);
            exit;
        }

        $cleanGrade = ($selectedRole === 'student' && preg_match('/^(PreK|K|[1-7])$/', $grade)) ? $grade : null;
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $ins = $pdo->prepare('INSERT INTO users (username, display_name, password_hash, role, grade_level, is_active) VALUES (?, ?, ?, ?, ?, 1)');
        $ins->execute([$userKey, $name, $hash, $selectedRole, $cleanGrade]);
        $userId = (int)$pdo->lastInsertId();

        session_regenerate_id(true);
        $_SESSION['user_id']      = $userId;
        $_SESSION['username']     = $userKey;
        $_SESSION['display_name'] = $name;
        $_SESSION['role']         = $selectedRole;
        $_SESSION['grade_level']  = $cleanGrade;
        $_SESSION['logged_in_at'] = time();

        echo json_encode([
            'ok'       => true,
            'role'     => $selectedRole,
            'student'  => ['name' => $name, 'classLevel' => $cleanGrade ?: '5'],
            'redirect' => 'nv_sections.html',
        ]);
        exit;
    }

    $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
    $stmtLock = $pdo->prepare('SELECT failed_count, locked_until FROM login_attempts WHERE ip_address = ? AND username = ?');
    $stmtLock->execute([$ip, $userKey]);
    $attemptRow = $stmtLock->fetch();

    if ($attemptRow && $attemptRow['locked_until'] && strtotime($attemptRow['locked_until']) > time()) {
        http_response_code(429);
        echo json_encode(['ok' => false, 'message' => 'Too many failed attempts. Please wait a few minutes and try again.']);
        exit;
    }

    $stmtUser = $pdo->prepare('SELECT id, username, display_name, password_hash, role, grade_level, is_active FROM users WHERE LOWER(username) = ? LIMIT 1');
    $stmtUser->execute([$userKey]);
    $user = $stmtUser->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        $newCount = ($attemptRow['failed_count'] ?? 0) + 1;
        $lockUntil = ($newCount >= 5) ? date('Y-m-d H:i:s', time() + 300) : null;
        $pdo->prepare(
            'INSERT INTO login_attempts (ip_address, username, failed_count, locked_until)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE failed_count = VALUES(failed_count), locked_until = VALUES(locked_until)'
        )->execute([$ip, $userKey, $newCount, $lockUntil]);

        http_response_code(401);
        echo json_encode(['ok' => false, 'message' => 'Invalid login details. Please try again.']);
        exit;
    }

    if ((int)$user['is_active'] !== 1) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'message' => 'This account is currently disabled.']);
        exit;
    }

    if ($user['role'] !== $selectedRole) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'field' => 'account_type', 'message' => 'Your selected account type does not match this account.']);
        exit;
    }

    $pdo->prepare('DELETE FROM login_attempts WHERE ip_address = ? AND username = ?')->execute([$ip, $userKey]);

    session_regenerate_id(true);
    $_SESSION['user_id']      = (int)$user['id'];
    $_SESSION['username']     = $user['username'];
    $_SESSION['display_name'] = $user['display_name'];
    $_SESSION['role']         = $user['role'];
    $_SESSION['grade_level']  = $user['grade_level'];
    $_SESSION['logged_in_at'] = time();

    if ($remember) {
        $selector = bin2hex(random_bytes(9));
        $validator = bin2hex(random_bytes(32));
        $expires = date('Y-m-d H:i:s', time() + (86400 * 14));
        $pdo->prepare('INSERT INTO remember_tokens (user_id, selector, token_hash, expires_at) VALUES (?, ?, ?, ?)')
            ->execute([(int)$user['id'], $selector, hash('sha256', $validator), $expires]);

        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
        setcookie('novaplay_remember', $selector . ':' . $validator, [
            'expires'  => time() + (86400 * 14),
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    echo json_encode([
        'ok'       => true,
        'role'     => $user['role'],
        'student'  => ['name' => $user['display_name'], 'classLevel' => $user['grade_level'] ?: '5'],
        'redirect' => 'nv_sections.html',
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Server error occurred. Please check MySQL connection.']);
}