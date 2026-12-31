/* NovaPlay 3-Digit Place Value Machine V3.2 — Snowman Modal + Train Audio + Smoke Puffs + Owl + 5 Levels */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const LS = localStorage;
  const SKEY = 'novaplay-student';
  const BEST_KEY = 'novaplay-pvm-best';
  const MAX_PER_SLOT = 12;

  const GL = { PreK: 'Pre-K', K: 'Kindergarten' };
  const glabel = g => GL[g] || 'Grade ' + g;

  function readJson(key, fallback) {
    try { const v = JSON.parse(LS.getItem(key) || 'null'); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { LS.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- Progressive 5-Level Curriculum ---------- */
  const LEVELS = [
    { num: 1, name: 'Level 1: Meet the Machine', pool: [125, 234, 352, 416, 523, 241, 315, 624] },
    { num: 2, name: 'Level 2: Build the Number', pool: [438, 617, 549, 728, 364, 815, 293, 941] },
    { num: 3, name: 'Level 3: Zero Power', pool: [204, 350, 406, 590, 701, 507, 805, 120] },
    { num: 4, name: 'Level 4: Repair Expert', pool: [109, 645, 880, 999, 308, 740, 512, 902] },
    { num: 5, name: 'Level 5: Place Value Master', pool: [406, 460, 215, 251, 507, 905, 701, 969] }
  ];

  function pickChallenges(levelCfg, count = 5) {
    const arr = levelCfg.pool.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, count);
  }

  /* ---------- Rich Web Audio Engine (Multi-bar Music + Train Chip Drop + Train Start-Up) ---------- */
  const AudioEngine = (() => {
    let ctx = null, musicGain = null, sfxGain = null, timer = null, step = 0, noiseBuf = null;
    let musicOn = true, sfxOn = true, playingMusic = false;

    const LEAD = [523.25, 659.25, 783.99, 659.25, 698.46, 880.00, 783.99, 0, 659.25, 783.99, 1046.50, 783.99, 698.46, 587.33, 523.25, 0];
    const BASS = [130.81, 0, 196.00, 0, 174.61, 0, 196.00, 0, 164.81, 0, 196.00, 0, 146.83, 196.00, 130.81, 0];

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        musicGain = ctx.createGain();
        sfxGain = ctx.createGain();
        musicGain.gain.value = musicOn ? 0.10 : 0;
        sfxGain.gain.value = sfxOn ? 0.38 : 0;
        musicGain.connect(ctx.destination);
        sfxGain.connect(ctx.destination);

        const len = Math.floor(ctx.sampleRate * 0.5);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }

    function tone(freq, dur, type = 'sine', targetGain = sfxGain, delay = 0, vol = 0.45, endFreq = null) {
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

    function noiseBurst(delay, dur, centerFreq, q, vol, targetGain = sfxGain) {
      if (!ctx || !noiseBuf || !targetGain) return;
      const now = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(centerFreq, now);
      filt.Q.setValueAtTime(q, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(targetGain);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    function trainChipLoadSound(place) {
      tone(140, 0.09, 'triangle', sfxGain, 0, 0.42, 65);
      noiseBurst(0.01, 0.09, 1050, 1.8, 0.22);
      const bell = place === 'h' ? 1046.50 : place === 't' ? 1318.51 : 1567.98;
      tone(bell, 0.16, 'sine', sfxGain, 0.03, 0.26);
    }

    function trainStartSound() {
      noiseBurst(0, 0.28, 1350, 1.3, 0.42);
      [0.06, 0.34, 0.59, 0.81, 1.00, 1.17, 1.32, 1.46].forEach((t, i) => {
        tone(98 + i * 3, 0.13, 'triangle', sfxGain, t, 0.48, 46);
        noiseBurst(t, 0.16, 680 + i * 75, 1.9, 0.38);
      });

      if (ctx) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1700;
        filter.connect(sfxGain);

        [587.33, 739.99, 880.00].forEach(f => {
          tone(f, 0.24, 'sawtooth', filter, 0.20, 0.16);
          tone(f, 0.24, 'triangle', filter, 0.20, 0.24);
          tone(f, 0.58, 'sawtooth', filter, 0.54, 0.18);
          tone(f, 0.58, 'triangle', filter, 0.54, 0.26);
        });
      }

      tone(1318.51, 0.22, 'sine', sfxGain, 1.18, 0.32);
      tone(1567.98, 0.24, 'sine', sfxGain, 1.34, 0.34);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'sine', sfxGain, 1.48 + i * 0.08, 0.36));
    }

    function startMusic() {
      if (!musicOn || playingMusic || document.hidden) return;
      if (!ensure()) return;
      playingMusic = true;
      timer = setInterval(() => {
        if (!musicOn || document.hidden || !ctx || ctx.state !== 'running') return;
        const idx = step % LEAD.length;
        if (LEAD[idx]) tone(LEAD[idx], 0.22, 'triangle', musicGain, 0, 0.35);
        if (BASS[idx]) tone(BASS[idx], 0.25, 'sine', musicGain, 0, 0.42);
        if (idx % 2 === 1) noiseBurst(0, 0.04, 4200, 3.0, 0.08, musicGain);
        step++;
      }, 240);
    }

    function stopMusic() {
      playingMusic = false;
      if (timer) { clearInterval(timer); timer = null; }
    }

    function setMusic(on) {
      musicOn = !!on;
      if (musicGain && ctx) musicGain.gain.setTargetAtTime(musicOn ? 0.10 : 0, ctx.currentTime, 0.04);
      if (musicOn) startMusic(); else stopMusic();
    }

    function setSfx(on) {
      sfxOn = !!on;
      if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(sfxOn ? 0.38 : 0, ctx.currentTime, 0.03);
    }

    function sfx(name, extra) {
      if (!sfxOn || !ensure()) return;
      switch (name) {
        case 'click':
          tone(640, 0.06, 'sine', sfxGain, 0, 0.28);
          break;
        case 'pickup':
          tone(430, 0.07, 'triangle', sfxGain, 0, 0.3, 620);
          break;
        case 'load':
          trainChipLoadSound(extra);
          break;
        case 'remove':
          tone(440, 0.09, 'sine', sfxGain, 0, 0.3, 270);
          break;
        case 'wrong':
          tone(280, 0.13, 'triangle', sfxGain, 0, 0.28, 220);
          tone(220, 0.16, 'triangle', sfxGain, 0.11, 0.26, 185);
          break;
        case 'repair':
          trainStartSound();
          break;
        case 'levelDone':
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.22, 'triangle', sfxGain, i * 0.09, 0.42));
          break;
        case 'gameDone':
          trainStartSound();
          [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => tone(f, 0.26, 'triangle', sfxGain, 1.3 + i * 0.1, 0.45));
          break;
      }
    }

    return { unlock: ensure, startMusic, stopMusic, setMusic, setSfx, sfx, isMusicOn: () => musicOn, isSfxOn: () => sfxOn };
  })();

  /* ---------- Speech Synthesis Voice Engine ---------- */
  const VoiceEngine = (() => {
    let voiceOn = true;
    let lastSpoken = '';
    let speakTimer = null;
    const syn = window.speechSynthesis || null;

    function pickEnglishVoice() {
      if (!syn) return null;
      const list = syn.getVoices() || [];
      return list.find(v => /^en[-_](US|GB)/i.test(v.lang)) || list.find(v => /^en/i.test(v.lang)) || null;
    }

    function updateStatusNote() {
      const note = $('pvmVoiceNote');
      if (!note) return;
      if (!syn) {
        note.textContent = 'Voice unavailable in this browser; written instructions shown above.';
        return;
      }
      const hasEn = !!pickEnglishVoice() || (syn.getVoices() || []).length === 0;
      note.textContent = voiceOn
        ? (hasEn ? '' : 'No English voice found on this device.')
        : 'Voice is muted.';
    }

    function speak(text, force = false, delayMs = 0) {
      lastSpoken = text;
      clearTimeout(speakTimer);
      if ((!voiceOn && !force) || !syn) return;
      speakTimer = setTimeout(() => {
        try {
          syn.cancel();
          const u = new SpeechSynthesisUtterance(String(text));
          const v = pickEnglishVoice();
          if (v) u.voice = v;
          u.lang = v ? v.lang : 'en-US';
          u.rate = 0.97;
          u.pitch = 1.06;
          syn.speak(u);
        } catch (e) {}
      }, delayMs);
    }

    function stop() {
      clearTimeout(speakTimer);
      if (syn) try { syn.cancel(); } catch (e) {}
    }

    function setOn(on) {
      voiceOn = !!on;
      if (!voiceOn) stop();
      updateStatusNote();
    }

    if (syn && 'onvoiceschanged' in syn) syn.onvoiceschanged = updateStatusNote;

    return { speak, stop, replay: () => { if (lastSpoken) speak(lastSpoken, true, 0); }, setOn, isOn: () => voiceOn, updateStatusNote };
  })();

  /* ---------- Train Steam Smoke Emitter ---------- */
  let smokeInterval = null;
  function getSmokeLayer() {
    let layer = $('pvmSmokeLayer');
    if (!layer) {
      const svg = document.querySelector('.pvm-svg-machine');
      if (!svg) return null;
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('id', 'pvmSmokeLayer');
      svg.appendChild(layer);
    }
    return layer;
  }
  function spawnSmokePuff(cx, cy) {
    const layer = getSmokeLayer();
    if (!layer) return;
    const puff = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const r = 10 + Math.random() * 10;
    const dx1 = (Math.random() * 24 - 12).toFixed(1) + 'px';
    const dx2 = (Math.random() * 44 - 22).toFixed(1) + 'px';
    const shades = ['#f8fafc', '#e2e8f0', '#cbd5e1'];
    puff.setAttribute('cx', String(cx + (Math.random() * 12 - 6)));
    puff.setAttribute('cy', String(cy));
    puff.setAttribute('r', String(r));
    puff.setAttribute('fill', shades[Math.floor(Math.random() * shades.length)]);
    puff.setAttribute('class', 'pvm-smoke-puff');
    puff.style.setProperty('--sx', dx1);
    puff.style.setProperty('--sx2', dx2);
    layer.appendChild(puff);
    setTimeout(() => puff.remove(), 1350);
  }
  function startSmoke() {
    stopSmoke();
    const emit = () => {
      spawnSmokePuff(272, 152);
      spawnSmokePuff(648, 152);
    };
    emit();
    smokeInterval = setInterval(emit, 220);
  }
  function stopSmoke() {
    if (smokeInterval) { clearInterval(smokeInterval); smokeInterval = null; }
    const layer = $('pvmSmokeLayer');
    if (layer) while (layer.firstChild) layer.removeChild(layer.firstChild);
  }

  /* ---------- Game State ---------- */
  const state = {
    student: null,
    levelIdx: 0,
    challenges: [],
    stepIdx: 0,
    target: 507,
    loaded: { h: 0, t: 0, o: 0 },
    score: 0,
    repairs: 0,
    wrongAttempts: 0,
    hadWrongOnCurrent: false,
    firstTryRepairs: 0,
    locked: false,
    autoTimer: null
  };

  /* ---------- Welcome Modal ---------- */
  function initWelcome() {
    const saved = readJson(SKEY, null);
    if (saved) {
      if (saved.name) $('pvmName').value = String(saved.name).slice(0, 30);
      if (saved.classLevel && /^(PreK|K|[1-7])$/.test(String(saved.classLevel))) {
        $('pvmGrade').value = String(saved.classLevel);
      }
    }
    if (!$('pvmGrade').value) $('pvmGrade').value = '2';
  }

  $('pvmStartForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('pvmName').value.replace(/\s+/g, ' ').trim().slice(0, 30);
    const grade = $('pvmGrade').value;
    if (!name) { $('pvmWErr').textContent = 'Please enter your name to start!'; $('pvmName').focus(); return; }
    if (!grade) { $('pvmWErr').textContent = 'Please select your grade / class.'; $('pvmGrade').focus(); return; }
    $('pvmWErr').textContent = '';
    const old = readJson(SKEY, {}) || {};
    writeJson(SKEY, Object.assign(old, { name, classLevel: grade }));
    state.student = { name, classLevel: grade };

    AudioEngine.unlock();
    AudioEngine.sfx('click');
    AudioEngine.startMusic();
    VoiceEngine.updateStatusNote();

    $('pvmWelcome').hidden = true;
    $('pvmStudentBadge').textContent = name + ' • ' + glabel(grade);

    startNewGame();
  });

  /* ---------- Game Progression ---------- */
  function startNewGame() {
    clearTimeout(state.autoTimer);
    stopSmoke();
    state.levelIdx = 0;
    state.score = 0;
    state.repairs = 0;
    state.wrongAttempts = 0;
    state.firstTryRepairs = 0;
    loadLevel(0);
  }

  function loadLevel(idx) {
    clearTimeout(state.autoTimer);
    stopSmoke();
    state.levelIdx = idx;
    const cfg = LEVELS[idx];
    state.challenges = pickChallenges(cfg, 5);
    state.stepIdx = 0;
    $('pvmLevelBadge').textContent = 'Level ' + cfg.num + '/' + LEVELS.length;
    loadChallenge(0, true);
  }

  function loadChallenge(sIdx, announceLevel = false) {
    clearTimeout(state.autoTimer);
    stopSmoke();
    state.stepIdx = sIdx;
    state.target = state.challenges[sIdx];
    state.loaded = { h: 0, t: 0, o: 0 };
    state.hadWrongOnCurrent = false;
    state.locked = false;

    $('pvmTarget').textContent = String(state.target);
    $('pvmStepBadge').textContent = (sIdx + 1) + '/' + state.challenges.length;
    $('pvmMachine').classList.remove('repaired', 'shake');
    $('pvmLeverGroup').classList.remove('pulled');
    $('pvmFeedback').hidden = true;
    setOwlState('');

    renderCounters();

    const msg = announceLevel
      ? LEVELS[state.levelIdx].name + '! Make ' + state.target + ' by loading 100, 10, and 1 chips!'
      : 'Make ' + state.target + '!';
    setPrompt(msg, true, 120);
  }

  function setPrompt(text, speakIt = false, delayMs = 0) {
    $('pvmPromptText').textContent = text;
    if (speakIt) VoiceEngine.speak(text, false, delayMs);
  }

  function setOwlState(cls) {
    const owl = $('pvmOwl');
    owl.classList.remove('oops');
    if (cls) { void owl.getBoundingClientRect(); owl.classList.add(cls); }
  }

  /* ---------- Render Digital Windows + Crank Handle & Gear Motion ---------- */
  function renderCounters(flashPlace = null) {
    $('pvmCountH').textContent = String(state.loaded.h);
    $('pvmCountT').textContent = String(state.loaded.t);
    $('pvmCountO').textContent = String(state.loaded.o);

    if (flashPlace) {
      const col = document.querySelector('.pvm-win-col[data-place="' + flashPlace + '"]');
      if (col) {
        col.classList.remove('flash');
        void col.getBoundingClientRect();
        col.classList.add('flash');
        setTimeout(() => col.classList.remove('flash'), 340);
      }
    }
    $('pvmScore').textContent = String(state.score);
  }

  function animateMachineCrank() {
    const anim = $('pvmDropAnim');
    const chip = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    chip.setAttribute('x', '444');
    chip.setAttribute('y', '104');
    chip.setAttribute('width', '32');
    chip.setAttribute('height', '32');
    chip.setAttribute('rx', '5');
    chip.setAttribute('fill', '#39ff14');
    chip.setAttribute('stroke', '#ffffff');
    chip.setAttribute('stroke-width', '2.5');
    chip.setAttribute('class', 'pvm-drop-flash');
    anim.appendChild(chip);
    setTimeout(() => chip.remove(), 380);

    ['pvmCrankGroup', 'pvmGearLeft', 'pvmGearRight', 'pvmGearRightSmall'].forEach(id => {
      const el = $(id);
      if (!el) return;
      el.classList.remove('crank');
      void el.getBoundingClientRect();
      el.classList.add('crank');
    });
  }

  function addChip(place) {
    if (state.locked || !$('pvmWelcome').hidden) return;
    clearTimeout(state.autoTimer);
    if (state.loaded[place] >= MAX_PER_SLOT) {
      showFeedback('hint', 'Maximum ' + MAX_PER_SLOT + ' per window. Tap - or reset!');
      return;
    }
    state.loaded[place]++;
    AudioEngine.sfx('load', place);
    animateMachineCrank();
    renderCounters(place);
    checkLiveProgress();
  }

  function removeChip(place) {
    if (state.locked || state.loaded[place] <= 0 || !$('pvmWelcome').hidden) return;
    clearTimeout(state.autoTimer);
    state.loaded[place]--;
    AudioEngine.sfx('remove');
    $('pvmFeedback').hidden = true;
    renderCounters(place);
    checkLiveProgress();
  }

  function clearAll() {
    if (state.locked || !$('pvmWelcome').hidden) return;
    clearTimeout(state.autoTimer);
    state.loaded = { h: 0, t: 0, o: 0 };
    AudioEngine.sfx('click');
    $('pvmFeedback').hidden = true;
    renderCounters();
  }

  /* ---------- Live Reference Behaviour + Zero/Overshoot Feedback ---------- */
  function checkLiveProgress() {
    const N = state.target;
    const needH = Math.floor(N / 100), needT = Math.floor(N / 10) % 10, needO = N % 10;
    const { h, t, o } = state.loaded;

    if (h === needH && t === needT && o === needO) {
      state.autoTimer = setTimeout(() => validateMachine(), 340);
      return;
    }

    if (h > needH || t > needT || o > needO) {
      state.hadWrongOnCurrent = true;
      state.wrongAttempts++;
      AudioEngine.sfx('wrong');
      setOwlState('oops');
      const hint = buildEducationalHint(N, needH, needT, needO, h, t, o);
      showFeedback('err', hint);
      setPrompt(hint, true, 220);
    }
  }

  /* ---------- Deterministic Validation + Train Start & Smoke ---------- */
  function validateMachine() {
    if (state.locked || !$('pvmWelcome').hidden) return;
    clearTimeout(state.autoTimer);
    const N = state.target;
    const needH = Math.floor(N / 100), needT = Math.floor(N / 10) % 10, needO = N % 10;
    const gotH = state.loaded.h, gotT = state.loaded.t, gotO = state.loaded.o;

    $('pvmLeverGroup').classList.add('pulled');
    setTimeout(() => { if (!state.locked) $('pvmLeverGroup').classList.remove('pulled'); }, 450);

    if (gotH === needH && gotT === needT && gotO === needO) {
      state.locked = true;
      const pts = state.hadWrongOnCurrent ? 60 : 100;
      state.score += pts;
      state.repairs++;
      if (!state.hadWrongOnCurrent) state.firstTryRepairs++;

      $('pvmScore').textContent = String(state.score);
      $('pvmMachine').classList.add('repaired');
      startSmoke();
      AudioEngine.sfx('repair');

      const explain = N + ' = ' + needH + ' hundred' + (needH === 1 ? '' : 's') + ', ' + needT + ' ten' + (needT === 1 ? '' : 's') + ', and ' + needO + ' one' + (needO === 1 ? '' : 's') + '. (+' + pts + ' points)';
      showFeedback('ok', 'Choo-choo! Train machine started! ' + explain);
      setPrompt('Great job! You made ' + N + '!', true, 1450);

      setTimeout(() => {
        stopSmoke();
        if (state.stepIdx + 1 < state.challenges.length) loadChallenge(state.stepIdx + 1);
        else finishLevel();
      }, 2800);
      return;
    }

    state.hadWrongOnCurrent = true;
    state.wrongAttempts++;
    AudioEngine.sfx('wrong');
    setOwlState('oops');
    const machine = $('pvmMachine');
    machine.classList.remove('shake');
    void machine.offsetWidth;
    machine.classList.add('shake');

    const hintMsg = buildEducationalHint(N, needH, needT, needO, gotH, gotT, gotO);
    showFeedback('err', hintMsg);
    setPrompt(hintMsg, true, 220);
  }

  function buildEducationalHint(N, needH, needT, needO, gotH, gotT, gotO) {
    if (gotH !== needH) {
      return 'Look at ' + N + ': we need ' + needH + ' hundred' + (needH === 1 ? '' : 's') + ' (you have ' + gotH + ').';
    }
    if (gotT !== needT) {
      if (needT === 0) return 'Look at the middle digit of ' + N + ': it is 0, so keep tens at 0!';
      return 'Hundreds match! For ' + N + ', we need ' + needT + ' ten' + (needT === 1 ? '' : 's') + ' (you have ' + gotT + ').';
    }
    if (needO === 0) return 'Look at the last digit of ' + N + ': it is 0, so keep ones at 0!';
    return 'Almost! For ' + N + ', we need ' + needO + ' one' + (needO === 1 ? '' : 's') + ' (you have ' + gotO + ').';
  }

  function giveHint() {
    if (state.locked) return;
    AudioEngine.sfx('click');
    const N = state.target;
    const needH = Math.floor(N / 100), needT = Math.floor(N / 10) % 10, needO = N % 10;
    let msg;
    if (state.loaded.h !== needH) msg = 'Hint: The first digit of ' + N + ' tells you how many 100 chips to load.';
    else if (state.loaded.t !== needT) msg = needT === 0 ? 'Hint: The middle digit of ' + N + ' is 0 — leave tens at 0!' : 'Hint: The middle digit of ' + N + ' tells you how many 10 chips to load.';
    else if (state.loaded.o !== needO) msg = needO === 0 ? 'Hint: The last digit of ' + N + ' is 0 — leave ones at 0!' : 'Hint: The last digit of ' + N + ' tells you how many 1 chips to load.';
    else msg = 'Your chips match! Pull the top-left lever!';
    showFeedback('hint', msg);
    setPrompt(msg, true, 120);
  }

  function showFeedback(kind, text) {
    const fb = $('pvmFeedback');
    fb.className = 'pvm-feedback ' + kind;
    fb.textContent = text;
    fb.hidden = false;
  }

  /* ---------- Completion & Progress ---------- */
  async function saveGameProgress(completedAll) {
    const best = readJson(BEST_KEY, { bestScore: 0, levelsCleared: 0 });
    writeJson(BEST_KEY, {
      bestScore: Math.max(best.bestScore || 0, state.score),
      levelsCleared: Math.max(best.levelsCleared || 0, state.levelIdx + 1)
    });

    if (state.student && location.protocol !== 'file:') {
      const g = parseInt(state.student.classLevel, 10);
      const safeGrade = isNaN(g) ? 2 : Math.min(6, Math.max(1, g));
      try {
        await fetch('/api/game-result', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            student_name: state.student.name,
            grade: safeGrade,
            game: '3-Digit Place Value Machine',
            score: state.score,
            completed: !!completedAll,
            items_count: state.repairs
          })
        });
      } catch (e) {}
    }
  }

  function finishLevel() {
    const isLast = state.levelIdx + 1 >= LEVELS.length;
    const cfg = LEVELS[state.levelIdx];
    AudioEngine.sfx(isLast ? 'gameDone' : 'levelDone');
    saveGameProgress(isLast);

    $('pvmMTitle').textContent = isLast ? 'Place Value Master!' : cfg.name + ' Complete!';
    const spoken = isLast
      ? 'Amazing work, ' + state.student.name + '! You fixed all five levels of the Place Value Machine!'
      : 'Awesome job! You finished ' + cfg.name + '. Ready for the next level?';
    $('pvmMText').textContent = spoken;
    VoiceEngine.speak(spoken, false, 350);

    const stats = $('pvmMStats');
    while (stats.firstChild) stats.removeChild(stats.firstChild);
    [
      [state.score, 'Total Score'],
      [state.repairs, 'Machines Fixed'],
      [state.firstTryRepairs, 'First-Try Fixes']
    ].forEach(([val, lbl]) => {
      const box = document.createElement('div');
      box.className = 'pvm-mstat';
      const b = document.createElement('b');
      b.textContent = String(val);
      const s = document.createElement('small');
      s.textContent = lbl;
      box.append(b, s);
      stats.appendChild(box);
    });

    $('pvmNextBtn').hidden = isLast;
    $('pvmModal').hidden = false;
  }

  $('pvmNextBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('pvmModal').hidden = true; loadLevel(state.levelIdx + 1); });
  $('pvmReplayBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('pvmModal').hidden = true; loadLevel(state.levelIdx); });

  /* ---------- Controls ---------- */
  document.querySelectorAll('.pvm-svg-minus').forEach(btn => {
    btn.addEventListener('click', () => removeChip(btn.dataset.p));
    btn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); removeChip(btn.dataset.p); }
    });
  });

  $('pvmClearBtn').addEventListener('click', clearAll);
  $('pvmHintBtn').addEventListener('click', giveHint);
  $('pvmLeverGroup').addEventListener('click', validateMachine);
  $('pvmLeverGroup').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); validateMachine(); }
  });

  $('pvmRestartBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('pvmModal').hidden = true; startNewGame(); });
  $('pvmHelpBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('pvmHelpModal').hidden = false; });
  $('pvmHelpClose').addEventListener('click', () => { AudioEngine.sfx('click'); $('pvmHelpModal').hidden = true; });

  /* ---------- Independent Audio & Voice Controls ---------- */
  $('pvmMusicBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isMusicOn();
    AudioEngine.setMusic(next);
    $('pvmMusicBtn').classList.toggle('on', next);
    $('pvmMusicBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
  });

  $('pvmSfxBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isSfxOn();
    AudioEngine.setSfx(next);
    $('pvmSfxBtn').classList.toggle('on', next);
    $('pvmSfxBtn').setAttribute('aria-pressed', String(next));
    if (next) AudioEngine.sfx('click');
  });

  $('pvmVoiceBtn').addEventListener('click', () => {
    const next = !VoiceEngine.isOn();
    VoiceEngine.setOn(next);
    $('pvmVoiceBtn').classList.toggle('on', next);
    $('pvmVoiceBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
    if (next) VoiceEngine.replay();
  });

  $('pvmReplayVoiceBtn').addEventListener('click', () => { AudioEngine.sfx('click'); VoiceEngine.replay(); });

  /* ---------- Drag & Drop into Machine Hopper + Touch Pointer Drag + Tap ---------- */
  let lastPointerTap = 0;

  document.querySelectorAll('.pvm-pcb-btn').forEach(src => {
    const place = src.dataset.chip;

    src.addEventListener('dragstart', e => {
      AudioEngine.sfx('pickup');
      if (e.dataTransfer) {
        e.dataTransfer.setData('text/plain', place);
        e.dataTransfer.effectAllowed = 'copy';
      }
    });

    src.addEventListener('click', () => {
      if (Date.now() - lastPointerTap < 400) return;
      addChip(place);
    });

    src.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || state.locked || !$('pvmWelcome').hidden) return;
      e.preventDefault();
      AudioEngine.unlock();
      AudioEngine.sfx('pickup');

      const startX = e.clientX, startY = e.clientY;
      let dragging = false, ghost = null;
      const hopper = $('pvmHopper');

      function move(ev) {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) > 8) {
          dragging = true;
          ghost = document.createElement('div');
          ghost.className = 'pvm-drag-ghost';
          const vis = src.querySelector('.pvm-pcb-svg').cloneNode(true);
          ghost.appendChild(vis);
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          hopper.classList.toggle('drag-over', !!(el && el.closest('#pvmMachine')));
        }
      }

      function up(ev) {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        hopper.classList.remove('drag-over');
        if (ghost) { ghost.remove(); ghost = null; }
        lastPointerTap = Date.now();

        if (!dragging) { addChip(place); return; }
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        if (el && el.closest('#pvmMachine')) addChip(place);
      }

      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  });

  const machineEl = $('pvmMachine');
  const hopperEl = $('pvmHopper');
  machineEl.addEventListener('dragover', e => { e.preventDefault(); hopperEl.classList.add('drag-over'); });
  machineEl.addEventListener('dragleave', e => { if (!machineEl.contains(e.relatedTarget)) hopperEl.classList.remove('drag-over'); });
  machineEl.addEventListener('drop', e => {
    e.preventDefault();
    hopperEl.classList.remove('drag-over');
    const chip = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
    if (chip === 'h' || chip === 't' || chip === 'o') addChip(chip);
  });

  /* ---------- Keyboard Accessibility ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $('pvmHelpModal').hidden = true; return; }
    if (!$('pvmWelcome').hidden || !$('pvmModal').hidden || !$('pvmHelpModal').hidden) return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/i.test(e.target.tagName)) {
      if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') validateMachine();
      return;
    }
    if (e.key === '1') addChip('h');
    else if (e.key === '2') addChip('t');
    else if (e.key === '3') addChip('o');
    else if (e.key === 'r' || e.key === 'R') clearAll();
    else if (e.key === 'Enter') validateMachine();
  });

  /* ---------- Clean audio & smoke stop when exiting ---------- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { AudioEngine.stopMusic(); VoiceEngine.stop(); stopSmoke(); }
    else if ($('pvmWelcome').hidden && AudioEngine.isMusicOn()) AudioEngine.startMusic();
  });
  window.addEventListener('pagehide', () => { AudioEngine.stopMusic(); VoiceEngine.stop(); stopSmoke(); });

  initWelcome();
})();