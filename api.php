<?php
require __DIR__.'/inc/auth.php';
header('Content-Type: application/json');
function out(int $code,array $d): never { http_response_code($code); echo json_encode($d); exit; }
if ($_SERVER['REQUEST_METHOD']!=='POST') out(405,['message'=>'Method not allowed.']);
if (!csrf_ok($_POST['csrf']??null)) out(419,['message'=>'Session expired. Refresh the page and try again.']);
$action=$_POST['action']??'login';
if ($action==='guest') { session_regenerate_id(true); unset($_SESSION['uid']); $_SESSION['guest']=true; out(200,['redirect'=>'index.html']); }
try {
    $pdo=db();
    $find=function(string $email) use ($pdo) { $q=$pdo->prepare('SELECT * FROM users WHERE email=?'); $q->execute([$email]); return $q->fetch(); };
    $create=function(string $email,?string $hash) use ($pdo,$find) {
        $pdo->prepare("INSERT INTO users(email,password_hash,role) VALUES(?,?,'student')")->execute([$email,$hash]); return $find($email);
    };
    if ($action==='google') {
        $id=cfg()['google_client_id'];
        $raw=@file_get_contents('https://oauth2.googleapis.com/tokeninfo?id_token='.urlencode((string)($_POST['credential']??'')));
        $g=$raw?json_decode($raw,true):null;
        if (!$id || ($g['aud']??'')!==$id || ($g['email_verified']??'')!=='true') out(401,['message'=>'Google sign-in failed.']);
        $email=strtolower($g['email']); $u=$find($email) ?: $create($email,null);
        // Password accounts have unverified emails, so Google never takes them over.
        if ($u['password_hash']!==null) out(403,['message'=>'Please sign in with your password.']);
    } else {
        $email=strtolower(trim((string)($_POST['email']??''))); $pass=(string)($_POST['password']??'');
        if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>190) out(422,['message'=>'Please enter a valid email address.']);
        if (strlen($pass)<6) out(422,['message'=>'Password must be at least 6 characters.']);
        if ($action==='signup') {
            if ($find($email)) out(409,['message'=>'Could not create the account. Try signing in.']);
            $u=$create($email,password_hash($pass,PASSWORD_DEFAULT));
        } else {
            $key=hash('sha256',($_SERVER['REMOTE_ADDR']??'').'|'.$email);
            $q=$pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE k=? AND at > NOW() - INTERVAL 15 MINUTE'); $q->execute([$key]);
            if ($q->fetchColumn()>=5) out(429,['message'=>'Too many attempts. Try again in 15 minutes.']);
            $u=$find($email);
            if (!$u || !password_verify($pass,(string)$u['password_hash'])) {
                $pdo->prepare('INSERT INTO login_attempts(k) VALUES(?)')->execute([$key]);
                out(401,['message'=>'Invalid login details. Please try again.']);
            }
            $pdo->prepare('DELETE FROM login_attempts WHERE k=?')->execute([$key]);
        }
    }
    if (!$u['is_active']) out(403,['message'=>'This account is disabled.']);
    sign_in($u); out(200,['redirect'=>home($u['role'])]);
} catch (PDOException $ex) { error_log($ex->getMessage()); out(500,['message'=>'Server error. Run setup.php first and check MySQL.']); }
