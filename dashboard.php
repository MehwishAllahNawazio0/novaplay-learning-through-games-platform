<?php
require __DIR__.'/inc/auth.php';
$u=user(); if (!$u || $u['role']!=='admin') { header('Location: login.php'); exit; }
$rows=db()->query('SELECT email,role FROM users ORDER BY id DESC')->fetchAll();
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NOVAPLAY Admin</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
<body><main class="container py-5"><h1>Admin Dashboard</h1>
<table class="table"><tr><th>Email</th><th>Role</th></tr><?php foreach ($rows as $r): ?><tr><td><?= e($r['email']) ?></td><td><?= e($r['role']) ?></td></tr><?php endforeach ?></table>
<form method="post" action="logout.php"><input type="hidden" name="csrf" value="<?= e(csrf()) ?>"><button class="btn btn-dark">Log out</button></form></main>
