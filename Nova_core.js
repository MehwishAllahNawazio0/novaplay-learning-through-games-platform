/* NOVAPLAY core: cards, badges, shared Student/Other + Grade modal, shared game shell */
(() => {
  const { games, levels, badges } = window.NovaData;
  const G = window.NovaGames;
  const $ = id => document.getElementById(id);
  const grid = $('gamesGrid'), note = $('ngNote'), badgeBox = $('gradeBadges'), printNote = $('ngPrintNote');
  const modal = $('ngModal'), body = $('ngBody'), title = $('ngTitle'), box = modal.querySelector('.ng-box');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 'all', game = null, lastFocus = null, session = 0, muted = false, paused = false, audio = null;
  let draft = {}, profile = null;
  try { profile = JSON.parse(sessionStorage.getItem('novaProfile')); } catch (e) {}
  const saveProfile = () => { try { sessionStorage.setItem('novaProfile', JSON.stringify(profile)); } catch (e) {} };

  /* ---------- sound ---------- */
  const SEQ = { ok: [[660, 0], [880, .09]], bad: [[200, 0], [170, .1]], pop: [[520, 0], [780, .05]], win: [[523, 0], [659, .1], [784, .2], [1047, .3]], tap: [[440, 0]], place: [[330, 0]] };
  function sfx(n) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      (SEQ[n] || SEQ.tap).forEach(([f, d]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = n === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t + d);
        g.gain.exponentialRampToValueAtTime(.14, t + d + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + d + .18);
        o.connect(g); g.connect(audio.destination); o.start(t + d); o.stop(t + d + .2);
      });
    } catch (e) {}
  }

  /* ---------- game cards ---------- */
  function renderCards() {
    const list = games.filter(g => active === 'all' || (active >= g.grades[0] && active <= g.grades[1]));
    grid.innerHTML = list.map((g, i) => `<button class="ng-card" data-id="${g.id}" type="button" style="--i:${i}"><span class="ng-free">FREE</span><span class="ng-thumb" style="--c1:${g.c1};--c2:${g.c2}"><span class="ng-emoji">${g.emoji}</span><span class="ng-deco d1">${g.deco[0]}</span><span class="ng-deco d2">${g.deco[1]}</span>${g.ready ? '' : '<span class="ng-soon">Coming Soon</span>'}</span><span class="ng-name">${g.title}</span><span class="ng-meta">Grades ${g.grades[0]} – ${g.grades[1]}<i aria-hidden="true" style="font-style:normal">🎮</i></span></button>`).join('');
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

  /* ---------- modal helpers ---------- */
  const open = () => { modal.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { session++; modal.hidden = true; body.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  const focusFirst = () => { const b = body.querySelector('button:not([disabled])'); if (b) b.focus(); };
  const label = () => profile && profile.type === 'student' ? `Student · Grade ${profile.grade}` : 'Free Play';

  function stepWho() {
    session++; box.classList.remove('nv-wide');
    title.textContent = "Who's Playing Today?";
    const last = t => profile && profile.type === t ? '<em class="nv-last">Last time</em>' : '';
    body.innerHTML = `<div class="nv-who">
      <button class="nv-pick" data-nv="student" type="button"><span class="nv-av">🧑‍🎓</span><b>Student</b><small>I'm a student.</small>${last('student')}</button>
      <button class="nv-pick" data-nv="free" type="button"><span class="nv-av">🎮</span><b>Other</b><small>I want to play freely.</small>${last('free')}</button></div>`;
    focusFirst();
  }
  function stepGrade() {
    title.textContent = 'Which Grade Are You In?';
    draft.grade = profile && profile.type === 'student' ? profile.grade : 0;
    body.innerHTML = `<div class="nv-grades" role="group" aria-label="Choose your grade">${[1, 2, 3, 4, 5, 6].map(n => `<button class="nv-grade" type="button" data-nv="grade" data-g="${n}" aria-pressed="${draft.grade === n}"><small>GRADE</small><b>${n}</b></button>`).join('')}</div>
      <p class="nv-err" id="nvErr" aria-live="polite"></p>
      <div class="ng-choices"><button class="ng-pill" type="button" data-nv="back-who" style="--p:#74c0fc">← Back</button><button class="ng-pill" type="button" data-nv="go">Continue →</button></div>`;
    focusFirst();
  }
  function stepReady() {
    title.textContent = game.title;
    body.innerHTML = `<div class="nv-ready"><div class="nv-big">${game.emoji}</div><p class="ng-sub">${game.desc}</p>
      <ul class="nv-facts"><li><b>Player:</b> ${label()}</li><li><b>Learning goal:</b> ${game.goal}</li></ul>
      <div class="ng-choices"><button class="ng-pill" type="button" data-nv="back-who" style="--p:#74c0fc">Change player</button><button class="ng-pill" type="button" data-nv="start" style="--p:#8ec91a">▶ Start</button></div></div>`;
    focusFirst();
  }

  function launch() {
    session++; const my = session; paused = false;
    const student = profile.type === 'student';
    const g = student ? profile.grade : 3;
    const level = student ? (g <= 2 ? levels[0] : g <= 4 ? levels[1] : levels[2]) : levels[1];
    title.textContent = game.title; box.classList.add('nv-wide');
    body.innerHTML = `<div class="nv-bar"><span class="nv-chip">${label()}</span><span class="nv-sp"></span>
      <button type="button" data-nv="pause" id="nvPause" aria-label="Pause">⏸</button><button type="button" data-nv="restart" aria-label="Restart">🔄</button><button type="button" data-nv="sound" id="nvSound" aria-label="Sound">${muted ? '🔇' : '🔊'}</button><button type="button" data-nv="exit" aria-label="Back to games">⌂</button></div>
      <div class="nv-play"><div class="nv-stage" id="nvStage"></div><div class="nv-pause" id="nvPauseBox" hidden><b>Paused</b><button class="ng-pill" type="button" data-nv="pause">▶ Resume</button></div></div>`;
    const stage = $('nvStage');
    const api = {
      get paused() { return paused; }, get muted() { return muted; }, sfx, reduce,
      result(stars, text) {
        if (my !== session) return;
        sfx(stars ? 'win' : 'bad');
        body.innerHTML = `<div class="nv-end"><div class="ng-stars" aria-label="${stars} stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><h3>${stars ? 'Great job!' : 'Nice try!'}</h3><p class="ng-sub">${text}</p>
          <div class="ng-choices"><button class="ng-pill" type="button" data-nv="start">▶ Play again</button><button class="ng-pill" type="button" data-nv="back-who" style="--p:#74c0fc">Change player</button><button class="ng-pill" type="button" data-nv="exit" style="--p:#ff8fab">Back to Games</button></div></div>`;
        focusFirst();
      }
    };
    try { G[game.id].start(stage, { grade: g, free: !student, level }, api); }
    catch (err) { console.error(err); stage.innerHTML = '<p class="ng-sub">Something went wrong. Please press restart.</p>'; }
  }

  grid.addEventListener('click', e => {
    const card = e.target.closest('.ng-card'); if (!card) return;
    lastFocus = card; game = games.find(x => x.id === card.dataset.id);
    open(); stepWho();
  });

  body.addEventListener('click', e => {
    const b = e.target.closest('[data-nv]'); if (!b) return;
    const a = b.dataset.nv;
    if (a === 'student') stepGrade();
    else if (a === 'free') { profile = { type: 'free' }; saveProfile(); stepReady(); }
    else if (a === 'grade') {
      draft.grade = +b.dataset.g;
      body.querySelectorAll('.nv-grade').forEach(x => x.setAttribute('aria-pressed', x === b));
      const er = $('nvErr'); if (er) er.textContent = ''; sfx('tap');
    }
    else if (a === 'go') {
      if (!draft.grade) { $('nvErr').textContent = 'Please pick your grade to continue.'; return; }
      profile = { type: 'student', grade: draft.grade }; saveProfile(); stepReady();
    }
    else if (a === 'back-who') stepWho();
    else if (a === 'start' || a === 'restart') launch();
    else if (a === 'pause') {
      paused = !paused; $('nvPauseBox').hidden = !paused;
      $('nvPause').textContent = paused ? '▶' : '⏸';
    }
    else if (a === 'sound') { muted = !muted; $('nvSound').textContent = muted ? '🔇' : '🔊'; }
    else if (a === 'exit') close();
  });
  $('ngClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  renderCards();
})();