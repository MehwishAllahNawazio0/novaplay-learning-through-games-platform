(function () {
  'use strict';

  var E = window.LMGEngine, LS = window.localStorage, $ = function (id) { return document.getElementById(id); };
  function loadJson(k, d) { try { var v = JSON.parse(LS.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function saveJson(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var cfg = Object.assign({
    sfx: true, music: false, vol: 0.65, rm: window.matchMedia('(prefers-reduced-motion:reduce)').matches
  }, loadJson('nv-lmg-cfg', {}));

  var S = null, student = null, hoverCell = null, activeHint = null;
  var raf = 0, lastT = 0, animClock = 0, musicTimer = null, musicStep = 0;

  /* ---------- GARDEN AUDIO ENGINE ---------- */
  var ac = null;
  function getCtx() {
    if (!ac) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); }
    if (ac.state === 'suspended') ac.resume().catch(function () {});
    return ac;
  }
  function tone(f, d, type, f2, g, delay) {
    if (!cfg.sfx) return;
    try {
      var ctx = getCtx(); if (!ctx) return;
      var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), n = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      n.gain.setValueAtTime(Math.max(0.001, (g || 0.22) * cfg.vol), t);
      n.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(n).connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) {}
  }
  var SND = {
    click: function () { tone(560, 0.05, 'sine', 0, 0.16); },
    dig:   function () { tone(320, 0.09, 'triangle', 480, 0.22); },
    place: function () { tone(240, 0.08, 'triangle', 180, 0.24); },
    valve: function () { tone(420, 0.08, 'square', 620, 0.12); },
    bloom: function () { tone(659, 0.11, 'sine', 880, 0.24, 0.05); tone(987, 0.16, 'triangle', 1318, 0.22, 0.12); },
    fail:  function () { [349, 294, 220].forEach(function (f, i) { tone(f, 0.18, 'sine', 0, 0.2, i * 0.1); }); },
    win:   function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0, 0.26, i * 0.09); }); }
  };

  var MELODY = [392, 440, 523, 440, 349, 440, 523, 587, 523, 440, 392, 330, 294, 330, 392, 0];
  function syncMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!cfg.sfx || !cfg.music) return;
    musicTimer = setInterval(function () {
      if (!S || S.paused || S.status !== 'playing' || !cfg.sfx || !cfg.music) return;
      var f = MELODY[musicStep++ % MELODY.length];
      if (f) tone(f, 0.36, 'sine', 0, 0.045);
    }, 500);
  }
  function saveCfg() { saveJson('nv-lmg-cfg', cfg); }
  function syncUi() {
    $('lmgSfx').checked = cfg.sfx; $('lmgMus').checked = cfg.music;
    $('lmgVol').value = cfg.vol; $('lmgRm').checked = cfg.rm;
    $('lmgMuteBtn').innerHTML = '<i class="fa-solid ' + (cfg.sfx ? 'fa-volume-high' : 'fa-volume-xmark') + '"></i>';
    syncMusic();
  }

  /* ---------- GARDEN CANVAS RENDERER ---------- */
  var canvas = $('lmgCanvas'), ctx = canvas.getContext('2d'), TILE = 70;

  function drawWaterTile(x, y) {
    ctx.fillStyle = '#0ea5e9'; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    var shift = Math.sin(animClock * 3 + x * 0.05) * 4;
    ctx.fillRect(x + 12 + shift, y + 18, 18, 3);
    ctx.fillRect(x + 34 - shift, y + 44, 20, 3);
  }

  function drawRaisedBlock(x, y, topCol1, topCol2, lipCol, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.fillStyle = lipCol; ctx.fillRect(x + 2, y + TILE - 11, TILE - 4, 10);
    var g = ctx.createLinearGradient(x, y, x, y + TILE - 10);
    g.addColorStop(0, topCol1); g.addColorStop(1, topCol2);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 10, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  function drawValve(x, y, open) {
    var cx = x + TILE / 2, cy = y + TILE / 2;
    ctx.save(); ctx.translate(cx, cy);
    if (open) ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = open ? '#38bdf8' : '#cbd5e1'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
    ctx.fillStyle = open ? '#0284c7' : '#64748b';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  function drawPipe(x, y) {
    var cx = x + TILE / 2, cy = y + TILE / 2;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fillStyle = '#7f1d1d'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#ef4444'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function drawFlower(x, y, watered) {
    var cx = x + TILE / 2, cy = y + TILE / 2 + 4;
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx, cy + 24); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(cx - 8, cy + 16, 7, 4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8, cy + 16, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 11, cy - 6 + Math.sin(a) * 11, 7, 0, Math.PI * 2);
      ctx.fillStyle = watered ? '#ffffff' : '#e2e8f0'; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy - 6, 9, 0, Math.PI * 2); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.strokeStyle = '#ca8a04'; ctx.stroke();
    ctx.fillStyle = '#451a03'; ctx.fillRect(cx - 4, cy - 9, 2.5, 2.5); ctx.fillRect(cx + 2, cy - 9, 2.5, 2.5);
    ctx.beginPath();
    if (watered) ctx.arc(cx, cy - 5, 4, 0.1, Math.PI - 0.1);
    else ctx.arc(cx, cy - 1, 3.5, Math.PI + 0.2, -0.2);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.6; ctx.stroke();
    if (!watered) {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx - 18, cy - 22, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(cx - 18, cy - 20, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawGnome(x, y, wet) {
    var cx = x + TILE / 2, cy = y + TILE / 2 + 8;
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(cx - 11, cy - 4, 22, 20, 6); ctx.fill();
    ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(cx, cy - 2, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fed7aa'; ctx.beginPath(); ctx.arc(cx, cy - 7, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wet ? '#991b1b' : '#dc2626';
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 10); ctx.lineTo(cx, cy - 29); ctx.lineTo(cx + 10, cy - 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - 3, cy - 9, 2, 2); ctx.fillRect(cx + 1, cy - 9, 2, 2);
  }

  function drawPointingHand(r, c) {
    var cx = c * TILE + TILE / 2, cy = r * TILE + TILE / 2;
    var bob = Math.sin(animClock * 5) * 5;
    ctx.save();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
    ctx.strokeRect(c * TILE + 4, r * TILE + 4, TILE - 8, TILE - 8);
    ctx.translate(cx + 6, cy + 12 + bob);
    ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('👆', 0, 0);
    ctx.restore();
  }

  function getActiveTutorialStep() {
    if (!S || !S.tutorialSteps || S.status !== 'playing') return null;
    for (var i = 0; i < S.tutorialSteps.length; i++) {
      var st = S.tutorialSteps[i];
      if (S.grid[st.r][st.c] === 'S') return st;
    }
    return null;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!S) return;

    for (var r = 0; r < E.ROWS; r++) {
      for (var c = 0; c < E.COLS; c++) {
        var x = c * TILE, y = r * TILE, ch = S.grid[r][c], isW = S.water[r][c];
        ctx.fillStyle = ((r + c) % 2 === 0) ? '#65a30d' : '#4d7c0f';
        ctx.fillRect(x, y, TILE, TILE);
        if (isW) drawWaterTile(x, y);

        if (ch === '#') drawRaisedBlock(x, y, '#a3e635', '#65a30d', '#78350f');
        else if (ch === 'S') drawRaisedBlock(x, y, '#fef08a', '#eab308', '#a16207');
        else if (ch === 'V' || ch === 'O') { drawRaisedBlock(x, y, '#84cc16', '#4d7c0f', '#713f12'); drawValve(x, y, ch === 'O'); }
        else if (ch === 'P') drawPipe(x, y);
        else if (ch === 'F') drawFlower(x, y, isW);
        else if (ch === 'G') drawGnome(x, y, isW);

        if (hoverCell && hoverCell.r === r && hoverCell.c === c && S.status === 'playing') {
          if (ch === '.' && !isW && S.sandBag > 0) {
            drawRaisedBlock(x, y, '#fef08a', '#eab308', '#a16207', 0.45);
          }
          if (ch === 'S' || ch === 'V' || ch === 'O' || (ch === '.' && !isW && S.sandBag > 0)) {
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
          }
        }
      }
    }

    var tut = getActiveTutorialStep();
    if (activeHint && !activeHint.deadEnd) {
      drawPointingHand(activeHint.r, activeHint.c);
      $('lmgGuideText').textContent = activeHint.msg;
      $('lmgGuide').hidden = false;
    } else if (activeHint && activeHint.deadEnd) {
      $('lmgGuideText').textContent = activeHint.msg;
      $('lmgGuide').hidden = false;
    } else if (tut) {
      drawPointingHand(tut.r, tut.c);
      $('lmgGuideText').textContent = tut.msg;
      $('lmgGuide').hidden = false;
    } else if (hoverCell && S.status === 'playing') {
      var hch = S.grid[hoverCell.r][hoverCell.c];
      if (hch === 'S') { $('lmgGuideText').textContent = 'Click to dig this Sand Block (+1 to your bag).'; $('lmgGuide').hidden = false; }
      else if (hch === 'V' || hch === 'O') { $('lmgGuideText').textContent = 'Click to turn this Grey Valve ' + (hch === 'V' ? 'OPEN' : 'CLOSED') + '.'; $('lmgGuide').hidden = false; }
      else if (hch === 'P') { $('lmgGuideText').textContent = 'Red Underground Pipe (fixed): Water entering here flows out of the twin red ring!'; $('lmgGuide').hidden = false; }
      else if (hch === '.' && !S.water[hoverCell.r][hoverCell.c] && S.sandBag > 0) { $('lmgGuideText').textContent = 'Click to place a Sand Block here to block water.'; $('lmgGuide').hidden = false; }
      else $('lmgGuide').hidden = true;
    } else {
      $('lmgGuide').hidden = true;
    }
  }

  function syncHud() {
    if (!S) return;
    $('lmgLvlLabel').textContent = 'Level ' + S.level + ' / ' + E.LEVELS.length;
    $('lmgFlowerProg').textContent = '🌼 ' + S.flowersWatered + ' / ' + S.flowersTotal;
    $('lmgSandCount').textContent = S.sandBag;
    $('lmgUndoBtn').disabled = S.undoStack.length === 0 || S.status !== 'playing';
    $('lmgWinOv').hidden = S.status !== 'won';
    $('lmgFailOv').hidden = S.status !== 'failed';
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    var dt = lastT ? (t - lastT) / 1000 : 0; lastT = t;
    if (!S) return;
    if (!cfg.rm) animClock += dt;
    if (!S.paused && S.status === 'playing') S.elapsed += dt;
    render();
  }

  function cellFromPointer(e) {
    var rect = canvas.getBoundingClientRect();
    var px = (e.clientX - rect.left) * (canvas.width / rect.width);
    var py = (e.clientY - rect.top) * (canvas.height / rect.height);
    var c = Math.floor(px / TILE), r = Math.floor(py / TILE);
    if (r < 0 || c < 0 || r >= E.ROWS || c >= E.COLS) return null;
    return { r: r, c: c };
  }

  canvas.addEventListener('pointermove', function (e) { hoverCell = cellFromPointer(e); });
  canvas.addEventListener('pointerleave', function () { hoverCell = null; });
  canvas.addEventListener('pointerdown', function (e) {
    if (!S || S.paused || S.status !== 'playing') return;
    getCtx();
    var cell = cellFromPointer(e); if (!cell) return;
    var res = E.interact(S, cell.r, cell.c);
    if (!res.ok) return;
    activeHint = null;
    if (res.action === 'dig') SND.dig();
    else if (res.action === 'place') SND.place();
    else if (res.action === 'valveOpen' || res.action === 'valveClose') SND.valve();
    if (res.newlyWatered) SND.bloom();
    if (res.status === 'won') onLevelWon();
    else if (res.status === 'failed') SND.fail();
    syncHud();
  });

  function studentKey() { return (student.name + '__' + student.classLevel).toLowerCase().replace(/[^a-z0-9]+/g, '_'); }
  function getProgress() { return loadJson('nv-lmg-prog-' + studentKey(), { unlocked: 1, completed: [], history: [] }); }

  function onLevelWon() {
    SND.win();
    var prog = getProgress();
    if (prog.completed.indexOf(S.level) === -1) prog.completed.push(S.level);
    if (S.level >= prog.unlocked && S.level < E.LEVELS.length) prog.unlocked = S.level + 1;
    prog.history.unshift({ level: S.level, title: S.title, moves: S.moves, secs: Math.round(S.elapsed), at: new Date().toLocaleString() });
    prog.history = prog.history.slice(0, 30);
    saveJson('nv-lmg-prog-' + studentKey(), prog);
    $('lmgWinSub').textContent = 'Level ' + S.level + ' ("' + S.title + '") solved in ' + S.moves + ' moves!';
    var gNum = parseInt(student.classLevel, 10);
    if (gNum >= 1 && gNum <= 6) {
      fetch('/api/game-result', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_name: student.name.slice(0, 40), grade: gNum, game: 'Let Me Grow', score: S.level * 100, completed: true, items_count: S.flowersWatered })
      }).catch(function () {});
    }
  }

  function startLevel(lvl) {
    S = E.create(lvl); hoverCell = null; activeHint = null;
    $('lmgLevelsOv').hidden = true; $('lmgPauseOv').hidden = true;
    syncHud();
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function openLevelsModal() {
    SND.click();
    var prog = getProgress(), grid = $('lmgLvlGrid'); grid.innerHTML = '';
    E.LEVELS.forEach(function (lv) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'lmg-lvl-btn' + (prog.completed.indexOf(lv.id) !== -1 ? ' done' : '') + (S && S.level === lv.id ? ' cur' : '');
      b.textContent = lv.id; b.disabled = lv.id > prog.unlocked;
      b.onclick = function () { SND.click(); startLevel(lv.id); };
      grid.appendChild(b);
    });
    $('lmgLevelsOv').hidden = false;
  }

  $('lmgHintBtn').onclick = function () {
    if (!S || S.paused || S.status !== 'playing') return;
    SND.click();
    activeHint = E.findNextHint(S);
  };
  $('lmgUndoBtn').onclick = function () { if (S && E.undo(S)) { activeHint = null; SND.click(); syncHud(); } };
  $('lmgFailUndo').onclick = function () { if (S && E.undo(S)) { activeHint = null; SND.click(); syncHud(); } };
  $('lmgRetryBtn').onclick = function () { SND.click(); startLevel(S ? S.level : 1); };
  $('lmgFailRetry').onclick = function () { SND.click(); startLevel(S ? S.level : 1); };
  $('lmgWinReplay').onclick = function () { SND.click(); startLevel(S.level); };
  $('lmgWinNext').onclick = function () { SND.click(); startLevel(S.level < E.LEVELS.length ? S.level + 1 : 1); };
  $('lmgLevelsBtn').onclick = openLevelsModal;
  $('lmgWinLevels').onclick = openLevelsModal;
  $('lmgLevelsClose').onclick = function () { SND.click(); $('lmgLevelsOv').hidden = true; };

  $('lmgPauseBtn').onclick = function () { if (!S) return; S.paused = true; SND.click(); $('lmgPauseOv').hidden = false; };
  $('lmgResumeBtn').onclick = function () { if (!S) return; S.paused = false; lastT = 0; SND.click(); $('lmgPauseOv').hidden = true; };
  $('lmgPauseRestart').onclick = function () { SND.click(); startLevel(S ? S.level : 1); };
  $('lmgSetBtn').onclick = function () { if (S) S.paused = true; SND.click(); $('lmgSetOv').hidden = false; };
  $('lmgSetClose').onclick = function () { SND.click(); $('lmgSetOv').hidden = true; if (S && $('lmgPauseOv').hidden) { S.paused = false; lastT = 0; } };
  $('lmgMuteBtn').onclick = function () { cfg.sfx = !cfg.sfx; saveCfg(); syncUi(); if (cfg.sfx) SND.click(); };
  $('lmgSfx').onchange = function (e) { cfg.sfx = e.target.checked; saveCfg(); syncUi(); };
  $('lmgMus').onchange = function (e) { cfg.music = e.target.checked; saveCfg(); syncUi(); };
  $('lmgVol').oninput = function (e) { cfg.vol = Number(e.target.value); saveCfg(); };
  $('lmgRm').onchange = function (e) { cfg.rm = e.target.checked; saveCfg(); };

  $('lmgHistBtn').onclick = function () {
    SND.click();
    var prog = getProgress();
    $('lmgHistSummary').textContent = student.name + ' (' + NovaWelcome.label(student) + ') · Completed ' + prog.completed.length + ' / ' + E.LEVELS.length + ' levels';
    $('lmgHistList').innerHTML = prog.history.length
      ? prog.history.map(function (h) { return '<div><strong>Level ' + h.level + ' · ' + h.title + '</strong> — ' + h.moves + ' moves (' + h.secs + 's)<br><small style="color:#64748b">' + h.at + '</small></div>'; }).join('')
      : '<p style="text-align:center;color:#64748b;">No levels completed yet.</p>';
    $('lmgHistOv').hidden = false;
  };
  $('lmgHistClose').onclick = function () { SND.click(); $('lmgHistOv').hidden = true; };

  function iconSVG() {
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Let Me Grow icon">' +
      '<circle cx="32" cy="24" r="9" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<circle cx="22" cy="20" r="7" fill="#ffffff"/><circle cx="42" cy="20" r="7" fill="#ffffff"/>' +
      '<circle cx="24" cy="30" r="7" fill="#ffffff"/><circle cx="40" cy="30" r="7" fill="#ffffff"/>' +
      '<circle cx="32" cy="14" r="7" fill="#ffffff"/>' +
      '<circle cx="32" cy="24" r="8" fill="#facc15"/>' +
      '<path d="M32 32v22" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="24" cy="45" rx="7" ry="4" transform="rotate(-25 24 45)" fill="#22c55e"/>' +
      '<ellipse cx="40" cy="45" rx="7" ry="4" transform="rotate(25 40 45)" fill="#22c55e"/>' +
      '<path d="M51 12c0 0 6 7 6 11a6 6 0 1 1-12 0c0-4 6-11 6-11z" fill="#38bdf8"/>' +
    '</svg>';
  }

  syncUi();
  NovaWelcome.open({
    title: 'Let Me Grow',
    kind: 'garden puzzle',
    preview: iconSVG(),
    onStart: function (s) {
      student = s;
      $('lmgWho').textContent = s.name + ' • ' + NovaWelcome.label(s);
      $('lmgApp').hidden = false;
      SND.click();
      startLevel(1);
    }
  });

  if (!document.getElementById('lmg-nvw-fix')) {
    var st = document.createElement('style');
    st.id = 'lmg-nvw-fix';
    st.textContent = '.nvw{background:rgba(4,14,32,.56)!important;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}.nvw-card{width:min(395px,100%)!important;padding:22px 24px!important}.nvw-prev{width:54px!important;height:54px!important;aspect-ratio:1!important;border-radius:0!important;box-shadow:none!important;margin:0 auto 10px!important}.nvw-card h2{font-size:1.38rem!important;margin:0 0 6px!important}.nvw-card p{font-size:.88rem!important;margin:0 0 12px!important}.nvw-card label{font-size:.82rem!important;margin:8px 0 4px!important}.nvw-card input,.nvw-card select{padding:10px 12px!important;font-size:.95rem!important}.nvw-go{margin-top:12px!important;padding:12px!important;border-radius:50px!important;font-size:1rem!important}';
    document.head.appendChild(st);
  }
})();