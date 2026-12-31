(function () {
  'use strict';

  var E = window.TBEngine, LS = window.localStorage, $ = function (id) { return document.getElementById(id); };
  function loadJson(k, d) { try { var v = JSON.parse(LS.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function saveJson(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var cfg = Object.assign({
    sfx: true, music: false, vol: 0.65, symbols: false,
    rm: window.matchMedia('(prefers-reduced-motion:reduce)').matches
  }, loadJson('nv-tb-cfg', {}));

  var S = null, student = null, bestScore = 0;
  var aimAngle = -Math.PI / 3, isDragging = false;
  var raf = 0, lastT = 0, musicTimer = null, musicStep = 0;
  var particles = [], fallingBubbles = [], popRings = [];

  /* ---------- ORIGINAL BUBBLY WEB AUDIO ENGINE ---------- */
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
    click:   function () { tone(600, 0.05, 'sine', 0, 0.16); },
    swap:    function () { tone(460, 0.07, 'triangle', 640, 0.18); },
    shoot:   function () { tone(280, 0.11, 'sine', 580, 0.24); },
    bounce:  function () { tone(820, 0.06, 'sine', 620, 0.15); },
    attach:  function () { tone(240, 0.06, 'triangle', 175, 0.18); },
    pop:     function (n) {
      for (var i = 0; i < Math.min(n, 6); i++) {
        tone(560 + i * 75, 0.08, 'sine', 880 + i * 90, 0.22, i * 0.035);
      }
    },
    drop:    function () { tone(740, 0.16, 'sine', 300, 0.2, 0.06); },
    combo:   function () { tone(880, 0.09, 'triangle', 1175, 0.22, 0.05); },
    descend: function () { tone(190, 0.2, 'triangle', 120, 0.18); },
    clear:   function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0, 0.26, i * 0.08); }); },
    over:    function () { [392, 349, 294, 220].forEach(function (f, i) { tone(f, 0.22, 'sine', 0, 0.22, i * 0.12); }); }
  };

  var MELODY = [330, 392, 440, 392, 349, 440, 523, 440, 330, 392, 523, 659, 523, 440, 392, 0];
  function syncMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!cfg.sfx || !cfg.music) return;
    musicTimer = setInterval(function () {
      if (!S || S.paused || S.over || !cfg.sfx || !cfg.music) return;
      var f = MELODY[musicStep++ % MELODY.length];
      if (f) tone(f, 0.34, 'sine', 0, 0.045);
    }, 480);
  }

  function saveCfg() { saveJson('nv-tb-cfg', cfg); }
  function syncUi() {
    $('tbSfx').checked = cfg.sfx; $('tbMus').checked = cfg.music; $('tbVol').value = cfg.vol;
    $('tbSym').checked = cfg.symbols; $('tbRm').checked = cfg.rm;
    $('tbMuteBtn').innerHTML = '<i class="fa-solid ' + (cfg.sfx ? 'fa-volume-high' : 'fa-volume-xmark') + '"></i>';
    syncMusic();
  }

  /* ---------- CANVAS RENDERER (Poki Lavendar Arena + Capsule Launcher) ---------- */
  var canvas = $('tbCanvas'), ctx = canvas.getContext('2d');

  function drawBubble(c2d, x, y, r, colorId, alpha) {
    var p = E.PALETTE[colorId] || E.PALETTE[0];
    c2d.save();
    if (alpha != null) c2d.globalAlpha = alpha;
    var grad = c2d.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.1, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, p.c1);
    grad.addColorStop(1, p.c2);
    c2d.beginPath(); c2d.arc(x, y, r - 0.8, 0, Math.PI * 2);
    c2d.fillStyle = grad; c2d.fill();
    c2d.lineWidth = 1.5; c2d.strokeStyle = 'rgba(255,255,255,0.5)'; c2d.stroke();

    c2d.beginPath();
    c2d.ellipse(x - r * 0.28, y - r * 0.32, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2);
    c2d.fillStyle = 'rgba(255,255,255,0.6)'; c2d.fill();

    if (cfg.symbols) {
      c2d.fillStyle = 'rgba(255,255,255,0.9)';
      c2d.font = 'bold ' + Math.round(r * 0.7) + 'px Fredoka, sans-serif';
      c2d.textAlign = 'center'; c2d.textBaseline = 'middle';
      c2d.fillText(p.sym, x, y + 1);
    }
    c2d.restore();
  }

  function render() {
    // Soft lavender-periwinkle playfield (like Poki Tingly Bubble Shooter)
    var bg = ctx.createLinearGradient(0, 0, 0, E.H);
    bg.addColorStop(0, '#a5b4fc');
    bg.addColorStop(0.55, '#c7d2fe');
    bg.addColorStop(1, '#e0e7ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, E.W, E.H);

    if (!S) return;

    // White dashed danger line near bottom
    var dy = E.dangerY();
    ctx.save();
    ctx.setLineDash([10, 8]); ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath(); ctx.moveTo(10, dy); ctx.lineTo(E.W - 10, dy); ctx.stroke();
    ctx.restore();

    // Dotted aiming trajectory (exact wall bounce)
    if (!S.shot && !S.paused && !S.over && !S.stageCleared) {
      var pts = E.traceAim(S, aimAngle);
      ctx.save();
      ctx.setLineDash([4, 9]); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(30, 58, 138, 0.45)';
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
      ctx.restore();
    }

    // Bubbles on hex grid
    for (var r = 0; r < E.MAX_ROWS; r++) {
      var mc = E.maxCols(S, r);
      for (var c = 0; c < mc; c++) {
        var col = S.grid[r][c]; if (col < 0) continue;
        var pt = E.cellCenter(S, r, c);
        drawBubble(ctx, pt.x, pt.y, E.R, col);
      }
    }

    // Falling bubbles, rings & particles
    fallingBubbles.forEach(function (fb) { drawBubble(ctx, fb.x, fb.y, E.R, fb.color, Math.max(0, fb.alpha)); });
    popRings.forEach(function (pr) {
      ctx.save(); ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.rad, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,' + pr.alpha + ')'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    });
    particles.forEach(function (pt) {
      ctx.save(); ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });

    // Active flying projectile
    if (S.shot) drawBubble(ctx, S.shot.x, S.shot.y, E.R, S.shot.color);

    // Tilted Capsule Launcher (Next bubble in tail + Current bubble in front + White Arrow)
    var cp = E.cannonPos();
    ctx.save();
    ctx.translate(cp.x, cp.y);
    ctx.rotate(aimAngle);

    // Arrow extending ahead of capsule
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(22, -3); ctx.lineTo(48, -3); ctx.lineTo(48, -8); ctx.lineTo(62, 0);
    ctx.lineTo(48, 8); ctx.lineTo(48, 3); ctx.lineTo(22, 3); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Rounded silver-blue capsule housing
    ctx.fillStyle = 'rgba(241, 245, 249, 0.86)';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-48, -22, 74, 44, 22);
    ctx.fill(); ctx.stroke();

    // Next bubble in tail (-26, 0) & Current bubble in front (0, 0)
    drawBubble(ctx, -25, 0, 12, S.nextColor);
    if (!S.shot) drawBubble(ctx, 2, 0, E.R - 1, S.curColor);
    ctx.restore();
  }

  function renderHud() {
    if (!S) return;
    bestScore = Math.max(bestScore, S.score);
    $('tbStage').textContent = S.level;
    $('tbScore').textContent = S.score;
    $('tbBest').textContent = bestScore;

    var danger = false;
    for (var r = E.DANGER_ROW - 2; r < E.MAX_ROWS; r++) {
      for (var c = 0; c < E.maxCols(S, r); c++) if (S.grid[r][c] >= 0) danger = true;
    }
    $('tbDangerChip').hidden = !danger;

    var dots = $('tbMissDots'); dots.innerHTML = '';
    for (var i = 0; i < E.MAX_MISSES; i++) {
      var d = document.createElement('span');
      d.className = 'tb-miss-dot' + (i >= S.missesLeft ? ' used' : '');
      dots.appendChild(d);
    }
  }

  function toast(txt) {
    var el = $('tbToast'); el.textContent = txt; el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    setTimeout(function () { el.hidden = true; }, 950);
  }

  function spawnBurst(cells, isDrop) {
    if (cfg.rm) return;
    cells.forEach(function (c) {
      var pal = E.PALETTE[c.color] || E.PALETTE[0];
      if (isDrop) {
        fallingBubbles.push({ x: c.x, y: c.y, vy: 50 + Math.random() * 60, vx: (Math.random() - 0.5) * 70, color: c.color, alpha: 1 });
      } else {
        popRings.push({ x: c.x, y: c.y, rad: E.R * 0.5, alpha: 0.9 });
        for (var i = 0; i < 6; i++) {
          var ang = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 110;
          particles.push({ x: c.x, y: c.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, size: 3 + Math.random() * 3, color: pal.c1, life: 1 });
        }
      }
    });
  }

  function handleEvents(ev) {
    ev.forEach(function (e) {
      if (e.t === 'bounce') SND.bounce();
      else if (e.t === 'attach') SND.attach();
      else if (e.t === 'pop') {
        SND.pop(e.cells.length);
        spawnBurst(e.cells, false);
        if (e.dropped.length) { SND.drop(); spawnBurst(e.dropped, true); }
        if (e.streak >= 2) { SND.combo(); toast('COMBO x' + e.streak + '!'); }
        else if (e.cells.length >= 5) toast('SUPER POP!');
        $('tbGain').textContent = '+' + e.pts;
        setTimeout(function () { $('tbGain').textContent = ''; }, 900);
        var bMap = loadJson('nv-tb-best', {});
        if (S.score > (bMap[studentKey()] || 0)) { bMap[studentKey()] = S.score; saveJson('nv-tb-best', bMap); }
      } else if (e.t === 'descend') { SND.descend(); toast('ROW DROPPED!'); }
      else if (e.t === 'clear') {
        SND.clear();
        $('tbLvlNote').textContent = 'Awesome, ' + student.name + '! Stage ' + e.level + ' cleared (+' + e.bonus + ' bonus points)!';
        $('tbLvlOv').hidden = false;
      } else if (e.t === 'over') { finishGame(); }
    });
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    var dt = lastT ? (t - lastT) / 1000 : 0; lastT = t;
    if (!S) return;
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; p.life -= dt * 2.2;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (var j = popRings.length - 1; j >= 0; j--) {
      var pr = popRings[j]; pr.rad += dt * 95; pr.alpha -= dt * 2.8;
      if (pr.alpha <= 0) popRings.splice(j, 1);
    }
    for (var k = fallingBubbles.length - 1; k >= 0; k--) {
      var fb = fallingBubbles[k]; fb.x += fb.vx * dt; fb.y += fb.vy * dt; fb.vy += 520 * dt; fb.alpha -= dt * 0.9;
      if (fb.y > E.H + 30 || fb.alpha <= 0) fallingBubbles.splice(k, 1);
    }
    if (!S.paused && !S.over && !S.stageCleared) {
      var ev = E.tick(S, dt);
      if (ev.length) { handleEvents(ev); renderHud(); }
    }
    render();
  }

  function updateAimFromPointer(e) {
    var rect = canvas.getBoundingClientRect();
    var px = (e.clientX - rect.left) * (E.W / rect.width);
    var py = (e.clientY - rect.top) * (E.H / rect.height);
    var cp = E.cannonPos();
    aimAngle = E.clampAngle(Math.atan2(py - cp.y, px - cp.x));
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (!S || S.paused || S.over || S.stageCleared) return;
    getCtx(); isDragging = true; updateAimFromPointer(e);
    if (e.pointerType !== 'touch') {
      if (E.shoot(S, aimAngle)) { SND.shoot(); renderHud(); }
      isDragging = false;
    }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!S || S.paused || S.over) return;
    if (e.pointerType !== 'touch' || isDragging) updateAimFromPointer(e);
  });
  window.addEventListener('pointerup', function (e) {
    if (!isDragging) return;
    isDragging = false;
    if (e.pointerType === 'touch' && S && !S.paused && !S.over && !S.stageCleared) {
      updateAimFromPointer(e);
      if (E.shoot(S, aimAngle)) { SND.shoot(); renderHud(); }
    }
  });

  function formatSec(sec) {
    var m = Math.floor((sec || 0) / 60), s = Math.floor((sec || 0) % 60);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function studentKey() { return (student.name + '__' + student.classLevel).toLowerCase().replace(/[^a-z0-9]+/g, '_'); }

  function startNewGame(level, carry) {
    var prev = carry ? { score: S.score, popped: S.popped, dropped: S.dropped, shots: S.shotsFired, matches: S.matchesCount, time: S.totalTime } : null;
    var tier = student.classLevel === 'K' ? 1 : parseInt(student.classLevel, 10) <= 2 ? 1 : 2;
    S = E.create(level || 1, tier);
    if (prev) { S.score = prev.score; S.popped = prev.popped; S.dropped = prev.dropped; S.shotsFired = prev.shots; S.matchesCount = prev.matches; S.totalTime = prev.time; }
    bestScore = (loadJson('nv-tb-best', {})[studentKey()]) || 0;
    particles = []; fallingBubbles = []; popRings = [];
    $('tbOverOv').hidden = true; $('tbLvlOv').hidden = true; $('tbPauseOv').hidden = true;
    renderHud();
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function finishGame() {
    SND.over();
    var bMap = loadJson('nv-tb-best', {});
    bestScore = Math.max(bMap[studentKey()] || 0, S.score); bMap[studentKey()] = bestScore; saveJson('nv-tb-best', bMap);
    var dur = formatSec(S.totalTime), hKey = 'nv-tb-hist-' + studentKey(), hist = loadJson(hKey, []);
    hist.unshift({ score: S.score, level: S.level, popped: S.popped, dur: dur, at: new Date().toLocaleString() });
    saveJson(hKey, hist.slice(0, 25));

    var res = [
      ['Student', student.name], ['Grade', NovaWelcome.label(student)],
      ['Final Score', S.score], ['High Score', bestScore],
      ['Stage Reached', S.level], ['Bubbles Popped', S.popped],
      ['Total Shots', S.shotsFired], ['Dropped Bonus', S.dropped],
      ['Matches', S.matchesCount], ['Duration', dur]
    ];
    var grid = $('tbResGrid'); grid.innerHTML = '';
    res.forEach(function (pair) {
      var d = document.createElement('div'); d.innerHTML = '<small>' + pair[0] + '</small><strong>' + pair[1] + '</strong>'; grid.appendChild(d);
    });
    var note = $('tbSaveNote'); note.textContent = 'Saved locally on this device.';
    var gNum = parseInt(student.classLevel, 10);
    if (gNum >= 1 && gNum <= 6) {
      fetch('/api/game-result', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_name: student.name.slice(0, 40), grade: gNum, game: 'Tingly Bubble Shooter', score: S.score, completed: true, items_count: S.popped })
      }).then(function (r) { if (r.ok) note.textContent = 'Saved on this device and NovaPlay server.'; }).catch(function () {});
    }
    $('tbOverOv').hidden = false;
  }

  $('tbSwapBtn').onclick = function () { if (S && E.swap(S)) SND.swap(); };
  $('tbPauseBtn').onclick = function () { if (!S || S.over) return; S.paused = true; SND.click(); $('tbPauseOv').hidden = false; };
  $('tbResumeBtn').onclick = function () { if (!S) return; S.paused = false; lastT = 0; SND.click(); $('tbPauseOv').hidden = true; };
  $('tbPauseRestartBtn').onclick = function () { SND.click(); startNewGame(1, false); };
  $('tbRestartBtn').onclick = function () {
    if (S && !S.over && S.shotsFired > 0 && !confirm('Restart game? Current progress will reset.')) return;
    SND.click(); startNewGame(1, false);
  };
  $('tbNextLvlBtn').onclick = function () { SND.click(); startNewGame(S.level + 1, true); };
  $('tbPlayAgainBtn').onclick = function () { SND.click(); startNewGame(1, false); };
  $('tbSetBtn').onclick = function () { if (S && !S.over) S.paused = true; SND.click(); $('tbSetOv').hidden = false; };
  $('tbSetClose').onclick = function () { SND.click(); $('tbSetOv').hidden = true; if (S && $('tbPauseOv').hidden) { S.paused = false; lastT = 0; } };
  $('tbMuteBtn').onclick = function () { cfg.sfx = !cfg.sfx; saveCfg(); syncUi(); if (cfg.sfx) SND.click(); };
  $('tbSfx').onchange = function (e) { cfg.sfx = e.target.checked; saveCfg(); syncUi(); };
  $('tbMus').onchange = function (e) { cfg.music = e.target.checked; saveCfg(); syncUi(); };
  $('tbVol').oninput = function (e) { cfg.vol = Number(e.target.value); saveCfg(); };
  $('tbSym').onchange = function (e) { cfg.symbols = e.target.checked; saveCfg(); syncUi(); };
  $('tbRm').onchange = function (e) { cfg.rm = e.target.checked; saveCfg(); };

  $('tbHistBtn').onclick = function () {
    SND.click();
    var hist = loadJson('nv-tb-hist-' + studentKey(), []);
    $('tbHistBestNote').textContent = student.name + ' (' + NovaWelcome.label(student) + ') · High Score: ' + bestScore;
    $('tbHistList').innerHTML = hist.length
      ? hist.map(function (h) { return '<div><strong>' + h.score + ' pts</strong> · Stage ' + h.level + ' · ' + h.popped + ' popped · ' + h.dur + '<br><small style="color:#64748b">' + h.at + '</small></div>'; }).join('')
      : '<p style="text-align:center;color:#64748b;">No completed runs yet.</p>';
    $('tbHistOv').hidden = false;
  };
  $('tbHistClose').onclick = function () { SND.click(); $('tbHistOv').hidden = true; };

  window.addEventListener('keydown', function (e) {
    if (!S || $('tbApp').hidden || S.over) return;
    if (e.code === 'Space') { e.preventDefault(); if (E.swap(S)) SND.swap(); }
    if (e.key === 'p' || e.key === 'P') { S.paused ? $('tbResumeBtn').click() : $('tbPauseBtn').click(); }
  });

  function iconSVG() {
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tingly Bubble Shooter icon">' +
      '<defs>' +
        '<radialGradient id="tbR" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff"/><stop offset="35%" stop-color="#fb7185"/><stop offset="100%" stop-color="#e11d48"/></radialGradient>' +
        '<radialGradient id="tbB" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff"/><stop offset="35%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></radialGradient>' +
        '<radialGradient id="tbY" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff"/><stop offset="35%" stop-color="#fde047"/><stop offset="100%" stop-color="#ea580c"/></radialGradient>' +
      '</defs>' +
      '<circle cx="21" cy="22" r="14" fill="url(#tbR)"/>' +
      '<circle cx="43" cy="22" r="14" fill="url(#tbB)"/>' +
      '<circle cx="32" cy="41" r="14" fill="url(#tbY)"/>' +
    '</svg>';
  }

  syncUi();
  NovaWelcome.open({
    title: 'Tingly Bubble Shooter',
    kind: 'bubble',
    preview: iconSVG(),
    onStart: function (s) {
      student = s;
      $('tbWho').textContent = s.name + ' • ' + NovaWelcome.label(s);
      $('tbApp').hidden = false;
      SND.click();
      startNewGame(1, false);
    }
  });

  if (!document.getElementById('tb-nvw-fix')) {
    var st = document.createElement('style');
    st.id = 'tb-nvw-fix';
    st.textContent = '.nvw{background:rgba(4,14,32,.56)!important;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}.nvw-card{width:min(395px,100%)!important;padding:22px 24px!important}.nvw-prev{width:54px!important;height:54px!important;aspect-ratio:1!important;border-radius:0!important;box-shadow:none!important;margin:0 auto 10px!important}.nvw-card h2{font-size:1.38rem!important;margin:0 0 6px!important}.nvw-card p{font-size:.88rem!important;margin:0 0 12px!important}.nvw-card label{font-size:.82rem!important;margin:8px 0 4px!important}.nvw-card input,.nvw-card select{padding:10px 12px!important;font-size:.95rem!important}.nvw-go{margin-top:12px!important;padding:12px!important;border-radius:50px!important;font-size:1rem!important}';
    document.head.appendChild(st);
  }
})();