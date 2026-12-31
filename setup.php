<?php
// One-time setup: creates the database and the first admin. Localhost only.
require __DIR__.'/inc/auth.php';
if (!in_array($_SERVER['REMOTE_ADDR']??'',['127.0.0.1','::1'],true)) { http_response_code(403); exit('Localhost only.'); }
$db=(require __DIR__.'/inc/config.php')['db'];
$pdo=db(false);
$pdo->exec("CREATE DATABASE IF NOT EXISTS `$db` CHARACTER SET utf8mb4"); $pdo->exec("USE `$db`");
$pdo->exec("CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY,email VARCHAR(190) NOT NULL UNIQUE,password_hash VARCHAR(255) NULL,role ENUM('admin','student','other') NOT NULL,is_active TINYINT NOT NULL DEFAULT 1)");
$pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts(k CHAR(64) NOT NULL,at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,INDEX(k,at))");
if ($pdo->query("SELECT COUNT(*) FROM users WHERE role='admin'")->fetchColumn()) exit('Admin already exists. Delete setup.php.');
$msg='';
if ($_SERVER['REQUEST_METHOD']==='POST' && csrf_ok($_POST['csrf']??null)) {
    $n=strtolower(trim($_POST['name']??'')); $p=$_POST['password']??'';
    if (filter_var($n,FILTER_VALIDATE_EMAIL) && strlen($p)>=8) {
        $pdo->prepare("INSERT INTO users(email,password_hash,role) VALUES(?,?,'admin')")->execute([$n,password_hash($p,PASSWORD_DEFAULT)]);
        header('Location: login.php'); exit;
    }
    $msg='Enter an email and a password of at least 8 characters.';
}
?>
<!doctype html><meta charset="utf-8"><title>NOVAPLAY setup</title>
<form method="post"><h1>Create admin</h1><p><?= e($msg) ?></p><input type="hidden" name="csrf" value="<?= e(csrf()) ?>">
<input name="name" type="email" placeholder="Admin email" required> <input name="password" type="password" placeholder="Password (8+)" required> <button>Create</button></form>
