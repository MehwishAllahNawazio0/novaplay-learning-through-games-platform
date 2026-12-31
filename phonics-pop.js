/* NovaPlay Phonics Pop — Word-Spelling Bubble Pop (42 Words) + Acoustic Phoneme Audio + Rainbow Reward */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const LS = localStorage;
  const SKEY = 'novaplay-student';
  const BEST_KEY = 'novaplay-pp-best';
  const WORDS_PER_LEVEL = 10;

  const GL = { PreK: 'Pre-K', K: 'Kindergarten' };
  const glabel = g => GL[g] || 'Grade ' + g;

  function readJson(key, fallback) {
    try { const v = JSON.parse(LS.getItem(key) || 'null'); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { LS.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- 42 Phonics Words Across 4 Levels ---------- */
  const EASY_WORDS = ['CAT', 'SUN', 'DOG', 'MAT', 'PIN', 'BUG', 'HAT', 'BED', 'FOX', 'MOP', 'CUP', 'RED', 'PEN', 'VAN'];
  const MED_WORDS  = ['FISH', 'SHIP', 'FROG', 'STAR', 'DUCK', 'CHAT', 'THIN', 'CRAB', 'DRUM', 'HAND', 'BELL', 'CAKE', 'BOOK', 'TREE'];
  const HARD_WORDS = ['TRAIN', 'PLANT', 'SHELL', 'CLOUD', 'WHALE', 'BRUSH', 'CLOCK', 'GRAPE', 'SMILE', 'STONE', 'CHAIR', 'LIGHT', 'APPLE', 'BREAD'];

  const LEVELS = {
    easy:   { label: 'Easy',   next: 'medium', words: EASY_WORDS },
    medium: { label: 'Medium', next: 'hard',   words: MED_WORDS },
    hard:   { label: 'Hard',   next: 'mixed',  words: HARD_WORDS },
    mixed:  { label: 'Mixed',  next: null,     words: [...EASY_WORDS, ...MED_WORDS, ...HARD_WORDS] }
  };

  /* ---------- Acoustic Phoneme Data ---------- */
  const PHONEMES = {
    S: { kind: 'fric', hp: 4300, dur: 0.30 },
    A: { kind: 'vowel', f1: 740, f2: 1620, dur: 0.26 },
    T: { kind: 'stop', bp: 3800, dur: 0.055 },
    P: { kind: 'stop', bp: 680, dur: 0.055 },
    I: { kind: 'vowel', f1: 400, f2: 2050, dur: 0.26 },
    N: { kind: 'nasal', f1: 310, f2: 1200, dur: 0.28 },
    M: { kind: 'nasal', f1: 270, f2: 950, dur: 0.30 },
    D: { kind: 'vstop', bp: 2600, dur: 0.085 },
    G: { kind: 'vstop', bp: 1450, dur: 0.095 },
    O: { kind: 'vowel', f1: 580, f2: 920, dur: 0.28 },
    C: { kind: 'stop', bp: 1850, dur: 0.06 },
    K: { kind: 'stop', bp: 1850, dur: 0.06 },
    E: { kind: 'vowel', f1: 550, f2: 1820, dur: 0.26 },
    U: { kind: 'vowel', f1: 620, f2: 1180, dur: 0.26 },
    R: { kind: 'vowel', f1: 450, f2: 1320, dur: 0.26 },
    H: { kind: 'fric', bp: 1350, dur: 0.22, q: 1.0 },
    B: { kind: 'vstop', bp: 720, dur: 0.085 },
    F: { kind: 'fric', hp: 2100, dur: 0.28, gain: 0.16 },
    L: { kind: 'vowel', f1: 380, f2: 1480, dur: 0.28 },
    V: { kind: 'fric', hp: 1600, dur: 0.26, gain: 0.16 },
    W: { kind: 'vowel', f1: 320, f2: 750, dur: 0.26 },
    X: { kind: 'fric', hp: 3600, dur: 0.24, gain: 0.24 },
    J: { kind: 'vstop', bp: 2400, dur: 0.09 },
    Q: { kind: 'stop', bp: 1650, dur: 0.07 },
    Y: { kind: 'vowel', f1: 340, f2: 2100, dur: 0.26 },
    Z: { kind: 'fric', hp: 4100, dur: 0.28, gain: 0.22 }
  };

  /* ---------- Independent Audio & Phoneme Engine ---------- */
  const AudioEngine = (() => {
    let ctx = null, musicGain = null, sfxGain = null, voiceGain = null, timer = null, step = 0, noiseBuf = null;
    let musicOn = true, sfxOn = true, voiceOn = true, playingMusic = false;
    const syn = window.speechSynthesis || null;

    const LEAD = [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 0, 523.25, 659.25, 783.99, 1046.5, 880.00, 783.99, 659.25, 0];
    const BASS = [261.63, 0, 196.00, 0, 220.00, 0, 196.00, 0, 174.61, 0, 196.00, 0, 130.81, 0, 196.00, 0];

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        musicGain = ctx.createGain();
        sfxGain = ctx.createGain();
        voiceGain = ctx.createGain();
        musicGain.gain.value = musicOn ? 0.08 : 0;
        sfxGain.gain.value = sfxOn ? 0.36 : 0;
        voiceGain.gain.value = voiceOn ? 0.50 : 0;
        musicGain.connect(ctx.destination);
        sfxGain.connect(ctx.destination);
        voiceGain.connect(ctx.destination);

        const len = Math.floor(ctx.sampleRate * 0.6);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }

    function tone(freq, dur, type = 'sine', targetGain = sfxGain, delay = 0, vol = 0.4, endFreq = null) {
      if (!ctx || !targetGain) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(targetGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function playPhoneme(ch) {
      if (!voiceOn || !ensure()) return;
      const p = PHONEMES[String(ch).toUpperCase()];
      if (!p) return;
      const now = ctx.currentTime;

      if (p.kind === 'fric' || p.kind === 'stop') {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filt = ctx.createBiquadFilter();
        if (p.hp) { filt.type = 'highpass'; filt.frequency.setValueAtTime(p.hp, now); }
        else { filt.type = 'bandpass'; filt.frequency.setValueAtTime(p.bp || 2400, now); filt.Q.setValueAtTime(p.q || 2.4, now); }
        const g = ctx.createGain();
        const peak = p.gain || (p.kind === 'stop' ? 0.6 : 0.32);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(peak, now + (p.kind === 'stop' ? 0.006 : 0.035));
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        src.connect(filt); filt.connect(g); g.connect(voiceGain);
        src.start(now); src.stop(now + p.dur + 0.02);
        return;
      }

      if (p.kind === 'vstop') {
        tone(145, 0.06, 'triangle', voiceGain, 0, 0.42, 110);
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass'; filt.frequency.setValueAtTime(p.bp || 1400, now + 0.025); filt.Q.setValueAtTime(2.0, now + 0.025);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.28, now + 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur + 0.02);
        src.connect(filt); filt.connect(g); g.connect(voiceGain);
        src.start(now + 0.025); src.stop(now + p.dur + 0.04);
        return;
      }

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.linearRampToValueAtTime(132, now + p.dur);
      const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.setValueAtTime(p.f1, now); f1.Q.setValueAtTime(6, now);
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.setValueAtTime(p.f2, now); f2.Q.setValueAtTime(7, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.46, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(f1); osc.connect(f2); f1.connect(g); f2.connect(g); g.connect(voiceGain);
      osc.start(now); osc.stop(now + p.dur + 0.03);
    }

    function speakWord(word, force = false) {
      if ((!voiceOn && !force) || !syn) return;
      const btn = $('ppReplayBtn');
      if (btn) { btn.classList.add('speaking'); setTimeout(() => btn.classList.remove('speaking'), 520); }
      try {
        syn.cancel();
        const u = new SpeechSynthesisUtterance(String(word).toLowerCase());
        const list = syn.getVoices() || [];
        const v = list.find(x => /^en[-_](GB|US)/i.test(x.lang)) || list.find(x => /^en/i.test(x.lang));
        if (v) u.voice = v;
        u.lang = v ? v.lang : 'en-US';
        u.rate = 0.92;
        u.pitch = 1.05;
        syn.speak(u);
      } catch (e) {}
    }

    function startMusic() {
      if (!musicOn || playingMusic || document.hidden) return;
      if (!ensure()) return;
      playingMusic = true;
      timer = setInterval(() => {
        if (!musicOn || document.hidden || !ctx || ctx.state !== 'running') return;
        const idx = step % LEAD.length;
        if (LEAD[idx]) tone(LEAD[idx], 0.24, 'triangle', musicGain, 0, 0.32);
        if (BASS[idx]) tone(BASS[idx], 0.26, 'sine', musicGain, 0, 0.34);
        step++;
      }, 280);
    }

    function stopMusic() {
      playingMusic = false;
      if (timer) { clearInterval(timer); timer = null; }
    }

    function sfx(name) {
      if (!sfxOn || !ensure()) return;
      switch (name) {
        case 'click':
          tone(600, 0.06, 'sine', sfxGain, 0, 0.28);
          break;
        case 'pop':
          tone(380, 0.09, 'sine', sfxGain, 0, 0.48, 960);
          break;
        case 'correct':
          tone(523.25, 0.11, 'triangle', sfxGain, 0, 0.36);
          tone(783.99, 0.14, 'triangle', sfxGain, 0.06, 0.36);
          break;
        case 'wordDone':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, 'triangle', sfxGain, i * 0.07, 0.42));
          break;
        case 'wrong':
          tone(250, 0.13, 'triangle', sfxGain, 0, 0.28, 195);
          break;
        case 'rainbow':
          [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.18, 'sine', sfxGain, i * 0.06, 0.4));
          break;
      }
    }

    return {
      unlock: ensure,
      startMusic,
      stopMusic,
      setMusic(on) {
        musicOn = !!on;
        if (musicGain && ctx) musicGain.gain.setTargetAtTime(musicOn ? 0.08 : 0, ctx.currentTime, 0.04);
        if (musicOn) startMusic(); else stopMusic();
      },
      setSfx(on) {
        sfxOn = !!on;
        if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(sfxOn ? 0.36 : 0, ctx.currentTime, 0.03);
      },
      setVoice(on) {
        voiceOn = !!on;
        if (voiceGain && ctx) voiceGain.gain.setTargetAtTime(voiceOn ? 0.50 : 0, ctx.currentTime, 0.03);
        if (!voiceOn && syn) try { syn.cancel(); } catch (e) {}
      },
      sfx,
      playPhoneme,
      speakWord,
      isMusicOn: () => musicOn,
      isSfxOn: () => sfxOn,
      isVoiceOn: () => voiceOn
    };
  })();

  /* ---------- Game State ---------- */
  const state = {
    student: null,
    levelKey: 'medium',
    words: [],
    wordIdx: 0,
    word: 'FISH',
    slotIdx: 0,
    score: 0,
    correctPops: 0,
    wrongPops: 0,
    rainbowUnlocked: false,
    bubbles: [],
    rafId: null,
    lastTime: 0,
    locked: false
  };

  /* ---------- Welcome Modal ---------- */
  function initWelcome() {
    const saved = readJson(SKEY, null);
    if (saved) {
      if (saved.name) $('ppName').value = String(saved.name).slice(0, 30);
      if (saved.classLevel && /^(PreK|K|[1-7])$/.test(String(saved.classLevel))) {
        $('ppGrade').value = String(saved.classLevel);
      }
    }
    if (!$('ppGrade').value) $('ppGrade').value = 'K';

    state.words = LEVELS.medium.words.slice(0, WORDS_PER_LEVEL);
    state.word = 'FISH';
    state.slotIdx = 1;
    renderSlots();
    spawnBubbles();
  }

  $('ppStartForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('ppName').value.replace(/\s+/g, ' ').trim().slice(0, 30);
    const grade = $('ppGrade').value;
    if (!name) { $('ppWErr').textContent = 'Please enter your name to start!'; $('ppName').focus(); return; }
    if (!grade) { $('ppWErr').textContent = 'Please select your grade / class.'; $('ppGrade').focus(); return; }
    $('ppWErr').textContent = '';

    const old = readJson(SKEY, {}) || {};
    writeJson(SKEY, Object.assign(old, { name, classLevel: grade }));
    state.student = { name, classLevel: grade };

    AudioEngine.unlock();
    AudioEngine.sfx('click');
    AudioEngine.startMusic();

    $('ppWelcome').hidden = true;
    $('ppStudentBadge').textContent = name + ' • ' + glabel(grade);

    startLevel(state.levelKey);
  });

  /* ---------- Level & Word Management ---------- */
  function pickWords(lvlKey) {
    const arr = LEVELS[lvlKey].words.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, WORDS_PER_LEVEL);
  }

  function startLevel(lvlKey) {
    stopPhysics();
    state.levelKey = lvlKey;
    state.words = pickWords(lvlKey);
    state.wordIdx = 0;
    state.score = 0;
    state.correctPops = 0;
    state.wrongPops = 0;
    state.rainbowUnlocked = false;
    loadWord(0);
  }

  function loadWord(idx) {
    state.wordIdx = idx;
    state.word = state.words[idx];
    state.slotIdx = 0;
    state.locked = false;
    $('ppFeedback').hidden = true;
    $('ppWordDisplay').textContent = state.word;

    renderSlots();
    updateHud();
    spawnBubbles();
    startPhysics();

    AudioEngine.speakWord(state.word);
  }

  function renderSlots() {
    const box = $('ppWordSlots');
    while (box.firstChild) box.removeChild(box.firstChild);
    for (let i = 0; i < state.word.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'pp-slot' + (i < state.slotIdx ? ' filled' : i === state.slotIdx ? ' active' : '');
      slot.textContent = i < state.slotIdx ? state.word[i] : '';
      box.appendChild(slot);
    }
    const needed = state.word[state.slotIdx];
    $('ppPromptText').textContent = needed
      ? ('Pop the bubble for letter "' + needed + '" to spell ' + state.word + '!')
      : ('Awesome! You spelled ' + state.word + '!');
  }

  function updateHud() {
    const total = state.correctPops + state.wrongPops;
    const acc = total > 0 ? Math.round((state.correctPops / total) * 100) : 100;

    $('ppScore').textContent = String(state.score);
    $('ppWordProg').textContent = (state.wordIdx + 1) + '/' + state.words.length;
    $('ppLevelBadge').textContent = LEVELS[state.levelKey].label;
    $('ppAccuracy').textContent = acc + '%';

    const isRainbow = state.correctPops >= 5 && acc > 95;
    if (isRainbow && !state.rainbowUnlocked) {
      state.rainbowUnlocked = true;
      AudioEngine.sfx('rainbow');
      showFeedback('ok', 'Rainbow Bubbles unlocked for 96%+ accuracy!');
    }
    $('ppField').classList.toggle('rainbow', isRainbow);
    $('ppRainbowBadge').hidden = !isRainbow;
  }

  /* ---------- Floating Bubble Spawner & Physics ---------- */
  function spawnBubbles() {
    const box = $('ppBubbles');
    while (box.firstChild) box.removeChild(box.firstChild);
    state.bubbles = [];

    const field = $('ppField');
    const w = Math.max(280, field.clientWidth);
    const h = Math.max(300, field.clientHeight);
    const compact = w < 560;
    const totalBubbles = compact ? 8 : 10;
    const size = compact ? 62 : 76;

    const neededPool = state.word.slice(state.slotIdx).split('');
    const letters = [state.word[state.slotIdx] || state.word[0]];
    for (const ch of neededPool) {
      if (letters.length < totalBubbles) letters.push(ch);
    }
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    while (letters.length < totalBubbles) {
      const rnd = alpha[Math.floor(Math.random() * alpha.length)];
      if (!letters.includes(rnd) || Math.random() < 0.35) letters.push(rnd);
    }
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }

    const cols = compact ? 4 : 5;
    const rows = Math.ceil(totalBubbles / cols);
    const cellW = (w - 24) / cols;
    const cellH = (h - 56) / rows;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    letters.forEach((ltr, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jx = reduceMotion ? 0 : Math.random() * Math.max(8, cellW - size - 8);
      const jy = reduceMotion ? 0 : Math.random() * Math.max(8, cellH - size - 8);
      const x = Math.max(8, Math.min(w - size - 8, 12 + col * cellW + jx));
      const y = Math.max(8, Math.min(h - size - 48, 12 + row * cellH + jy));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-bubble pp-b--' + (idx % 6);
      btn.style.width = size + 'px';
      btn.style.height = size + 'px';
      btn.textContent = ltr;
      btn.setAttribute('aria-label', 'Letter bubble ' + ltr);

      const bObj = {
        el: btn,
        letter: ltr,
        x,
        y,
        r: size / 2,
        vx: (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 24),
        vy: (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 22),
        popped: false
      };

      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      btn.addEventListener('click', () => handleBubbleTap(bObj));
      box.appendChild(btn);
      state.bubbles.push(bObj);
    });
  }

  function startPhysics() {
    stopPhysics();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    state.lastTime = performance.now();

    function tick(now) {
      const dt = Math.min(0.04, (now - state.lastTime) / 1000);
      state.lastTime = now;

      const field = $('ppField');
      const w = field.clientWidth;
      const h = field.clientHeight - 42;
      const active = state.bubbles.filter(b => !b.popped);

      for (const b of active) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const d = b.r * 2;
        if (b.x < 6) { b.x = 6; b.vx = Math.abs(b.vx); }
        else if (b.x + d > w - 6) { b.x = Math.max(6, w - d - 6); b.vx = -Math.abs(b.vx); }
        if (b.y < 6) { b.y = 6; b.vy = Math.abs(b.vy); }
        else if (b.y + d > h - 6) { b.y = Math.max(6, h - d - 6); b.vy = -Math.abs(b.vy); }
      }

      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const a = active[i], b = active[j];
          const dx = (b.x + b.r) - (a.x + a.r);
          const dy = (b.y + b.r) - (a.y + a.r);
          const minDist = a.r + b.r + 6;
          const dist = Math.hypot(dx, dy) || 0.1;
          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist, ny = dy / dist;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
            const dvx = a.vx - b.vx, dvy = a.vy - b.vy;
            const dot = dvx * nx + dvy * ny;
            if (dot > 0) {
              a.vx -= dot * nx; a.vy -= dot * ny;
              b.vx += dot * nx; b.vy += dot * ny;
            }
          }
        }
      }

      for (const b of active) {
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
      }
      state.rafId = requestAnimationFrame(tick);
    }

    state.rafId = requestAnimationFrame(tick);
  }

  function stopPhysics() {
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
  }

  /* ---------- Bubble Pop Logic ---------- */
  function spawnBurst(cx, cy) {
    const burst = document.createElement('span');
    burst.className = 'pp-pop-burst';
    burst.style.left = cx + 'px';
    burst.style.top = cy + 'px';
    $('ppBubbles').appendChild(burst);
    setTimeout(() => burst.remove(), 360);
  }

  function handleBubbleTap(b) {
    if (state.locked || b.popped || !$('ppWelcome').hidden) return;
    AudioEngine.unlock();

    const needed = state.word[state.slotIdx];
    if (b.letter === needed) {
      b.popped = true;
      state.correctPops++;
      state.score += 10;
      state.slotIdx++;

      AudioEngine.sfx('pop');
      AudioEngine.playPhoneme(b.letter);

      b.el.style.setProperty('--tx', b.x.toFixed(1) + 'px');
      b.el.style.setProperty('--ty', b.y.toFixed(1) + 'px');
      b.el.classList.add('popping');
      spawnBurst(b.x + b.r, b.y + b.r);
      setTimeout(() => b.el.remove(), 250);

      renderSlots();
      updateHud();

      if (state.slotIdx >= state.word.length) {
        state.locked = true;
        state.score += 20;
        updateHud();
        AudioEngine.sfx('wordDone');
        showFeedback('ok', 'Great job! You spelled ' + state.word + '! (+20 bonus)');
        setTimeout(() => AudioEngine.speakWord(state.word), 250);

        setTimeout(() => {
          if (state.wordIdx + 1 < state.words.length) loadWord(state.wordIdx + 1);
          else finishLevel();
        }, 1450);
      } else {
        showFeedback('ok', 'Nice pop! Next letter: ' + state.word[state.slotIdx]);
      }
      return;
    }

    state.wrongPops++;
    AudioEngine.sfx('wrong');
    b.el.classList.remove('wiggle');
    void b.el.offsetWidth;
    b.el.classList.add('wiggle');
    updateHud();
    showFeedback('err', 'Not "' + b.letter + '" — look for "' + needed + '"!');
  }

  function showFeedback(kind, text) {
    const fb = $('ppFeedback');
    fb.className = 'pp-feedback ' + kind;
    fb.textContent = text;
    fb.hidden = false;
  }

  /* ---------- Completion & Progress ---------- */
  async function saveProgress(completedAll) {
    const total = state.correctPops + state.wrongPops;
    const acc = total > 0 ? Math.round((state.correctPops / total) * 100) : 100;
    const best = readJson(BEST_KEY, { bestScore: 0, bestAcc: 0 });
    writeJson(BEST_KEY, { bestScore: Math.max(best.bestScore || 0, state.score), bestAcc: Math.max(best.bestAcc || 0, acc) });

    if (state.student && location.protocol !== 'file:') {
      const g = parseInt(state.student.classLevel, 10);
      const safeGrade = isNaN(g) ? 1 : Math.min(6, Math.max(1, g));
      try {
        await fetch('/api/game-result', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            student_name: state.student.name,
            grade: safeGrade,
            game: 'Phonics Pop',
            score: state.score,
            completed: !!completedAll,
            items_count: state.correctPops
          })
        });
      } catch (e) {}
    }
  }

  function finishLevel() {
    stopPhysics();
    AudioEngine.sfx('wordDone');
    const total = state.correctPops + state.wrongPops;
    const acc = total > 0 ? Math.round((state.correctPops / total) * 100) : 100;
    const nextLvl = LEVELS[state.levelKey]?.next || null;
    saveProgress(!nextLvl);

    $('ppDoneTitle').textContent = state.rainbowUnlocked ? 'Rainbow Word Master!' : 'Level Complete!';
    $('ppDoneText').textContent = acc >= 95
      ? 'Superb spelling, ' + state.student.name + '! You unlocked Rainbow Bubbles with ' + acc + '% accuracy!'
      : 'Well done, ' + state.student.name + '! You completed ' + LEVELS[state.levelKey].label + ' with ' + acc + '% accuracy!';
    AudioEngine.speakWord($('ppDoneText').textContent);

    const stats = $('ppDoneStats');
    while (stats.firstChild) stats.removeChild(stats.firstChild);
    [
      [state.score, 'Score'],
      [acc + '%', 'Accuracy'],
      [state.correctPops, 'Bubbles Popped']
    ].forEach(([val, lbl]) => {
      const box = document.createElement('div');
      box.className = 'pp-mstat';
      const b = document.createElement('b');
      b.textContent = String(val);
      const s = document.createElement('small');
      s.textContent = lbl;
      box.append(b, s);
      stats.appendChild(box);
    });

    $('ppNextRoundBtn').hidden = !nextLvl;
    $('ppDoneModal').hidden = false;
  }

  $('ppNextRoundBtn').addEventListener('click', () => {
    AudioEngine.sfx('click');
    const nextLvl = LEVELS[state.levelKey]?.next;
    $('ppDoneModal').hidden = true;
    if (nextLvl) startLevel(nextLvl);
  });

  $('ppReplayRoundBtn').addEventListener('click', () => {
    AudioEngine.sfx('click');
    $('ppDoneModal').hidden = true;
    startLevel(state.levelKey);
  });

  /* ---------- Level Select Modal & Audio Controls ---------- */
  $('ppSelectBtn').addEventListener('click', () => {
    AudioEngine.sfx('click');
    document.querySelectorAll('#ppLevelTabs .pp-ltab').forEach(b => b.classList.toggle('on', b.dataset.lvl === state.levelKey));
    stopPhysics();
    $('ppSelectModal').hidden = false;
  });

  $('ppLevelTabs').addEventListener('click', e => {
    const tab = e.target.closest('[data-lvl]');
    if (!tab) return;
    AudioEngine.sfx('click');
    $('ppSelectModal').hidden = true;
    startLevel(tab.dataset.lvl);
  });

  $('ppSelectClose').addEventListener('click', () => {
    AudioEngine.sfx('click');
    $('ppSelectModal').hidden = true;
    startPhysics();
  });

  $('ppReplayBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    AudioEngine.speakWord(state.word, true);
    setTimeout(() => AudioEngine.playPhoneme(state.word[state.slotIdx]), 480);
  });

  $('ppMusicBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isMusicOn();
    AudioEngine.setMusic(next);
    $('ppMusicBtn').classList.toggle('on', next);
    $('ppMusicBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
  });

  $('ppSfxBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isSfxOn();
    AudioEngine.setSfx(next);
    $('ppSfxBtn').classList.toggle('on', next);
    $('ppSfxBtn').setAttribute('aria-pressed', String(next));
    if (next) AudioEngine.sfx('click');
  });

  $('ppVoiceBtn').addEventListener('click', () => {
    const next = !AudioEngine.isVoiceOn();
    AudioEngine.setVoice(next);
    $('ppVoiceBtn').classList.toggle('on', next);
    $('ppVoiceBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
    if (next) AudioEngine.speakWord(state.word, true);
  });

  $('ppRestartBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('ppDoneModal').hidden = true; startLevel(state.levelKey); });
  $('ppHelpBtn').addEventListener('click', () => { AudioEngine.sfx('click'); stopPhysics(); $('ppHelpModal').hidden = false; });
  $('ppHelpClose').addEventListener('click', () => { AudioEngine.sfx('click'); $('ppHelpModal').hidden = true; startPhysics(); });

  /* ---------- Keyboard Support ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      $('ppHelpModal').hidden = true;
      if (!$('ppSelectModal').hidden) { $('ppSelectModal').hidden = true; startPhysics(); }
      return;
    }
    if (!$('ppWelcome').hidden || !$('ppDoneModal').hidden || !$('ppHelpModal').hidden || !$('ppSelectModal').hidden) return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/i.test(e.target.tagName)) return;

    if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      AudioEngine.speakWord(state.word, true);
      return;
    }
    if (/^[a-zA-Z]$/.test(e.key)) {
      const ltr = e.key.toUpperCase();
      const match = state.bubbles.find(b => !b.popped && b.letter === ltr);
      if (match) handleBubbleTap(match);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { AudioEngine.stopMusic(); stopPhysics(); }
    else if ($('ppWelcome').hidden) { if (AudioEngine.isMusicOn()) AudioEngine.startMusic(); startPhysics(); }
  });
  window.addEventListener('pagehide', () => { AudioEngine.stopMusic(); stopPhysics(); });

  initWelcome();
})();