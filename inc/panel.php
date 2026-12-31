<?php
$gid=cfg()['google_client_id'];
$hero=is_file(__DIR__.'/../assets/hero.png');
?>
<main class="np-wrap"><div class="np-card">
 <aside class="np-art">
  <div class="np-frame">
  <?php if ($hero): ?><img src="assets/hero.png" alt="Children learning through play"><?php else: ?>
   <svg viewBox="0 0 320 270" role="img" aria-label="Robot with building blocks">
    <rect x="115" y="45" width="90" height="70" rx="24" fill="#14a9a6"/><rect x="128" y="60" width="64" height="40" rx="15" fill="#001724"/>
    <circle cx="146" cy="78" r="6" fill="#7df3ee"/><circle cx="174" cy="78" r="6" fill="#7df3ee"/><path d="M148 89q12 8 24 0" stroke="#7df3ee" stroke-width="3" fill="none"/>
    <path d="M160 45V28" stroke="#14a9a6" stroke-width="5"/><circle cx="160" cy="24" r="8" fill="#f97316"/>
    <rect x="128" y="118" width="64" height="44" rx="14" fill="#2dd4cf"/>
    <g stroke="#0003" stroke-width="3"><path fill="#ef4444" d="M50 215h55v40H50z"/><path fill="#facc15" d="M105 215h55v40h-55z"/><path fill="#3b82f6" d="M160 215h55v40h-55z"/><path fill="#22c55e" d="M215 215h55v40h-55z"/><path fill="#22c55e" d="M78 175h55v40H78z"/><path fill="#ef4444" d="M133 175h55v40h-55z"/><path fill="#facc15" d="M188 175h55v40h-55z"/></g>
   </svg><?php endif ?>
  </div>
  <h2>Every game is a <em>new adventure</em> in learning.</h2>
  <p>Play, explore, learn and grow with NOVAPLAY.</p>
 </aside>
 <section class="np-side">
  <span class="np-brand">NOVAPLAY</span>
  <h1>Ready to Play?</h1><p>Sign in to continue your adventure.</p>
  <div class="np-tabs"><button type="button" data-tab="login" class="on">Log In</button><button type="button" data-tab="signup">Sign Up</button></div>
  <form id="np-form" action="api.php" method="post" novalidate>
   <input type="hidden" name="csrf" value="<?= e(csrf()) ?>"><input type="hidden" name="action" value="login">
   <label for="np-email">Email Address</label><input id="np-email" name="email" type="email" placeholder="you@example.com" autocomplete="email">
   <label for="np-pass">Password</label><input id="np-pass" name="password" type="password" placeholder="At least 6 characters" autocomplete="current-password">
   <div id="np-msg" role="alert"></div>
   <button id="np-submit" class="np-main">Sign In</button>
  </form>
  <div class="np-or">OR CONTINUE WITH</div>
  <?php if ($gid): ?><div id="np-google" data-client="<?= e($gid) ?>"></div>
  <?php else: ?><button type="button" id="np-nogoogle" class="np-alt"><b>G</b> Sign in with Google</button><?php endif ?>
  <button type="button" id="np-guest" class="np-alt">Play as Guest</button>
  <p class="np-legal">By joining, you agree to our <a href="terms.html">Terms of Service</a> and <a href="privacy.html">Privacy Policy</a>.</p>
 </section>
</div></main>
