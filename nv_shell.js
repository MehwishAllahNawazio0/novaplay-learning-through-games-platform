/* NovaPlay shared shell v4: space background + navbar + footer (ai-tutor.html fixed, Rewards removed, real links). */
(function () {
  'use strict';
  if (window.__nvShell) return;
  window.__nvShell = 1;

  const HOME = 'nv_sections.html';
  const ABOUT = 'about.html';
  const GAMES = 'games.html';
  const WORKSHEETS = 'worksheets.html';
  const AI_TUTOR = 'ai-tutor.html';

  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const ch = a => a.map(x => `<span class="bubble-char char-${x[0]}">${x[1]}</span>`).join('');
  const logo = c => `<a href="${HOME}" class="brand-abcya-logo ${c || ''}" aria-label="NovaPlay Home"><span class="logo-cluster cluster-nova">${ch([['n', 'N'], ['o', 'O'], ['v', 'V'], ['a1', 'A']])}</span><span class="logo-cluster cluster-play">${ch([['p', 'P'], ['l', 'L'], ['a2', 'A'], ['y', 'Y']])}</span></a>`;

  /* ---- space background + footer click-safety ---- */
  const SPACE_CSS = `.space-bg{--scale:1;position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;user-select:none;contain:layout paint;background:radial-gradient(ellipse at 50% 38%,rgba(0,112,101,.1),transparent 55%),linear-gradient(160deg,#001e26 0%,#001724 100%)}.space-bg>div{position:absolute;inset:0}.pill{position:absolute;border-radius:999px;background:linear-gradient(90deg,rgba(20,184,166,.06),rgba(34,211,238,.025));filter:blur(3px);opacity:.8}.bars{position:absolute;display:flex;flex-direction:column;gap:calc(10px*var(--scale))}.bars--right{right:-24px;align-items:flex-end}.bars--left{left:-24px;align-items:flex-start}.bar{width:calc(var(--w)*var(--scale));height:calc(17px*var(--scale));border-radius:calc(7px*var(--scale));background:linear-gradient(90deg,rgba(0,10,15,.3),rgba(0,10,15,.12));filter:blur(.6px)}.dot{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 calc(var(--s)*3) var(--c);opacity:var(--o);animation:space-fade var(--d) ease-in-out var(--delay) infinite}.star{position:absolute;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);opacity:var(--o-max);animation:space-twinkle var(--d) ease-in-out var(--delay) infinite}.star::after{content:'';position:absolute;inset:0;background:var(--c);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}.star::before{content:'';position:absolute;inset:-90%;border-radius:50%;background:radial-gradient(circle,var(--c) 0%,transparent 62%);opacity:.16}.star--glow::before{animation:space-glow calc(var(--d)*1.3) ease-in-out var(--delay) infinite}.planet{--d:calc(var(--size)*var(--scale));position:absolute;top:var(--y);left:clamp(calc(var(--d)*.5),var(--x),calc(100% - var(--d)*1.5));width:var(--d);height:var(--d);will-change:translate,rotate;animation:space-float var(--float) ease-in-out var(--delay) infinite alternate,space-sway var(--sway) ease-in-out var(--delay) infinite alternate}.planet__body{position:absolute;inset:0;z-index:1;overflow:hidden;border-radius:50%;background-color:var(--c2);box-shadow:0 0 calc(var(--d)*.4) var(--glow)}.planet__surface{position:absolute;top:0;left:0;width:200%;height:100%;background-size:50% 100%;background-repeat:repeat-x;animation:space-spin var(--spin) linear infinite;will-change:translate}.planet__body::after{content:'';position:absolute;inset:0;z-index:3;border-radius:50%;background:radial-gradient(circle at 30% 27%,rgba(255,255,255,.28),transparent 42%),radial-gradient(circle at 72% 78%,rgba(0,18,24,.55),transparent 66%);box-shadow:inset calc(var(--d)*-.08) calc(var(--d)*-.1) calc(var(--d)*.2) rgba(0,20,26,.45)}.planet--craters .planet__surface{background-image:radial-gradient(circle at 20% 28%,var(--c3) 0 8%,transparent 9%),radial-gradient(circle at 54% 64%,var(--c3) 0 11%,transparent 12%),radial-gradient(circle at 80% 26%,var(--c3) 0 6%,transparent 7%),radial-gradient(circle at 30% 80%,var(--c3) 0 5%,transparent 6%),radial-gradient(circle at 88% 74%,var(--c3) 0 6%,transparent 7%),radial-gradient(ellipse 40% 30% at 45% 40%,var(--c1),transparent 100%)}.planet--banded .planet__surface{background-image:radial-gradient(ellipse 16% 7% at 62% 62%,var(--c3) 0 70%,transparent 100%),linear-gradient(180deg,transparent 0 8%,var(--c1) 8% 14%,transparent 14% 30%,var(--c3) 30% 36%,transparent 36% 52%,var(--c1) 52% 60%,transparent 60% 74%,var(--c3) 74% 82%,transparent 82%)}.planet--plain .planet__surface{background-image:radial-gradient(ellipse 34% 20% at 30% 32%,var(--c1) 0 60%,transparent 100%),radial-gradient(ellipse 28% 22% at 72% 64%,var(--c3) 0 60%,transparent 100%),radial-gradient(ellipse 22% 14% at 50% 82%,var(--c1) 0 60%,transparent 100%)}.planet--cap .planet__body::before{content:'';position:absolute;inset:0;z-index:2;background:radial-gradient(ellipse 70% 30% at 50% 0%,rgba(228,255,252,.85) 0 70%,transparent 100%)}.planet__ring{position:absolute;top:31%;bottom:31%;left:-45%;right:-45%;border:calc(var(--d)*.06) solid var(--ring);border-radius:50%;opacity:.85;rotate:var(--tilt)}.planet__ring--back{z-index:0;clip-path:inset(0 0 50% 0)}.planet__ring--front{z-index:2;clip-path:inset(50% 0 0 0)}@keyframes space-float{from{translate:0 calc(var(--amp)*-1)}to{translate:0 var(--amp)}}@keyframes space-sway{from{rotate:calc(var(--sway-deg)*-1)}to{rotate:var(--sway-deg)}}@keyframes space-spin{to{translate:-50% 0}}@keyframes space-twinkle{0%,100%{opacity:var(--o-min);scale:.7}50%{opacity:var(--o-max);scale:1.1}}@keyframes space-fade{0%,100%{opacity:calc(var(--o)*.3)}50%{opacity:var(--o)}}@keyframes space-glow{0%,100%{opacity:.1}50%{opacity:.5}}@media(max-width:1024px){.space-bg{--scale:.9}}@media(max-width:640px){.space-bg{--scale:.72}.planet--hide-sm{display:none}.space-bg__dots .dot:nth-child(n+29){display:none}.space-bg__stars .star:nth-child(n+11){display:none}.pill:nth-child(n+4){display:none}.bars--hide-sm{display:none}}@media(prefers-reduced-motion:reduce){.space-bg *,.space-bg *::before,.space-bg *::after{animation:none!important}}html{background:#001e26!important}body{background:transparent!important;background-image:none!important}`;
  const FOOTER_SAFE_CSS = `footer.nv-footer{position:relative;z-index:5;} footer.nv-footer a{pointer-events:auto;cursor:pointer;}`;
  const PL = [['planet--craters planet--cap', '--x:6%;--y:12%;--size:76px;--c1:#1fb2ba;--c2:#10808a;--c3:#0a5560;--glow:rgba(34,211,238,.35);--float:11s;--amp:10px;--sway:15s;--sway-deg:4deg;--spin:90s;--delay:-0s'], ['planet--banded', '--x:84%;--y:16%;--size:56px;--c1:#f6e3b4;--c2:#d9b878;--c3:#b08a4f;--glow:rgba(255,200,90,.28);--float:9s;--amp:9px;--sway:13s;--sway-deg:5deg;--spin:80s;--delay:-2s;--ring:#e9d3a0;--tilt:-18deg', 1], ['planet--craters', '--x:92%;--y:44%;--size:30px;--c1:#e07b39;--c2:#c1440e;--c3:#7d2a08;--glow:rgba(255,110,60,.3);--float:8s;--amp:6px;--sway:12s;--sway-deg:4deg;--spin:75s;--delay:-3s'], ['planet--banded', '--x:4%;--y:62%;--size:68px;--c1:#f4e1c0;--c2:#d8a468;--c3:#a8562c;--glow:rgba(255,170,90,.28);--float:13s;--amp:12px;--sway:18s;--sway-deg:3deg;--spin:100s;--delay:-5s'], ['planet--plain', '--x:88%;--y:70%;--size:38px;--c1:#3fae55;--c2:#1d70c2;--c3:#e8f6ff;--glow:rgba(90,170,255,.3);--float:7.5s;--amp:7px;--sway:11s;--sway-deg:5deg;--spin:60s;--delay:-1s'], ['planet--plain', '--x:46%;--y:90%;--size:34px;--c1:#f6dca0;--c2:#e8b86a;--c3:#c98a3c;--glow:rgba(255,200,120,.28);--float:10s;--amp:8px;--sway:16s;--sway-deg:4deg;--spin:85s;--delay:-4s'], ['planet--banded planet--hide-sm', '--x:60%;--y:7%;--size:28px;--c1:#8bbcf5;--c2:#3a7bd5;--c3:#1f4fa0;--glow:rgba(90,150,255,.3);--float:6.5s;--amp:5px;--sway:9s;--sway-deg:5deg;--spin:55s;--delay:-6s'], ['planet--plain planet--hide-sm', '--x:22%;--y:86%;--size:40px;--c1:#5eead4;--c2:#1fc3d6;--c3:#0e8fa3;--glow:rgba(34,211,238,.4);--float:8s;--amp:8px;--sway:12s;--sway-deg:5deg;--spin:70s;--delay:-2s;--ring:#8ff0e6;--tilt:16deg', 1], ['planet--craters planet--hide-sm', '--x:24%;--y:36%;--size:22px;--c1:#b9b2a8;--c2:#8d867c;--c3:#5f5a52;--glow:rgba(200,190,170,.2);--float:6s;--amp:5px;--sway:9s;--sway-deg:4deg;--spin:50s;--delay:-7s']];

  function space() {
    const g = [['right', 'top:13%', '', [70, 140, 100, 170, 120, 90]], ['left', 'top:56%', ' bars--hide-sm', [150, 100, 190, 120, 80]], ['right', 'top:74%', ' bars--hide-sm', [130, 190, 110, 160]]];
    const bars = g.map(b => `<div class="bars bars--${b[0]}${b[2]}" style="${b[1]}">${b[3].map(w => `<span class="bar" style="--w:${w}px"></span>`).join('')}</div>`).join('');
    const pills = [[6, 18, 190, 20], [62, 11, 240, 24], [74, 44, 170, 18], [12, 52, 220, 22], [38, 74, 260, 26], [70, 86, 180, 20]].map(p => `<span class="pill" style="left:${p[0]}%;top:${p[1]}%;width:${p[2]}px;height:${p[3]}px"></span>`).join('');
    const dc = ['#ffb703', '#22d3ee', '#5eead4', '#19e3cf', '#ffc933', '#2ee6d6', '#ffc83d', '#ffd75e', '#00d6c4'];
    let dots = '';
    for (let i = 0; i < 44; i++) dots += `<span class="dot" style="left:${R(2, 98).toFixed(2)}%;top:${R(1, 99).toFixed(2)}%;--s:${R(1, 2.8).toFixed(2)}px;--c:${pick(dc)};--o:${R(.48, .9).toFixed(2)};--d:${R(4.3, 10).toFixed(1)}s;--delay:-${R(0, 10).toFixed(1)}s"></span>`;
    const sc = ['#ffd54a', '#ffc933', '#ffc83d', '#ffb703', '#2ee6d6', '#a5f3fc', '#ffd75e', '#67e8f9', '#ffe08a'];
    let stars = '';
    for (let i = 0; i < 17; i++) stars += `<span class="star${i % 4 === 0 ? ' star--glow' : ''}" style="left:${R(2, 94).toFixed(2)}%;top:${R(4, 92).toFixed(2)}%;--s:${R(8.5, 14.5).toFixed(1)}px;--c:${pick(sc)};--o-min:${R(.14, .3).toFixed(2)};--o-max:${R(.73, .99).toFixed(2)};--d:${R(3.6, 7.2).toFixed(1)}s;--delay:-${R(0, 7).toFixed(1)}s"></span>`;
    const planets = PL.map(p => `<div class="planet ${p[0]}" style="${p[1]}">${p[2] ? '<span class="planet__ring planet__ring--back"></span>' : ''}<div class="planet__body"><div class="planet__surface"></div></div>${p[2] ? '<span class="planet__ring planet__ring--front"></span>' : ''}</div>`).join('');
    return `<div class="space-bg" aria-hidden="true"><div class="space-bg__bars">${bars}</div><div class="space-bg__pills">${pills}</div><div class="space-bg__dots">${dots}</div><div class="space-bg__stars">${stars}</div><div class="space-bg__planets">${planets}</div></div>`;
  }

  /* ---- auto-detect current page ---- */
  const currentFile = (location.pathname.split('/').pop() || HOME).toLowerCase();

  /* ---- navbar ---- */
  const tabs = [
    ['Home', HOME],
    ['About', ABOUT],
    ['Games', GAMES],
    ['Worksheets', WORKSHEETS],
    ['AI Tutor', AI_TUTOR]
  ];

  const drawer = [
    ['fa-house', 'Home', HOME],
    ['fa-circle-info', 'About', ABOUT],
    ['fa-gamepad', 'Games', GAMES],
    ['fa-file-lines', 'Worksheets', WORKSHEETS],
    ['fa-robot', 'AI Tutor', AI_TUTOR],
    ['fa-book-open', 'Stories', HOME + '#stories']
  ];

  const header = `<header class="site-header"><nav class="top-navbar" aria-label="Main header"><div class="top-navbar-inner">${logo()}<form class="search-form" id="nvShellSearch" role="search"><label class="visually-hidden" for="siteSearch">Search games and subjects</label><input type="search" id="siteSearch" class="search-input" placeholder="Search games, subjects..." autocomplete="off"><button class="search-button" type="submit" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button></form><a href="logout.php" class="login-button"><i class="fa-solid fa-right-from-bracket"></i><span>Logout</span></a><div class="mobile-controls"><button type="button" class="mobile-icon-button" id="nvShellSearchBtn" aria-label="Open search"><i class="fa-solid fa-magnifying-glass"></i></button><button type="button" class="mobile-icon-button" id="nvShellMenuBtn" aria-label="Open navigation menu"><i class="fa-solid fa-bars"></i></button></div></div></nav><nav class="bottom-navbar" aria-label="Website navigation"><div class="bottom-navbar-inner"><ul class="nav-tabs-list">${tabs.map(t => {
    const isActive = t[1].toLowerCase() === currentFile;
    return `<li><a class="nav-tab${isActive ? ' active' : ''}" href="${t[1]}"${isActive ? ' aria-current="page"' : ''}>${t[0]}</a></li>`;
  }).join('')}</ul></div></nav></header><div class="drawer-overlay" id="nvShellOverlay" hidden></div><aside class="menu-drawer" id="nvShellDrawer" aria-label="Mobile navigation" aria-hidden="true" inert><div class="drawer-header">${logo('drawer-brand')}<button type="button" id="nvShellClose" class="drawer-close" aria-label="Close navigation menu"><i class="fa-solid fa-xmark"></i></button></div><div class="drawer-content"><p class="drawer-label">EXPLORE NOVAPLAY</p>${drawer.map(d => `<a href="${d[2]}" class="drawer-link"><i class="fa-solid ${d[0]}"></i> ${d[1]}</a>`).join('')}<a href="logout.php" class="drawer-login"><i class="fa-solid fa-right-from-bracket"></i> Logout</a></div></aside>`;

  /* ---- footer (Rewards removed, Our Content -> games.html, Help Log In -> login.php) ---- */
  const cols = [
    ['Our Content', [
      ['All Games', GAMES],
      ['Class 1 Games', GAMES],
      ['Class 2 Games', GAMES],
      ['Class 3 Games', GAMES],
      ['Class 4 Games', GAMES],
      ['Class 5 Games', GAMES],
      ['Class 6 Games', GAMES],
      ['Class 7 Games', GAMES],
      ['Worksheets', WORKSHEETS]
    ]],
    ['Parents & Teachers', [
      ['AI Tutor', AI_TUTOR],
      ['Stories', HOME + '#stories'],
      ['About NovaPlay', ABOUT]
    ]],
    ['Help', [
      ['Log In', 'login.php'],
      ['Join Now', 'login.php'],
      ['FAQs', ABOUT + '#why-play'],
      ['Contact Us', ABOUT + '#about']
    ]],
    ['About NovaPlay', [
      ['Our Story', ABOUT + '#our-story'],
      ['Our Mission', ABOUT + '#mission-vision'],
      ['Subjects', ABOUT + '#explore'],
      ['Learning Levels', ABOUT + '#levels'],
      ['Why Play?', ABOUT + '#why-play']
    ]]
  ];

  const soc = [
    ['linkedin-in', 'LinkedIn', 'https://www.linkedin.com/'],
    ['facebook-f', 'Facebook', 'https://www.facebook.com/'],
    ['twitter', 'Twitter', 'https://twitter.com/'],
    ['github', 'GitHub', 'https://github.com/']
  ];

  const feat = `<ul class="nv-footer__featured" aria-label="Featured in"><li class="nv-feat nv-feat--nyt" aria-label="The New York Times"><span>The</span><span>New York</span><span>Times</span></li><li class="nv-feat nv-feat--apple" aria-label="Apple"><i class="fa-brands fa-apple" aria-hidden="true"></i></li><li class="nv-feat nv-feat--usa" aria-label="USA Today"><span class="nv-usa__circle" aria-hidden="true"></span><span class="nv-usa__text" aria-hidden="true"><b>USA</b><b>TODAY</b></span></li><li class="nv-feat nv-feat--parents" aria-label="Parents">Parents</li><li class="nv-feat nv-feat--scholastic" aria-label="Scholastic"><i class="fa-solid fa-book-open" aria-hidden="true"></i><span class="nv-sch__bar" aria-hidden="true">SCHOLASTIC</span></li><li class="nv-feat nv-feat--fox" aria-label="Fox News"><span class="nv-fox__box" aria-hidden="true"><b>FOX</b><i>NEWS</i></span></li></ul>`;
  const footer = `<footer class="nv-footer" id="footer"><div class="nv-footer__top"><div class="nv-footer__wrap">${logo('nv-footer__logo')}<p class="nv-footer__tagline">The Leader in Educational Games for Kids!</p><p class="nv-footer__featured-label">Featured in</p>${feat}</div></div><div class="nv-footer__main"><div class="nv-footer__wrap"><div class="nv-footer__cols">${cols.map(c => `<nav class="nv-footer__col" aria-label="${c[0]}"><h3 class="nv-footer__heading">${c[0].replace('&', '&amp;')}</h3><ul>${c[1].map(l => `<li><a href="${l[1]}">${l[0]}</a></li>`).join('')}</ul></nav>`).join('')}</div><div class="nv-footer__bottom"><ul class="nv-footer__social" aria-label="Follow NovaPlay">${soc.map(s => `<li><a href="${s[2]}" target="_blank" rel="noopener noreferrer" aria-label="${s[1]}"><i class="fa-brands fa-${s[0]}" aria-hidden="true"></i></a></li>`).join('')}</ul><p class="nv-footer__copy">&copy; 2026 NovaPlay. All rights reserved.</p></div></div></div></footer>`;

  function mount() {
    const st = document.createElement('style');
    st.textContent = (document.getElementById('space-bg-styles') ? '' : SPACE_CSS) + FOOTER_SAFE_CSS;
    document.head.appendChild(st);

    if (!document.querySelector('.space-bg')) {
      document.body.insertAdjacentHTML('afterbegin', space());
    }

    document.querySelectorAll('header.site-header, footer.nv-footer, .drawer-overlay, aside.menu-drawer').forEach(el => el.remove());

    document.body.insertAdjacentHTML('afterbegin', header);
    document.body.insertAdjacentHTML('beforeend', footer);

    const dr = document.getElementById('nvShellDrawer');
    const ov = document.getElementById('nvShellOverlay');
    const tog = o => {
      dr.toggleAttribute('inert', !o);
      dr.setAttribute('aria-hidden', String(!o));
      ov.hidden = !o;
      ['is-open', 'open', 'active'].forEach(c => dr.classList.toggle(c, o));
      ov.classList.toggle('is-visible', o);
      dr.style.transform = o ? 'none' : '';
      dr.style.visibility = o ? 'visible' : '';
    };
    document.getElementById('nvShellMenuBtn').onclick = () => tog(true);
    document.getElementById('nvShellClose').onclick = () => tog(false);
    ov.onclick = () => tog(false);
    document.getElementById('nvShellSearchBtn').onclick = () => { location.href = GAMES; };
    document.getElementById('nvShellSearch').onsubmit = e => { e.preventDefault(); location.href = GAMES; };
    document.querySelectorAll('.login-button, .drawer-login').forEach(btn => {
      btn.addEventListener('click', () => { try { localStorage.removeItem('novaplay-student'); } catch (e) {} });
    });
  }

  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
})();