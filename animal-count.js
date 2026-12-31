/* NovaPlay Little Animal Count V2 — 1 to 20 Counting, Real Photo Support + SVG Fallback, Professional Music & Instructions */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const LS = localStorage;
  const SKEY = 'novaplay-student';
  const BEST_KEY = 'novaplay-ac-best';
  const ROUNDS_PER_LEVEL = 5;

  const GL = { PreK: 'Pre-K', K: 'Kindergarten' };
  const glabel = g => GL[g] || 'Grade ' + g;
  const NUM_WORDS = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'
  ];

  function readJson(key, fallback) {
    try { const v = JSON.parse(LS.getItem(key) || 'null'); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { LS.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- 10 Original Animals + Auto-Loader for Real Photos in images/animals/ ---------- */
  const ANIMALS = {
    lion: {
      singular: 'lion', plural: 'lions',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="42" r="26" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>
        <circle cx="22" cy="24" r="8" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
        <circle cx="58" cy="24" r="8" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
        <circle cx="40" cy="44" r="18" fill="#fde68a"/>
        <circle cx="33" cy="40" r="3" fill="#1e1b18"/><circle cx="47" cy="40" r="3" fill="#1e1b18"/>
        <polygon points="36,46 44,46 40,51" fill="#78350f"/>
        <path d="M34,54 Q40,58 46,54" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    elephant: {
      singular: 'elephant', plural: 'elephants',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <ellipse cx="18" cy="40" rx="13" ry="18" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
        <ellipse cx="62" cy="40" rx="13" ry="18" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
        <ellipse cx="18" cy="40" rx="8" ry="12" fill="#f9a8d4"/>
        <ellipse cx="62" cy="40" rx="8" ry="12" fill="#f9a8d4"/>
        <circle cx="40" cy="40" r="21" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/>
        <circle cx="32" cy="36" r="3" fill="#0f172a"/><circle cx="48" cy="36" r="3" fill="#0f172a"/>
        <path d="M36,44 Q35,62 46,64 Q51,64 50,58" fill="none" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
      </svg>`
    },
    monkey: {
      singular: 'monkey', plural: 'monkeys',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="17" cy="40" r="9" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <circle cx="63" cy="40" r="9" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <circle cx="40" cy="42" r="21" fill="#78350f" stroke="#451a03" stroke-width="2.5"/>
        <ellipse cx="40" cy="46" rx="16" ry="14" fill="#fde68a"/>
        <circle cx="33" cy="38" r="3" fill="#1e1b18"/><circle cx="47" cy="38" r="3" fill="#1e1b18"/>
        <path d="M33,49 Q40,55 47,49" fill="none" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    giraffe: {
      singular: 'giraffe', plural: 'giraffes',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <line x1="31" y1="12" x2="33" y2="24" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="49" y1="12" x2="47" y2="24" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="31" cy="11" r="3.5" fill="#78350f"/><circle cx="49" cy="11" r="3.5" fill="#78350f"/>
        <ellipse cx="40" cy="44" rx="19" ry="23" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
        <circle cx="29" cy="34" r="3.5" fill="#b45309"/><circle cx="50" cy="36" r="3" fill="#b45309"/>
        <ellipse cx="40" cy="54" rx="13" ry="10" fill="#fef3c7"/>
        <circle cx="33" cy="40" r="3" fill="#1e1b18"/><circle cx="47" cy="40" r="3" fill="#1e1b18"/>
        <path d="M35,55 Q40,59 45,55" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    zebra: {
      singular: 'zebra', plural: 'zebras',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <polygon points="24,16 32,26 22,28" fill="#1e293b"/>
        <polygon points="56,16 48,26 58,28" fill="#1e293b"/>
        <ellipse cx="40" cy="44" rx="20" ry="22" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M24,34 L34,37 M56,34 L46,37 M22,44 L31,45 M58,44 L49,45" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="40" cy="54" rx="12" ry="9" fill="#cbd5e1"/>
        <circle cx="33" cy="40" r="3" fill="#0f172a"/><circle cx="47" cy="40" r="3" fill="#0f172a"/>
        <path d="M35,55 Q40,59 45,55" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    rabbit: {
      singular: 'rabbit', plural: 'rabbits',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <ellipse cx="30" cy="20" rx="7" ry="16" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="50" cy="20" rx="7" ry="16" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="30" cy="21" rx="3.5" ry="10" fill="#f9a8d4"/>
        <ellipse cx="50" cy="21" rx="3.5" ry="10" fill="#f9a8d4"/>
        <circle cx="40" cy="48" r="20" fill="#f8fafc" stroke="#64748b" stroke-width="2.5"/>
        <circle cx="33" cy="45" r="3" fill="#0f172a"/><circle cx="47" cy="45" r="3" fill="#0f172a"/>
        <polygon points="37,50 43,50 40,54" fill="#ec4899"/>
        <path d="M35,56 Q40,60 45,56" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    panda: {
      singular: 'panda', plural: 'pandas',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="22" cy="24" r="9" fill="#0f172a"/><circle cx="58" cy="24" r="9" fill="#0f172a"/>
        <circle cx="40" cy="44" r="22" fill="#fff" stroke="#0f172a" stroke-width="2.5"/>
        <ellipse cx="31" cy="41" rx="6" ry="7.5" fill="#0f172a" transform="rotate(-15 31 41)"/>
        <ellipse cx="49" cy="41" rx="6" ry="7.5" fill="#0f172a" transform="rotate(15 49 41)"/>
        <circle cx="32" cy="40" r="2.2" fill="#fff"/><circle cx="48" cy="40" r="2.2" fill="#fff"/>
        <ellipse cx="40" cy="50" rx="4" ry="2.8" fill="#0f172a"/>
        <path d="M35,55 Q40,59 45,55" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    bird: {
      singular: 'bird', plural: 'birds',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <ellipse cx="40" cy="44" rx="22" ry="20" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5"/>
        <ellipse cx="40" cy="51" rx="14" ry="11" fill="#bae6fd"/>
        <circle cx="32" cy="38" r="3.2" fill="#0f172a"/><circle cx="48" cy="38" r="3.2" fill="#0f172a"/>
        <polygon points="36,42 44,42 40,50" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
        <path d="M16,42 Q12,50 22,52 Z" fill="#0284c7"/>
        <path d="M64,42 Q68,50 58,52 Z" fill="#0284c7"/>
      </svg>`
    },
    turtle: {
      singular: 'turtle', plural: 'turtles',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="20" cy="56" r="6" fill="#4ade80" stroke="#166534" stroke-width="2"/>
        <circle cx="60" cy="56" r="6" fill="#4ade80" stroke="#166534" stroke-width="2"/>
        <circle cx="64" cy="40" r="10" fill="#4ade80" stroke="#166534" stroke-width="2.5"/>
        <circle cx="66" cy="38" r="2.5" fill="#0f172a"/>
        <path d="M16,52 C16,28 56,28 56,52 Z" fill="#15803d" stroke="#052e16" stroke-width="2.5"/>
        <circle cx="36" cy="40" r="6" fill="#86efac" opacity=".5"/>
      </svg>`
    },
    frog: {
      singular: 'frog', plural: 'frogs',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="26" cy="27" r="9" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="54" cy="27" r="9" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="26" cy="27" r="5" fill="#fff"/><circle cx="54" cy="27" r="5" fill="#fff"/>
        <circle cx="27" cy="27" r="2.8" fill="#0f172a"/><circle cx="53" cy="27" r="2.8" fill="#0f172a"/>
        <ellipse cx="40" cy="48" rx="24" ry="18" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <ellipse cx="40" cy="54" rx="16" ry="10" fill="#bbf7d0"/>
        <path d="M29,48 Q40,56 51,48" fill="none" stroke="#14532d" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`
    }
  };
  const ANIMAL_KEYS = Object.keys(ANIMALS);
  const photoUrls = {}; // key -> real photo URL if present in images/animals/

  async function detectRealAnimalPhotos() {
    if (location.protocol === 'file:') return;
    await Promise.all(ANIMAL_KEYS.map(async k => {
      for (const ext of ['jpg', 'png', 'webp']) {
        const url = 'images/animals/' + k + '.' + ext;
        try {
          const r = await fetch(url, { method: 'HEAD' });
          if (r.ok) { photoUrls[k] = url; return; }
        } catch (e) {}
      }
    }));
    if (Object.keys(photoUrls).length) renderScene();
  }

  /* ---------- 5 Progressive Levels (1 to 20 Counting) ---------- */
  const LEVELS = [
    { num: 1, name: 'Level 1: Meet the Animals (1–4)',  min: 1,  max: 4,  multiType: false, allowTotal: false, guideDefault: true },
    { num: 2, name: 'Level 2: Little Counters (1–8)',   min: 3,  max: 8,  multiType: false, allowTotal: true,  guideDefault: true },
    { num: 3, name: 'Level 3: Animal Adventure (5–12)', min: 5,  max: 12, multiType: true,  allowTotal: true,  guideDefault: true },
    { num: 4, name: 'Level 4: Jungle Counting (8–16)',  min: 8,  max: 16, multiType: true,  allowTotal: true,  guideDefault: false },
    { num: 5, name: 'Level 5: Counting Champion (10–20)', min: 10, max: 20, multiType: true, allowTotal: true, guideDefault: false }
  ];

  /* ---------- Rich Multi-Layer Audio & Spoken Instructions Engine ---------- */
  const AudioEngine = (() => {
    let ctx = null, musicGain = null, sfxGain = null, timer = null, step = 0, noiseBuf = null;
    let musicOn = true, sfxOn = true, voiceOn = true, playingMusic = false;
    const syn = window.speechSynthesis || null;

    const LEAD = [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 0, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 523.25, 0];
    const HARM = [392.00, 0, 523.25, 0, 440.00, 0, 392.00, 0, 349.23, 0, 523.25, 0, 392.00, 0, 329.63, 0];
    const BASS = [130.81, 0, 196.00, 0, 174.61, 0, 196.00, 0, 164.81, 0, 196.00, 0, 146.83, 196.00, 130.81, 0];
    const SCALE = [
      261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25,
      698.46, 783.99, 880.00, 987.77, 1046.50, 1174.66, 1318.51, 1396.91, 1567.98, 1760.00
    ];

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        musicGain = ctx.createGain();
        sfxGain = ctx.createGain();
        musicGain.gain.value = musicOn ? 0.10 : 0;
        sfxGain.gain.value = sfxOn ? 0.36 : 0;
        musicGain.connect(ctx.destination);
        sfxGain.connect(ctx.destination);

        const len = Math.floor(ctx.sampleRate * 0.2);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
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
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(targetGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function shaker(delay = 0) {
      if (!ctx || !noiseBuf || !musicGain) return;
      const now = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass'; filt.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.07, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(filt); filt.connect(g); g.connect(musicGain);
      src.start(now); src.stop(now + 0.05);
    }

    function startMusic() {
      if (!musicOn || playingMusic || document.hidden) return;
      if (!ensure()) return;
      playingMusic = true;
      timer = setInterval(() => {
        if (!musicOn || document.hidden || !ctx || ctx.state !== 'running') return;
        const idx = step % LEAD.length;
        if (LEAD[idx]) tone(LEAD[idx], 0.22, 'triangle', musicGain, 0, 0.34);
        if (HARM[idx]) tone(HARM[idx], 0.25, 'sine', musicGain, 0, 0.20);
        if (BASS[idx]) tone(BASS[idx], 0.26, 'sine', musicGain, 0, 0.40);
        if (idx % 2 === 1) shaker(0);
        step++;
      }, 250);
    }

    function stopMusic() {
      playingMusic = false;
      if (timer) { clearInterval(timer); timer = null; }
    }

    function speak(text, force = false) {
      if ((!voiceOn && !force) || !syn) return;
      const btn = $('acReplayBtn');
      if (btn) { btn.classList.add('speaking'); setTimeout(() => btn.classList.remove('speaking'), 650); }
      try {
        syn.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        const list = syn.getVoices() || [];
        const v = list.find(x => /^en[-_](US|GB)/i.test(x.lang)) || list.find(x => /^en/i.test(x.lang));
        if (v) u.voice = v;
        u.lang = v ? v.lang : 'en-US';
        u.rate = 0.94;
        u.pitch = 1.07;
        syn.speak(u);
      } catch (e) {}
    }

    function stopVoice() {
      if (syn) try { syn.cancel(); } catch (e) {}
    }

    function updateVoiceNote() {
      const note = $('acVoiceNote');
      if (!note) return;
      if (!syn) note.textContent = 'Voice unavailable in this browser — tap each animal to count, then pick a number!';
      else note.textContent = voiceOn
        ? 'Tap each animal to count aloud (1 to 20), then tap the right number below!'
        : 'Voice is OFF — written instructions are active.';
    }

    function sfx(name, countIdx = 1) {
      if (!sfxOn || !ensure()) return;
      switch (name) {
        case 'click':
          tone(600, 0.06, 'sine', sfxGain, 0, 0.28);
          break;
        case 'count':
          tone(SCALE[(countIdx - 1) % SCALE.length], 0.16, 'triangle', sfxGain, 0, 0.46);
          break;
        case 'correct':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.19, 'triangle', sfxGain, i * 0.07, 0.44));
          break;
        case 'wrong':
          tone(280, 0.14, 'triangle', sfxGain, 0, 0.26, 215);
          break;
        case 'levelDone':
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.22, 'triangle', sfxGain, i * 0.09, 0.45));
          break;
      }
    }

    if (syn && 'onvoiceschanged' in syn) syn.onvoiceschanged = updateVoiceNote;

    return {
      unlock: ensure,
      startMusic,
      stopMusic,
      setMusic(on) {
        musicOn = !!on;
        if (musicGain && ctx) musicGain.gain.setTargetAtTime(musicOn ? 0.10 : 0, ctx.currentTime, 0.04);
        if (musicOn) startMusic(); else stopMusic();
      },
      setSfx(on) {
        sfxOn = !!on;
        if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(sfxOn ? 0.36 : 0, ctx.currentTime, 0.03);
      },
      setVoice(on) {
        voiceOn = !!on;
        if (!voiceOn) stopVoice();
        updateVoiceNote();
      },
      speak,
      stopVoice,
      updateVoiceNote,
      sfx,
      isMusicOn: () => musicOn,
      isSfxOn: () => sfxOn,
      isVoiceOn: () => voiceOn
    };
  })();

  /* ---------- Game State ---------- */
  const state = {
    student: null,
    levelIdx: 0,
    roundIdx: 0,
    guideOn: true,
    mode: 'specific',
    targetType: 'elephant',
    animals: [],
    correctAnswer: 4,
    countedIds: new Set(),
    score: 0,
    correctRounds: 0,
    wrongAttempts: 0,
    hadWrongOnRound: false,
    locked: false,
    demoTimer: null
  };

  /* ---------- Welcome Modal ---------- */
  function initWelcome() {
    const saved = readJson(SKEY, null);
    if (saved) {
      if (saved.name) $('acName').value = String(saved.name).slice(0, 30);
      if (saved.classLevel && /^(PreK|K|[1-7])$/.test(String(saved.classLevel))) {
        $('acGrade').value = String(saved.classLevel);
      }
    }
    if (!$('acGrade').value) $('acGrade').value = 'PreK';

    buildSceneData(0, 0);
    renderScene();
    renderOptions();
    detectRealAnimalPhotos();
  }

  $('acStartForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('acName').value.replace(/\s+/g, ' ').trim().slice(0, 30);
    const grade = $('acGrade').value;
    if (!name) { $('acWErr').textContent = 'Please enter your name to start!'; $('acName').focus(); return; }
    if (!grade) { $('acWErr').textContent = 'Please select your grade / class.'; $('acGrade').focus(); return; }
    $('acWErr').textContent = '';

    const old = readJson(SKEY, {}) || {};
    writeJson(SKEY, Object.assign(old, { name, classLevel: grade }));
    state.student = { name, classLevel: grade };

    AudioEngine.unlock();
    AudioEngine.sfx('click');
    AudioEngine.startMusic();
    AudioEngine.updateVoiceNote();

    $('acWelcome').hidden = true;
    $('acStudentBadge').textContent = name + ' • ' + glabel(grade);

    startNewGame();
  });

  /* ---------- Data-Driven Scene & Answer Generation (1 to 20) ---------- */
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  function buildSceneData(lvlIdx, rIdx) {
    const cfg = LEVELS[lvlIdx];
    const pickedType = ANIMAL_KEYS[Math.floor(Math.random() * ANIMAL_KEYS.length)];
    const otherTypes = ANIMAL_KEYS.filter(k => k !== pickedType);

    const askTotal = cfg.allowTotal && (rIdx % 2 === 1);
    const list = [];
    let idSeq = 1;

    if (!cfg.multiType) {
      const qty = randInt(cfg.min, cfg.max);
      for (let i = 0; i < qty; i++) list.push({ id: idSeq++, type: pickedType });
      state.mode = askTotal ? 'total' : 'specific';
      state.targetType = pickedType;
    } else if (askTotal) {
      const total = randInt(cfg.min, cfg.max);
      for (let i = 0; i < total; i++) {
        const tp = i < 2 ? pickedType : ANIMAL_KEYS[Math.floor(Math.random() * ANIMAL_KEYS.length)];
        list.push({ id: idSeq++, type: tp });
      }
      state.mode = 'total';
      state.targetType = pickedType;
    } else {
      const targetQty = randInt(Math.max(2, cfg.min - 3), Math.max(3, cfg.max - 3));
      const maxDist = Math.min(4, 20 - targetQty);
      const distQty = randInt(1, Math.max(1, maxDist));
      const distType = otherTypes[Math.floor(Math.random() * otherTypes.length)];
      for (let i = 0; i < targetQty; i++) list.push({ id: idSeq++, type: pickedType });
      for (let i = 0; i < distQty; i++) list.push({ id: idSeq++, type: distType });
      state.mode = 'specific';
      state.targetType = pickedType;
    }

    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }

    state.animals = list;
    state.correctAnswer = state.mode === 'total'
      ? state.animals.length
      : state.animals.filter(a => a.type === state.targetType).length;
  }

  function buildNumberOptions(answer) {
    const opts = new Set([answer]);
    const offsets = [-2, -1, 1, 2, -3, 3, -4, 4];
    for (const off of offsets) {
      if (opts.size >= 4) break;
      const n = answer + off;
      if (n >= 1 && n <= 20) opts.add(n);
    }
    for (let n = 1; n <= 20 && opts.size < 4; n++) opts.add(n);
    return Array.from(opts).sort((a, b) => a - b);
  }

  /* ---------- Game Progression ---------- */
  function startNewGame() {
    clearInterval(state.demoTimer);
    state.levelIdx = 0;
    state.score = 0;
    state.correctRounds = 0;
    state.wrongAttempts = 0;
    loadLevel(0);
  }

  function loadLevel(idx) {
    clearInterval(state.demoTimer);
    state.levelIdx = idx;
    const cfg = LEVELS[idx];
    state.guideOn = cfg.guideDefault;
    updateGuideUi();
    $('acLevelBadge').textContent = 'Level ' + cfg.num + ' / ' + LEVELS.length;
    $('acLevelName').textContent = cfg.name;
    loadRound(0, true);
  }

  function loadRound(rIdx, announceLevel = false) {
    clearInterval(state.demoTimer);
    state.roundIdx = rIdx;
    state.countedIds.clear();
    state.hadWrongOnRound = false;
    state.locked = false;

    buildSceneData(state.levelIdx, rIdx);
    renderHud();
    renderQuestion();
    renderScene();
    renderOptions();
    $('acFeedback').hidden = true;

    if ($('acWelcome').hidden) {
      const q = $('acQuestionText').textContent;
      const spoken = announceLevel
        ? ('Look carefully! ' + q + ' Tap each one to count, then tap the correct number!')
        : q;
      AudioEngine.speak(spoken);
    }
  }

  function renderHud() {
    $('acRoundBadge').textContent = (state.roundIdx + 1) + ' / ' + ROUNDS_PER_LEVEL;
    $('acProgFill').style.width = ((state.roundIdx / ROUNDS_PER_LEVEL) * 100) + '%';
    $('acScore').textContent = String(state.score);
    $('acCountedNum').textContent = String(state.countedIds.size);
  }

  function renderQuestion() {
    const info = ANIMALS[state.targetType];
    const q = state.mode === 'total'
      ? 'How many animals can you see?'
      : ('How many ' + info.plural + ' can you see?');
    $('acQuestionText').textContent = q;
  }

  function renderScene() {
    const box = $('acAnimals');
    while (box.firstChild) box.removeChild(box.firstChild);
    box.classList.toggle('ac-animals--many', state.animals.length > 10);

    state.animals.forEach(a => {
      const info = ANIMALS[a.type];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ac-animal-btn';
      btn.dataset.id = String(a.id);
      btn.setAttribute('aria-label', info.singular);

      if (photoUrls[a.type]) {
        const img = document.createElement('img');
        img.className = 'ac-animal-photo';
        img.src = photoUrls[a.type];
        img.alt = info.singular;
        btn.appendChild(img);
      } else {
        btn.innerHTML = info.svg;
      }

      const lbl = document.createElement('span');
      lbl.className = 'ac-animal-lbl';
      lbl.textContent = info.singular;
      btn.appendChild(lbl);

      btn.addEventListener('click', () => handleAnimalTap(a, btn));
      box.appendChild(btn);
    });
  }

  function renderOptions() {
    const box = $('acOptions');
    while (box.firstChild) box.removeChild(box.firstChild);
    const opts = buildNumberOptions(state.correctAnswer);

    opts.forEach(num => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ac-num-btn';
      btn.textContent = String(num);
      btn.setAttribute('aria-label', 'Answer ' + num);
      btn.addEventListener('click', () => handleAnswerPick(num, btn));
      box.appendChild(btn);
    });
  }

  /* ---------- Interactive Guided Counting & Count Together ---------- */
  function markAnimalCounted(animal, btn) {
    state.countedIds.add(animal.id);
    const n = state.countedIds.size;
    btn.classList.add('counted');
    if (!btn.querySelector('.ac-count-badge')) {
      const badge = document.createElement('span');
      badge.className = 'ac-count-badge';
      badge.textContent = String(n);
      btn.appendChild(badge);
    }
    $('acCountedNum').textContent = String(n);
    AudioEngine.sfx('count', n);
    AudioEngine.speak(NUM_WORDS[n] || String(n));
  }

  function handleAnimalTap(animal, btn) {
    if (state.locked || !$('acWelcome').hidden) return;
    AudioEngine.unlock();

    if (!state.guideOn) {
      AudioEngine.sfx('click');
      btn.classList.add('counted');
      setTimeout(() => btn.classList.remove('counted'), 300);
      return;
    }

    if (state.mode === 'specific' && animal.type !== state.targetType) {
      AudioEngine.sfx('wrong');
      const tappedName = ANIMALS[animal.type].singular;
      const targetPlural = ANIMALS[state.targetType].plural;
      showFeedback('err', 'That is a ' + tappedName + '! Let\'s count the ' + targetPlural + '.');
      AudioEngine.speak('That is a ' + tappedName + '. Count the ' + targetPlural + '.');
      return;
    }

    if (state.countedIds.has(animal.id)) {
      AudioEngine.sfx('click');
      return;
    }
    markAnimalCounted(animal, btn);
  }

  function clearCountTaps() {
    clearInterval(state.demoTimer);
    state.countedIds.clear();
    $('acCountedNum').textContent = '0';
    document.querySelectorAll('.ac-animal-btn').forEach(b => {
      b.classList.remove('counted', 'demo-pulse');
      const badge = b.querySelector('.ac-count-badge');
      if (badge) badge.remove();
    });
    AudioEngine.sfx('click');
  }

  function runCountTogetherDemo() {
    if (state.locked || !$('acWelcome').hidden) return;
    AudioEngine.unlock();
    clearCountTaps();
    if (!state.guideOn) { state.guideOn = true; updateGuideUi(); }

    const buttons = Array.from(document.querySelectorAll('.ac-animal-btn'));
    const matching = state.animals
      .map((a, idx) => ({ a, btn: buttons[idx] }))
      .filter(x => x.btn && (state.mode === 'total' || x.a.type === state.targetType));

    let i = 0;
    state.demoTimer = setInterval(() => {
      if (state.locked || i >= matching.length) {
        clearInterval(state.demoTimer);
        if (!state.locked) AudioEngine.speak('Now tap the number ' + matching.length + '!');
        return;
      }
      const { a, btn } = matching[i];
      if (!state.countedIds.has(a.id)) markAnimalCounted(a, btn);
      i++;
    }, 620);
  }

  /* ---------- Answer Validation ---------- */
  function handleAnswerPick(num, btn) {
    if (state.locked || !$('acWelcome').hidden) return;
    clearInterval(state.demoTimer);
    AudioEngine.unlock();

    if (num === state.correctAnswer) {
      state.locked = true;
      btn.classList.add('correct');
      document.querySelectorAll('.ac-num-btn').forEach(b => { b.disabled = true; });

      const pts = state.hadWrongOnRound ? 15 : 25;
      state.score += pts;
      state.correctRounds++;
      $('acScore').textContent = String(state.score);
      $('acProgFill').style.width = (((state.roundIdx + 1) / ROUNDS_PER_LEVEL) * 100) + '%';

      document.querySelectorAll('.ac-animal-btn').forEach((el, idx) => {
        const a = state.animals[idx];
        if (state.mode === 'total' || (a && a.type === state.targetType)) el.classList.add('celebrate');
        else el.classList.add('dimmed');
      });

      AudioEngine.sfx('correct');
      const itemLabel = state.mode === 'total'
        ? (state.correctAnswer === 1 ? 'animal' : 'animals')
        : (state.correctAnswer === 1 ? ANIMALS[state.targetType].singular : ANIMALS[state.targetType].plural);
      const msg = 'Wonderful counting! There ' + (state.correctAnswer === 1 ? 'is ' : 'are ') + state.correctAnswer + ' ' + itemLabel + '! (+' + pts + ' points)';
      showFeedback('ok', msg);
      AudioEngine.speak('Wonderful counting! ' + state.correctAnswer + ' ' + itemLabel + '!');

      setTimeout(() => {
        if (state.roundIdx + 1 < ROUNDS_PER_LEVEL) loadRound(state.roundIdx + 1);
        else finishLevel();
      }, 1750);
      return;
    }

    state.hadWrongOnRound = true;
    state.wrongAttempts++;
    btn.classList.remove('wrong');
    void btn.offsetWidth;
    btn.classList.add('wrong');
    AudioEngine.sfx('wrong');
    showFeedback('err', 'Nice try! Tap each animal or press Count Together to check!');
    AudioEngine.speak('Let\'s try again! Count carefully!');
  }

  function showFeedback(kind, text) {
    const fb = $('acFeedback');
    fb.className = 'ac-feedback ' + kind;
    fb.textContent = text;
    fb.hidden = false;
  }

  /* ---------- Level Completion & Progress ---------- */
  async function saveProgress(completedAll) {
    const best = readJson(BEST_KEY, { bestScore: 0, levelsCleared: 0 });
    writeJson(BEST_KEY, {
      bestScore: Math.max(best.bestScore || 0, state.score),
      levelsCleared: Math.max(best.levelsCleared || 0, state.levelIdx + 1)
    });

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
            game: 'Little Animal Count',
            score: state.score,
            completed: !!completedAll,
            items_count: state.correctRounds
          })
        });
      } catch (e) {}
    }
  }

  function finishLevel() {
    clearInterval(state.demoTimer);
    const isLast = state.levelIdx + 1 >= LEVELS.length;
    const cfg = LEVELS[state.levelIdx];
    AudioEngine.sfx('levelDone');
    saveProgress(isLast);

    $('acMTitle').textContent = isLast ? 'Counting Champion!' : cfg.name + ' Complete!';
    const msg = isLast
      ? 'Amazing work, ' + state.student.name + '! You counted all the way up to 20!'
      : 'Awesome counting, ' + state.student.name + '! Ready for the next adventure?';
    $('acMText').textContent = msg;
    AudioEngine.speak(msg);

    const stats = $('acMStats');
    while (stats.firstChild) stats.removeChild(stats.firstChild);
    [
      [state.score, 'Score'],
      [state.correctRounds, 'Rounds Cleared'],
      ['Level ' + cfg.num, 'Completed']
    ].forEach(([val, lbl]) => {
      const box = document.createElement('div');
      box.className = 'ac-mstat';
      const b = document.createElement('b');
      b.textContent = String(val);
      const s = document.createElement('small');
      s.textContent = lbl;
      box.append(b, s);
      stats.appendChild(box);
    });

    $('acNextBtn').hidden = isLast;
    $('acModal').hidden = false;
  }

  $('acNextBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('acModal').hidden = true; loadLevel(state.levelIdx + 1); });
  $('acReplayLevelBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('acModal').hidden = true; loadLevel(state.levelIdx); });

  /* ---------- Controls & Audio Buttons ---------- */
  function updateGuideUi() {
    $('acGuideBtn').classList.toggle('on', state.guideOn);
    $('acGuideBtn').setAttribute('aria-pressed', String(state.guideOn));
    $('acCountBar').hidden = !state.guideOn;
  }

  $('acGuideBtn').addEventListener('click', () => {
    state.guideOn = !state.guideOn;
    updateGuideUi();
    clearCountTaps();
  });

  $('acResetCountBtn').addEventListener('click', clearCountTaps);
  $('acDemoCountBtn').addEventListener('click', runCountTogetherDemo);
  $('acReplayBtn').addEventListener('click', () => { AudioEngine.unlock(); AudioEngine.speak($('acQuestionText').textContent, true); });
  $('acStopVoiceBtn').addEventListener('click', () => { clearInterval(state.demoTimer); AudioEngine.sfx('click'); AudioEngine.stopVoice(); });

  $('acMusicBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isMusicOn();
    AudioEngine.setMusic(next);
    $('acMusicBtn').classList.toggle('on', next);
    $('acMusicBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
  });

  $('acSfxBtn').addEventListener('click', () => {
    AudioEngine.unlock();
    const next = !AudioEngine.isSfxOn();
    AudioEngine.setSfx(next);
    $('acSfxBtn').classList.toggle('on', next);
    $('acSfxBtn').setAttribute('aria-pressed', String(next));
    if (next) AudioEngine.sfx('click');
  });

  $('acVoiceBtn').addEventListener('click', () => {
    const next = !AudioEngine.isVoiceOn();
    AudioEngine.setVoice(next);
    $('acVoiceBtn').classList.toggle('on', next);
    $('acVoiceBtn').setAttribute('aria-pressed', String(next));
    AudioEngine.sfx('click');
    if (next) AudioEngine.speak($('acQuestionText').textContent, true);
  });

  $('acRestartBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('acModal').hidden = true; startNewGame(); });
  $('acHelpBtn').addEventListener('click', () => { AudioEngine.sfx('click'); $('acHelpModal').hidden = false; });
  $('acHelpClose').addEventListener('click', () => { AudioEngine.sfx('click'); $('acHelpModal').hidden = true; });

  /* ---------- Keyboard Support ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $('acHelpModal').hidden = true; return; }
    if (!$('acWelcome').hidden || !$('acModal').hidden || !$('acHelpModal').hidden) return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/i.test(e.target.tagName)) return;

    if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      AudioEngine.speak($('acQuestionText').textContent, true);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearInterval(state.demoTimer); AudioEngine.stopMusic(); AudioEngine.stopVoice(); }
    else if ($('acWelcome').hidden && AudioEngine.isMusicOn()) AudioEngine.startMusic();
  });
  window.addEventListener('pagehide', () => { clearInterval(state.demoTimer); AudioEngine.stopMusic(); AudioEngine.stopVoice(); });

  initWelcome();
})();