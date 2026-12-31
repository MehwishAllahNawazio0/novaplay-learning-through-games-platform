<?php
declare(strict_types=1);
require_once __DIR__ . '/db.php';
start_secure_session();

$isLoggedIn = !empty($_SESSION['user_id']) && !empty($_SESSION['role']);
$loggedName = (string)($_SESSION['display_name'] ?? $_SESSION['username'] ?? 'User');
$loggedRole = (string)($_SESSION['role'] ?? 'student');
$csrfToken  = $_SESSION['csrf_token'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#001E26">
  <title>Log In | NovaPlay</title>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Titan+One&family=Fredoka:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css">
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="login.css">
</head>
<body>

  <!-- NOVAPLAY SPACE BACKGROUND -->
  <div class="space-bg" aria-hidden="true">
    <div class="space-bg__bars">
      <div class="bars bars--right" style="top:13%"><span class="bar" style="--w:70px"></span><span class="bar" style="--w:140px"></span><span class="bar" style="--w:100px"></span><span class="bar" style="--w:170px"></span></div>
      <div class="bars bars--left bars--hide-sm" style="top:56%"><span class="bar" style="--w:150px"></span><span class="bar" style="--w:100px"></span><span class="bar" style="--w:190px"></span></div>
    </div>
    <div class="space-bg__pills">
      <span class="pill" style="left:6%;top:18%;width:190px;height:20px"></span>
      <span class="pill" style="left:62%;top:11%;width:240px;height:24px"></span>
      <span class="pill" style="left:38%;top:74%;width:260px;height:26px"></span>
    </div>
    <div class="space-bg__dots">
      <span class="dot" style="left:13%;top:83%;--s:2px;--c:#ffb703;--o:0.79;--d:8.5s;--delay:-1.4s"></span>
      <span class="dot" style="left:4%;top:67%;--s:2px;--c:#22d3ee;--o:0.67;--d:9.6s;--delay:-8.8s"></span>
      <span class="dot" style="left:85%;top:18%;--s:2.2px;--c:#19e3cf;--o:0.89;--d:9.2s;--delay:-1.4s"></span>
      <span class="dot" style="left:74%;top:44%;--s:2.4px;--c:#2ee6d6;--o:0.77;--d:5.3s;--delay:-1.7s"></span>
      <span class="dot" style="left:25%;top:12%;--s:1.6px;--c:#22d3ee;--o:0.86;--d:9.4s;--delay:-8.9s"></span>
      <span class="dot" style="left:58%;top:22%;--s:2px;--c:#ffc83d;--o:0.6;--d:7.8s;--delay:-5.5s"></span>
    </div>
    <div class="space-bg__stars">
      <span class="star star--glow" style="left:78%;top:75%;--s:12px;--c:#ffd54a;--o-min:0.18;--o-max:0.75;--d:6.4s;--delay:-5s"></span>
      <span class="star star--glow" style="left:14%;top:50%;--s:12.5px;--c:#ffb703;--o-min:0.17;--o-max:0.76;--d:6.6s;--delay:-0.2s"></span>
      <span class="star" style="left:58%;top:24%;--s:11.7px;--c:#2ee6d6;--o-min:0.24;--o-max:0.77;--d:3.6s;--delay:-6.1s"></span>
      <span class="star star--glow" style="left:52%;top:5%;--s:12px;--c:#67e8f9;--o-min:0.21;--o-max:0.82;--d:5.8s;--delay:-0.3s"></span>
    </div>
    <div class="space-bg__planets">
      <div class="planet planet--craters planet--cap" style="--x:6%;--y:12%;--size:76px;--c1:#1fb2ba;--c2:#10808a;--c3:#0a5560;--glow:rgba(34,211,238,0.35);--float:11s;--amp:10px;--sway:15s;--sway-deg:4deg;--spin:90s;--delay:-0s"><div class="planet__body"><div class="planet__surface"></div></div></div>
      <div class="planet planet--banded" style="--x:84%;--y:16%;--size:56px;--c1:#f6e3b4;--c2:#d9b878;--c3:#b08a4f;--glow:rgba(255,200,90,0.28);--float:9s;--amp:9px;--sway:13s;--sway-deg:5deg;--spin:80s;--delay:-2s;--ring:#e9d3a0;--tilt:-18deg"><span class="planet__ring planet__ring--back"></span><div class="planet__body"><div class="planet__surface"></div></div><span class="planet__ring planet__ring--front"></span></div>
      <div class="planet planet--craters" style="--x:92%;--y:44%;--size:30px;--c1:#e07b39;--c2:#c1440e;--c3:#7d2a08;--glow:rgba(255,110,60,0.3);--float:8s;--amp:6px;--sway:12s;--sway-deg:4deg;--spin:75s;--delay:-3s"><div class="planet__body"><div class="planet__surface"></div></div></div>
      <div class="planet planet--banded" style="--x:4%;--y:62%;--size:68px;--c1:#f4e1c0;--c2:#d8a468;--c3:#a8562c;--glow:rgba(255,170,90,0.28);--float:13s;--amp:12px;--sway:18s;--sway-deg:3deg;--spin:100s;--delay:-5s"><div class="planet__body"><div class="planet__surface"></div></div></div>
      <div class="planet planet--plain" style="--x:88%;--y:70%;--size:38px;--c1:#3fae55;--c2:#1d70c2;--c3:#e8f6ff;--glow:rgba(90,170,255,0.3);--float:7.5s;--amp:7px;--sway:11s;--sway-deg:5deg;--spin:60s;--delay:-1s"><div class="planet__body"><div class="planet__surface"></div></div></div>
    </div>
  </div>

  <main class="nv-login-stage">
    <div class="nv-login-brand">
      <a href="nv_sections.html" class="brand-abcya-logo nv-login-logo" aria-label="NovaPlay Home">
        <span class="logo-cluster cluster-nova">
          <span class="bubble-char char-n">N</span>
          <span class="bubble-char char-o">O</span>
          <span class="bubble-char char-v">V</span>
          <span class="bubble-char char-a1">A</span>
        </span>
        <span class="logo-cluster cluster-play">
          <span class="bubble-char char-p">P</span>
          <span class="bubble-char char-l">L</span>
          <span class="bubble-char char-a2">A</span>
          <span class="bubble-char char-y">Y</span>
        </span>
      </a>
      <p class="nv-brand-sub">Learning Through Games — Play, explore, learn and grow.</p>
    </div>

    <div class="nv-login-frame">
      <!-- LEFT PICTURE -->
      <aside class="nv-side-art nv-side-art--left" aria-hidden="true">
        <img
          src="./public/images/games/kids_reading_tree.png"
          alt=""
          style="width:100%;max-width:300px;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.35));"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block';"
        >
        <svg class="nv-fallback-art" style="display:none" viewBox="0 0 280 340" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="gl1" cx="50%" cy="55%" r="48%"><stop offset="0" stop-color="#19e3cf" stop-opacity=".38"/><stop offset="1" stop-color="#19e3cf" stop-opacity="0"/></radialGradient>
            <linearGradient id="rb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#0b6b7a"/></linearGradient>
          </defs>
          <circle cx="140" cy="185" r="125" fill="url(#gl1)"/>
          <g transform="translate(46 58) rotate(-12)"><rect width="46" height="46" rx="12" fill="#ffb703" stroke="#fff" stroke-width="2.5"/><text x="23" y="32" text-anchor="middle" font-family="Titan One, sans-serif" font-size="24" fill="#001724">A</text></g>
          <g transform="translate(185 44) rotate(14)"><rect width="44" height="44" rx="12" fill="#ff4d6d" stroke="#fff" stroke-width="2.5"/><text x="22" y="31" text-anchor="middle" font-family="Titan One, sans-serif" font-size="24" fill="#fff">7</text></g>
          <polygon points="62,272 68,286 83,287 71,296 75,311 62,302 49,311 53,296 41,287 56,286" fill="#ffd54a"/>
          <line x1="140" y1="78" x2="140" y2="104" stroke="#99f6e4" stroke-width="5" stroke-linecap="round"/>
          <circle cx="140" cy="72" r="9" fill="#ffd54a"/>
          <rect x="82" y="102" width="116" height="82" rx="26" fill="url(#rb1)" stroke="#a5f3fc" stroke-width="3"/>
          <rect x="98" y="122" width="84" height="40" rx="14" fill="#001724"/>
          <circle cx="122" cy="142" r="8" fill="#19e3cf"/><circle cx="158" cy="142" r="8" fill="#19e3cf"/>
          <circle cx="125" cy="139" r="3" fill="#fff"/><circle cx="161" cy="139" r="3" fill="#fff"/>
          <path d="M126 170 Q140 180 154 170" fill="none" stroke="#ffd54a" stroke-width="4" stroke-linecap="round"/>
          <rect x="92" y="192" width="96" height="86" rx="22" fill="url(#rb1)" stroke="#a5f3fc" stroke-width="3"/>
          <circle cx="140" cy="234" r="18" fill="#ffb703" stroke="#fff" stroke-width="2.5"/>
          <path d="M132 234 L138 240 L150 227" fill="none" stroke="#001724" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="60" y="198" width="24" height="58" rx="12" fill="#19e3cf" stroke="#fff" stroke-width="2"/>
          <rect x="196" y="198" width="24" height="58" rx="12" fill="#19e3cf" stroke="#fff" stroke-width="2"/>
        </svg>
      </aside>

      <!-- CENTER CARD -->
      <section class="nv-login-card" aria-labelledby="loginHeading">
        <?php if ($isLoggedIn): ?>
          <div style="text-align:center;padding:8px 4px;">
            <div style="width:56px;height:56px;margin:0 auto 12px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(135deg,#19e3cf,#22d3ee);color:#001724;font-size:1.5rem;">
              <i class="fa-solid fa-user-check"></i>
            </div>
            <h1 id="loginHeading">Already Signed In!</h1>
            <p class="nv-card-lede" style="margin-bottom:22px;">
              Logged in as <strong><?= htmlspecialchars($loggedName, ENT_QUOTES, 'UTF-8') ?></strong>
              (<span style="text-transform:capitalize;color:#ffd166;"><?= htmlspecialchars($loggedRole, ENT_QUOTES, 'UTF-8') ?></span>)
            </p>
            <div style="display:flex;flex-direction:column;gap:12px;">
              <a href="nv_sections.html" class="nv-submit-btn" style="display:grid;place-items:center;text-decoration:none;">
                Continue to NovaPlay
              </a>
              <a href="logout.php" style="display:grid;place-items:center;min-height:46px;border-radius:14px;border:1.5px solid #fb7185;background:rgba(225,29,72,0.18);color:#ffe4e6;font-weight:700;text-decoration:none;">
                Logout / Switch Account
              </a>
            </div>
          </div>
        <?php else: ?>
          <div class="nv-auth-tabs" role="tablist">
            <button type="button" class="nv-auth-tab is-active" id="tabLogin" role="tab" aria-selected="true">Sign In</button>
            <button type="button" class="nv-auth-tab" id="tabRegister" role="tab" aria-selected="false">Create Account</button>
          </div>

          <h1 id="loginHeading">Welcome Back!</h1>
          <p class="nv-card-lede" id="cardLede">Sign in to continue your learning adventure.</p>

          <form id="nvLoginForm" novalidate>
            <input type="hidden" id="csrfToken" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
            <input type="hidden" id="authAction" value="login">

            <div class="nv-field">
              <span class="nv-label" id="roleLabel">Account Type</span>
              <div class="nv-role-group" role="radiogroup" aria-labelledby="roleLabel">
                <button type="button" class="nv-role-btn is-selected" data-role="student" role="radio" aria-checked="true">
                  <i class="fa-solid fa-user-graduate" aria-hidden="true"></i> Student
                </button>
                <button type="button" class="nv-role-btn" data-role="admin" id="roleBtnAdmin" role="radio" aria-checked="false">
                  <i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Admin
                </button>
                <button type="button" class="nv-role-btn" data-role="other" role="radio" aria-checked="false">
                  <i class="fa-solid fa-user" aria-hidden="true"></i> Other
                </button>
              </div>
              <input type="hidden" id="accountType" name="account_type" value="student">
              <p class="nv-field-err" id="errRole" role="alert" hidden></p>
            </div>

            <div class="nv-field">
              <label class="nv-label" for="loginName">Your Name</label>
              <div class="nv-input-wrap">
                <i class="fa-regular fa-user nv-input-ico" aria-hidden="true"></i>
                <input type="text" id="loginName" name="name" maxlength="60" placeholder="Enter your name" autocomplete="username" required>
              </div>
              <p class="nv-field-err" id="errName" role="alert" hidden></p>
            </div>

            <div class="nv-field" id="gradeWrap" hidden>
              <label class="nv-label" for="regGrade">Select Class / Grade</label>
              <div class="nv-input-wrap">
                <i class="fa-solid fa-graduation-cap nv-input-ico" aria-hidden="true"></i>
                <select id="regGrade" name="grade">
                  <option value="PreK">Pre-K</option>
                  <option value="K">Kindergarten</option>
                  <option value="1">Class 1</option>
                  <option value="2">Class 2</option>
                  <option value="3">Class 3</option>
                  <option value="4">Class 4</option>
                  <option value="5" selected>Class 5</option>
                  <option value="6">Class 6</option>
                  <option value="7">Class 7</option>
                </select>
              </div>
            </div>

            <div class="nv-field">
              <label class="nv-label" for="loginPass">Password</label>
              <div class="nv-input-wrap">
                <i class="fa-solid fa-lock nv-input-ico" aria-hidden="true"></i>
                <input type="password" id="loginPass" name="password" maxlength="100" placeholder="Enter your password" autocomplete="current-password" required>
                <button type="button" id="togglePass" class="nv-eye-btn" aria-label="Show password" aria-pressed="false">
                  <i class="fa-regular fa-eye" aria-hidden="true"></i>
                </button>
              </div>
              <p class="nv-field-err" id="errPass" role="alert" hidden></p>
            </div>

            <div class="nv-row-meta" id="loginMetaRow">
              <label class="nv-check">
                <input type="checkbox" id="rememberMe" name="remember">
                <span>Remember me</span>
              </label>
              <button type="button" id="forgotLink" class="nv-forgot-btn">Forgot password?</button>
            </div>

            <div class="nv-form-alert" id="formAlert" role="alert" hidden></div>

            <button type="submit" id="loginSubmit" class="nv-submit-btn">
              <span class="btn-label">LOGIN</span>
            </button>
          </form>
        <?php endif; ?>
      </section>

      <!-- RIGHT PICTURE -->
      <aside class="nv-side-art nv-side-art--right" aria-hidden="true">
        <img
          src="./public/images/games/fun_play_blocks.png"
          alt=""
          style="width:100%;max-width:300px;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.35));"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block';"
        >
        <svg class="nv-fallback-art" style="display:none" viewBox="0 0 280 340" xmlns="http://www.w3.org/2000/svg">
          <defs><radialGradient id="gl2" cx="50%" cy="55%" r="48%"><stop offset="0" stop-color="#ffb703" stop-opacity=".34"/><stop offset="1" stop-color="#ffb703" stop-opacity="0"/></radialGradient></defs>
          <circle cx="140" cy="185" r="125" fill="url(#gl2)"/>
          <g transform="translate(46 46) rotate(-10)"><rect width="46" height="46" rx="12" fill="#14b89c" stroke="#fff" stroke-width="2.5"/><text x="23" y="31" text-anchor="middle" font-family="Titan One, sans-serif" font-size="22" fill="#fff">?</text></g>
          <g transform="translate(182 64) rotate(12)"><rect width="46" height="46" rx="12" fill="#3a86ff" stroke="#fff" stroke-width="2.5"/><text x="23" y="31" text-anchor="middle" font-family="Titan One, sans-serif" font-size="22" fill="#fff">★</text></g>
          <ellipse cx="140" cy="212" rx="68" ry="78" fill="#ffb703" stroke="#fff" stroke-width="3"/>
          <ellipse cx="140" cy="228" rx="44" ry="50" fill="#fff7e6"/>
          <path d="M84 150 Q62 118 106 136 Z" fill="#e0680e"/><path d="M196 150 Q218 118 174 136 Z" fill="#e0680e"/>
          <circle cx="114" cy="172" r="22" fill="#fff" stroke="#001724" stroke-width="3"/><circle cx="166" cy="172" r="22" fill="#fff" stroke="#001724" stroke-width="3"/>
          <circle cx="116" cy="172" r="10" fill="#001724"/><circle cx="164" cy="172" r="10" fill="#001724"/>
          <circle cx="119" cy="168" r="3.5" fill="#fff"/><circle cx="167" cy="168" r="3.5" fill="#fff"/>
          <polygon points="140,182 130,196 150,196" fill="#e0680e"/>
          <rect x="78" y="256" width="124" height="48" rx="10" fill="#19e3cf" stroke="#fff" stroke-width="3"/>
          <line x1="140" y1="256" x2="140" y2="304" stroke="#001724" stroke-width="3"/>
          <circle cx="218" cy="280" r="14" fill="#ff4d6d"/>
        </svg>
      </aside>
    </div>
  </main>

  <div id="forgotModal" class="nv-mini-modal" hidden role="dialog" aria-modal="true" aria-labelledby="forgotTitle">
    <div class="nv-mini-backdrop" id="forgotCloseBg"></div>
    <div class="nv-mini-card">
      <h2 id="forgotTitle">Password Help</h2>
      <p>Automated email reset is not configured on this server. Please ask your teacher or NovaPlay administrator to reset your password.</p>
      <button type="button" id="forgotOk" class="nv-submit-btn">Got It</button>
    </div>
  </div>

  <?php if (!$isLoggedIn): ?>
  <script src="login.js"></script>
  <?php endif; ?>
</body>
</html>