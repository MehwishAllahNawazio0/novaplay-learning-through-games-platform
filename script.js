
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const drawer = document.getElementById("menuDrawer");
    const overlay = document.getElementById("drawerOverlay");
    const openButton = document.getElementById("menuOpenButton");
    const closeButton = document.getElementById("menuCloseButton");

    const mobileSearchButton =
        document.getElementById("mobileSearchButton");
    const mobileSearchPanel =
        document.getElementById("mobileSearchPanel");

    const desktopSearch = document.getElementById("siteSearch");
    const mobileSearch = document.getElementById("mobileSiteSearch");

    let previousFocus = null;

    /* Open the mobile navigation drawer */
    function openDrawer() {
        previousFocus = document.activeElement;

        drawer.inert = false;
        drawer.setAttribute("aria-hidden", "false");
        drawer.classList.add("open");

        overlay.hidden = false;
        document.body.classList.add("drawer-open");

        openButton.setAttribute("aria-expanded", "true");

        requestAnimationFrame(() => {
            overlay.classList.add("visible");
            closeButton.focus();
        });
    }

    /* Close the drawer */
    function closeDrawer() {
        drawer.classList.remove("open");
        overlay.classList.remove("visible");

        drawer.setAttribute("aria-hidden", "true");
        drawer.inert = true;

        document.body.classList.remove("drawer-open");
        openButton.setAttribute("aria-expanded", "false");

        window.setTimeout(() => {
            if (!drawer.classList.contains("open")) {
                overlay.hidden = true;
            }
        }, 300);

        if (previousFocus && typeof previousFocus.focus === "function") {
            previousFocus.focus();
        } else {
            openButton.focus();
        }
    }

    openButton.addEventListener("click", openDrawer);
    closeButton.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    /* Close drawer after selecting a navigation item */
    drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeDrawer);
    });

    /* Mobile search panel */
    mobileSearchButton.addEventListener("click", () => {
        const isOpen = !mobileSearchPanel.hidden;

        mobileSearchPanel.hidden = isOpen;
        mobileSearchButton.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        if (!isOpen) {
            mobileSearch.focus();
        }
    });

    /* Escape closes overlays */
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (drawer.classList.contains("open")) {
                closeDrawer();
            }

            if (!mobileSearchPanel.hidden) {
                mobileSearchPanel.hidden = true;
                mobileSearchButton.setAttribute("aria-expanded", "false");
                mobileSearchButton.focus();
            }
        }
    });

    /* Demo search: connect this to the real games search later */
    function handleSearch(event, input) {
        event.preventDefault();

        const query = input.value.trim();

        if (!query) {
            input.focus();
            return;
        }

        const target = document.getElementById("games");

        if (target) {
            target.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth"
            });
        }

        console.info("BrainGalaxy search query:", query);

        // Later: filter games and subjects using this query.
    }

    document.getElementById("searchForm")
        .addEventListener("submit", (event) => {
            handleSearch(event, desktopSearch);
        });

    document.getElementById("mobileSearchForm")
        .addEventListener("submit", (event) => {
            handleSearch(event, mobileSearch);
        });

    /* Active navigation indicator */
    const navLinks = document.querySelectorAll(".nav-tab");

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.forEach((item) => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

    /* Keep the drawer closed when switching to desktop */
    const desktopBreakpoint = window.matchMedia("(min-width: 992px)");

    desktopBreakpoint.addEventListener("change", (event) => {
        if (event.matches && drawer.classList.contains("open")) {
            closeDrawer();
        }

        if (event.matches) {
            mobileSearchPanel.hidden = true;
            mobileSearchButton.setAttribute("aria-expanded", "false");
        }
    });
});



/* section 2 games js code */
window.NovaGames = {};
window.NovaData = {
  levels: [
    { id: 'easy', label: 'Easy', color: '#8ec91a' },
    { id: 'medium', label: 'Medium', color: '#ffb703' },
    { id: 'hard', label: 'Hard', color: '#ff5d8f' }
  ],
  games: [
    { id: 'snowman', title: 'Make a Snowman', emoji: '⛄', deco: ['❄️', '✨'], grades: [1, 6], c1: '#8fd3ff', c2: '#2a6fdb', ready: true,
      desc: 'Roll three snowballs, then design your very own snowman with faces, hats, scarves and stickers.',
      goal: 'Creativity, colours, patterns and symmetry.' },
    { id: 'blocky-blast', title: 'Blocky Blast Puzzle', emoji: '🧱', deco: ['⭐', '💥'], grades: [1, 6], c1: '#ffb703', c2: '#e63946', ready: true,
      desc: 'Place colourful blocks on the grid and complete rows or columns to blast them away.',
      goal: 'Spatial reasoning and planning ahead.' },
    { id: 'bubble-buster', title: 'Bubble Buster: Addition to 20', emoji: '🫧', deco: ['➕', '✨'], grades: [1, 6], c1: '#5eead4', c2: '#0b8fb0', ready: true,
      desc: 'Aim a number bubble at another bubble so that the two numbers add up to the target.',
      goal: 'Number pairs and addition facts within 20.' },
    { id: 'arithmetica', title: 'ArithmeticA', emoji: '🧮', deco: ['✖️', '➗'], grades: [1, 6], c1: '#ff8fab', c2: '#c9184a', ready: true,
      desc: 'Solve fast arithmetic challenges in Practice, Challenge or optional Timed mode.',
      goal: 'Fluent addition, subtraction, multiplication and division.' },
    { id: 'tingly-bubble', title: 'Tingly Bubble Shooter', emoji: '🎈', deco: ['🌟', '💫'], grades: [1, 6], c1: '#b8a9ff', c2: '#5a3fd1', ready: true,
      desc: 'Aim, shoot and match three or more bubbles of the same colour to clear the board.',
      goal: 'Aiming, colour matching and strategy.' },
    { id: 'let-me-grow', title: 'Let Me Grow', emoji: '🌻', deco: ['💧', '🌱'], grades: [1, 6], c1: '#80ed99', c2: '#0b8f76', ready: true,
      desc: 'Turn the pipes so water reaches every flower, but keep the little bugs dry!',
      goal: 'Logic, path planning and cause and effect.' }
  ],
  badges: [
    { id: 'all', top: 'ALL', num: 'GAMES', c: '#ffb703', sm: true, cls: 'ng-badge--all', dark: true },
    { id: 1, top: 'CLASS', num: '1', c: '#ff4d5e' },
    { id: 2, top: 'CLASS', num: '2', c: '#ff8a3d' },
    { id: 3, top: 'CLASS', num: '3', c: '#ffc933', dark: true },
    { id: 4, top: 'CLASS', num: '4', c: '#8ec91a' },
    { id: 5, top: 'CLASS', num: '5', c: '#14c8a4' },
    { id: 6, top: 'CLASS', num: '6', c: '#3a86ff' },
    { id: 7, top: 'CLASS', num: '7', c: '#8e55ff' },
    { id: 'print', top: '', num: 'PRINTABLES', c: '#ffffff', sm: true, cls: 'ng-badge--print', dark: true }
  ]
};



NovaGames['memory-match'] = {
  start(root, { grade, level }, ctx) {
    const items = [['🐶','Dog'],['🐱','Cat'],['🐸','Frog'],['🦁','Lion'],['🐘','Elephant'],['🐼','Panda'],['🦊','Fox'],['🐵','Monkey'],['🐧','Penguin'],['🐢','Turtle'],['🦋','Butterfly'],['🐙','Octopus']];
    const pairs = { easy: 6, medium: 8, hard: 12 }[level.id];
    const cols = pairs === 6 ? 4 : pairs === 8 ? 4 : 6;
    const picked = items.sort(() => Math.random() - .5).slice(0, pairs);
    const matchWord = grade >= 3;
    const deck = picked.flatMap(([e, n], i) => [{ k: i, t: e }, { k: i, t: matchWord ? n : e, w: matchWord }]).sort(() => Math.random() - .5);
    let open = [], moves = 0, found = 0, lock = false;
    root.innerHTML = `<div class="ng-hud"><span>Moves: <b id="mm">0</b></span><span>Pairs: <b id="mp">0</b>/${pairs}</span></div><div class="ng-mem" style="--cols:${cols}">${deck.map((c, i) => `<button class="ng-tile" data-i="${i}" aria-label="Card ${i + 1}"><div class="ng-in"><span class="ng-f">⭐</span><span class="ng-b">${c.t}</span></div></button>`).join('')}</div>`;
    const tiles = [...root.querySelectorAll('.ng-tile')];
    root.querySelector('.ng-mem').addEventListener('click', e => {
      const t = e.target.closest('.ng-tile');
      if (!t || lock || t.classList.contains('on')) return;
      t.classList.add('on'); open.push(t);
      if (open.length < 2) return;
      moves++; root.querySelector('#mm').textContent = moves;
      const [a, b] = open;
      if (deck[a.dataset.i].k === deck[b.dataset.i].k) {
        a.classList.add('done'); b.classList.add('done'); open = []; found++;
        root.querySelector('#mp').textContent = found;
        if (found === pairs) setTimeout(() => ctx.result(moves <= pairs * 1.5 ? 3 : moves <= pairs * 2.2 ? 2 : 1, `You matched all ${pairs} pairs in ${moves} moves.`), 600);
      } else {
        lock = true;
        setTimeout(() => { a.classList.remove('on'); b.classList.remove('on'); open = []; lock = false; }, 800);
      }
    });
  }
};
NovaGames['math-rocket'] = {
  start(root, { grade, level }, ctx) {
    const max = Math.min(10 * grade, 100), total = 10;
    let n = 0, score = 0;
    const rnd = m => Math.floor(Math.random() * m) + 1;
    const make = () => {
      const ops = level.id === 'easy' ? ['+'] : level.id === 'medium' ? ['-'] : (grade >= 3 ? ['+', '-', '×'] : ['+', '-']);
      const op = ops[rnd(ops.length) - 1];
      let a = rnd(max), b = rnd(op === '×' ? 10 : max);
      if (op === '-' && b > a) [a, b] = [b, a];
      const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
      const opts = new Set([ans]);
      while (opts.size < 4) opts.add(Math.max(0, ans + rnd(10) * (Math.random() < .5 ? -1 : 1)));
      return { text: `${a} ${op} ${b} = ?`, ans, opts: [...opts].sort(() => Math.random() - .5) };
    };
    const next = () => {
      if (n === total) return ctx.result(score >= 9 ? 3 : score >= 6 ? 2 : 1, `You scored ${score} out of ${total}.`);
      const q = make();
      root.innerHTML = `<div class="ng-hud"><span>Question ${n + 1}/${total}</span><span>Score: ${score}</span></div><div class="ng-track"><span class="ng-rocket" style="left:${n * 8.5}%">🚀</span><span class="ng-rocket" style="right:10px;left:auto">🏁</span></div><div class="ng-q">${q.text}</div><div class="ng-choices">${q.opts.map(o => `<button class="ng-pill" data-v="${o}">${o}</button>`).join('')}</div>`;
      root.querySelector('.ng-choices').onclick = e => {
        const b = e.target.closest('.ng-pill'); if (!b) return;
        const ok = +b.dataset.v === q.ans;
        if (ok) score++;
        b.style.background = ok ? '#8ec91a' : '#ff5d8f';
        root.querySelectorAll('.ng-pill').forEach(x => x.disabled = true);
        n++; root.querySelector('.ng-rocket').style.left = n * 8.5 + '%';
        setTimeout(next, 700);
      };
    };
    next();
  }
};
NovaGames['space-explorer'] = {
  start(root, { grade, level }, ctx) {
    const P = [
      { n: 'Mercury', c: '#b0a89b', t: 'is closest to the Sun' },
      { n: 'Venus', c: '#e8c07d', t: 'is the hottest planet' },
      { n: 'Earth', c: '#3a86ff', t: 'is our home planet' },
      { n: 'Mars', c: '#e5533d', t: 'is known as the Red Planet' },
      { n: 'Jupiter', c: '#d9a066', t: 'is the biggest planet' },
      { n: 'Saturn', c: '#f1d98a', t: 'has beautiful rings' },
      { n: 'Uranus', c: '#7fe0e8', t: 'spins on its side' },
      { n: 'Neptune', c: '#5b7cff', t: 'is the windiest planet' }
    ];
    const pool = grade <= 3 ? [2, 3, 4, 5] : grade <= 5 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7];
    const cfg = { easy: { v: 1.6, gap: 1100 }, medium: { v: 2.3, gap: 850 }, hard: { v: 3, gap: 650 } }[level.id];
    const GOAL = 8, SIZE = 56;
    let lives = 3, got = 0, x = 50, items = [], last = 0, nextSpawn = 0, done = false;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    let target = pick();

    root.innerHTML = `<div class="ng-hud"><span id="seL"></span><span id="seG"></span></div><p class="ng-sub" id="seT"></p><div class="ng-sky" id="seSky"><span class="ng-ship" id="seShip">🚀</span></div>`;
    const sky = root.querySelector('#seSky'), ship = root.querySelector('#seShip');
    const hud = () => {
      root.querySelector('#seL').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
      root.querySelector('#seG').textContent = `Planets: ${got}/${GOAL}`;
      root.querySelector('#seT').textContent = grade <= 3 ? `Catch ${P[target].n}!` : `Catch the planet that ${P[target].t}.`;
    };
    const place = () => { ship.style.left = x + '%'; };
    const setX = v => { x = Math.max(6, Math.min(94, v)); place(); };
    const onMove = e => { const r = sky.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 100); };
    const onKey = e => { if (e.key === 'ArrowLeft') setX(x - 6); if (e.key === 'ArrowRight') setX(x + 6); };
    sky.addEventListener('pointermove', onMove);
    sky.addEventListener('pointerdown', onMove);
    document.addEventListener('keydown', onKey);

    const spawn = () => {
      const i = Math.random() < .4 ? target : pick();
      const el = document.createElement('span');
      el.className = 'ng-planet';
      el.textContent = P[i].n;
      el.style.background = `radial-gradient(circle at 30% 28%, #fff8, ${P[i].c} 55%)`;
      const left = 8 + Math.random() * 84;
      el.style.left = left + '%';
      sky.appendChild(el);
      items.push({ el, i, left, y: -SIZE });
    };
    const finish = (stars, text) => { done = true; document.removeEventListener('keydown', onKey); ctx.result(stars, text); };

    const loop = t => {
      if (done) return;
      if (!sky.isConnected) { document.removeEventListener('keydown', onKey); return; }
      const dt = Math.min((t - (last || t)) / 16.7, 3); last = t;
      if (t >= nextSpawn) { spawn(); nextSpawn = t + cfg.gap; }
      const W = sky.clientWidth, H = sky.clientHeight, shipPx = x / 100 * W;
      items = items.filter(it => {
        it.y += cfg.v * dt;
        it.el.style.top = it.y + 'px';
        const hit = it.y + SIZE >= H - 56 && it.y <= H - 8 && Math.abs(it.left / 100 * W - shipPx) < 44;
        if (hit) {
          if (it.i === target) { got++; if (got < GOAL) target = pick(); }
          else { lives--; sky.classList.add('hurt'); setTimeout(() => sky.classList.remove('hurt'), 250); }
          hud(); it.el.remove(); return false;
        }
        if (it.y > H) { it.el.remove(); return false; }
        return true;
      });
      if (got >= GOAL) return finish(lives, `Mission complete! You found all ${GOAL} planets with ${lives} ${lives === 1 ? 'life' : 'lives'} left.`);
      if (lives <= 0) return finish(0, `You found ${got} planets. Try again to reach ${GOAL}.`);
      requestAnimationFrame(loop);
    };
    place(); hud(); requestAnimationFrame(loop);
  }
};
(() => {
  const { games, levels, badges } = window.NovaData;
  const $ = id => document.getElementById(id);
  const grid = $('gamesGrid'), note = $('ngNote'), badgeBox = $('gradeBadges'), printNote = $('ngPrintNote');
  const modal = $('ngModal'), body = $('ngBody'), title = $('ngTitle');
  let active = 'all', state = {}, lastFocus = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderCards() {
    const list = games.filter(g => active === 'all' || (active >= g.grades[0] && active <= g.grades[1]));
    grid.innerHTML = list.map((g, i) => `<button class="ng-card" data-id="${g.id}" type="button" style="--i:${i}"><span class="ng-free">FREE</span><span class="ng-thumb" style="--c1:${g.c1};--c2:${g.c2}"><span class="ng-emoji">${g.emoji}</span><span class="ng-deco d1">${g.deco[0]}</span><span class="ng-deco d2">${g.deco[1]}</span>${g.ready ? '' : '<span class="ng-soon">Coming Soon</span>'}</span><span class="ng-name">${g.title}</span><span class="ng-meta">Class ${g.grades[0]} – ${g.grades[1]}<i aria-hidden="true" style="font-style:normal">🎮</i></span></button>`).join('');
    note.textContent = active === 'all' ? 'Showing games for all classes' : `Showing ${list.length} games for Class ${active}`;
  }

  badgeBox.innerHTML = badges.map((b, i) => `<button class="ng-badge ${b.cls || ''} ${b.dark ? 'dark' : ''}" type="button" data-b="${b.id}" style="--b:${b.c};--i:${i}" aria-pressed="${b.id === 'all'}" aria-label="${b.id === 'all' ? 'All games' : b.id === 'print' ? 'Printables' : 'Class ' + b.id}">${b.top ? `<span class="ng-b-top">${b.top}</span>` : ''}<span class="ng-b-num ${b.sm ? 'sm' : ''}">${b.num}</span></button>`).join('');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { badgeBox.classList.add('in'); o.disconnect(); } }), { threshold: .25 }).observe(badgeBox);
  } else badgeBox.classList.add('in');

  badgeBox.addEventListener('click', e => {
    const b = e.target.closest('.ng-badge'); if (!b) return;
    if (b.dataset.b === 'print') { printNote.textContent = 'Printable worksheets are coming soon.'; return; }
    printNote.textContent = '';
    active = b.dataset.b === 'all' ? 'all' : +b.dataset.b;
    badgeBox.querySelectorAll('.ng-badge').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderCards();
    $('games').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  const open = () => { modal.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { modal.hidden = true; body.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  const pills = (items, key) => `<div class="ng-choices">${items.map(i => `<button class="ng-pill" type="button" data-${key}="${i.id}" style="--p:${i.color || '#ffb703'}">${i.label}</button>`).join('')}</div>`;
  const stepGrade = () => {
    const g = state.game, list = [];
    for (let i = g.grades[0]; i <= g.grades[1]; i++) list.push({ id: i, label: 'Class ' + i });
    title.textContent = g.title;
    body.innerHTML = `<p class="ng-sub">Choose your class</p>${pills(list, 'grade')}`;
  };
  const stepLevel = () => {
    title.textContent = state.game.title;
    body.innerHTML = `<p class="ng-sub">Class ${state.grade}: choose your level</p>${pills(levels, 'level')}<button class="ng-link" type="button" data-act="class">Change class</button>`;
  };
  const play = () => NovaGames[state.game.id].start(body, { grade: state.grade, level: state.level }, {
    result(stars, text) {
      body.innerHTML = `<div class="ng-stars" aria-label="${stars} stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p class="ng-sub">${text}</p><div class="ng-choices"><button class="ng-pill" data-act="again" type="button">Play again</button><button class="ng-pill" data-act="level" type="button" style="--p:#74c0fc">Change level</button></div>`;
    }
  });

  grid.addEventListener('click', e => {
    const card = e.target.closest('.ng-card'); if (!card) return;
    lastFocus = card;
    const g = games.find(x => x.id === card.dataset.id);
    state = { game: g };
    open();
    if (!g.ready) { title.textContent = g.title; body.innerHTML = '<p class="ng-sub">This game is coming soon. Try Math Rocket Race, Memory Match Stars or Space Explorer.</p>'; return; }
    if (active !== 'all' && active >= g.grades[0] && active <= g.grades[1]) { state.grade = active; stepLevel(); } else stepGrade();
  });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.grade) { state.grade = +b.dataset.grade; stepLevel(); }
    else if (b.dataset.level) { state.level = levels.find(l => l.id === b.dataset.level); play(); }
    else if (b.dataset.act === 'again') play();
    else if (b.dataset.act === 'level') stepLevel();
    else if (b.dataset.act === 'class') stepGrade();
  });
  $('ngClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  renderCards();
})();

