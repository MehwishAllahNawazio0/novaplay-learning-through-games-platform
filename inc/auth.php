<?php
ini_set('session.use_strict_mode','1');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Strict','secure'=>!empty($_SERVER['HTTPS'])]);
session_start();
if (isset($_SESSION['seen']) && time()-$_SESSION['seen']>1800) { $_SESSION=['expired'=>true]; session_regenerate_id(true); }
$_SESSION['seen']=time();

function db(bool $withDb=true): PDO {
    $c=require __DIR__.'/config.php';
    return new PDO("mysql:host={$c['host']};charset=utf8mb4".($withDb?";dbname={$c['db']}":''),$c['user'],$c['pass'],
        [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
}
function csrf(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(32)); }
function csrf_ok(?string $t): bool { return $t!==null && hash_equals(csrf(),$t); }
function e(string $s): string { return htmlspecialchars($s,ENT_QUOTES,'UTF-8'); }
function home(string $role): string { return $role==='admin'?'dashboard.php':'index.html'; }
function user(): ?array {
    if (empty($_SESSION['uid'])) return null;
    $q=db()->prepare('SELECT id,email,role FROM users WHERE id=? AND is_active=1');
    $q->execute([$_SESSION['uid']]);
    return $q->fetch() ?: null;
}
function cfg(): array { return require __DIR__.'/config.php'; }
function sign_in(array $u): void { session_regenerate_id(true); $_SESSION['uid']=$u['id']; unset($_SESSION['expired'],$_SESSION['csrf']); }
