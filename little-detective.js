'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const PAD = 10, KEY = 'ld_photo_level';
  let level = 0, L, found, hints, maxHints, wrong, player, sfx = true, audio, timer;

  function tone(freqs) {
    if (!sfx) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + i * .12;
      osc.frequency.value = f;
      gain.gain.setValueAtTime(.08, at);
      gain.gain.exponentialRampToValueAtTime(.001, at + .18);
      osc.connect(gain).connect(audio.destination);
      osc.start(at); osc.stop(at + .18);
    });
  }

  const TUNE = [262, 330, 392, 330, 294, 349, 440, 349];
  let music = true, musicTimer, beat = 0;

  function note() {
    const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime;
    osc.type = 'triangle';
    osc.frequency.value = TUNE[beat++ % TUNE.length];
    gain.gain.setValueAtTime(.035, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + .45);
    osc.connect(gain).connect(audio.destination);
    osc.start(at); osc.stop(at + .45);
  }

  function setMusic(play) {
    clearInterval(musicTimer);
    if (!play) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    musicTimer = setInterval(note, 480);
  }

  function load() {
    clearTimeout(timer);
    L = LEVELS[level]; found = new Set(); hints = maxHints; wrong = 0;
    ['a', 'b'].forEach(side => {
      $(side).innerHTML = `<image href="ld-images/${L.id}-${side}.jpg" width="1344" height="756"/>`;
    });
    $('title').textContent = `Level ${level + 1}/${LEVELS.length}: ${L.title}`;
    $('message').textContent = `${player}, find ${L.diffs.length} differences!`;
    $('win').hidden = true;
    update();
  }

  function update() {
    $('status').textContent = `🔎 ${found.size}/${L.diffs.length}`;
    $('hint').textContent = `💡 Hint (${hints})`;
    $('hint').disabled = !hints || found.size === L.diffs.length;
    $('clues').replaceChildren(...[...found].map(i =>
      Object.assign(document.createElement('li'), { textContent: L.diffs[i][4] })));
  }

  function ring(i, extra = '') {
    const [x1, y1, x2, y2] = L.diffs[i];
    ['a', 'b'].forEach(side => $(side).insertAdjacentHTML('beforeend',
      `<rect class="ring ${extra}" data-r="${i}" x="${x1 - PAD}" y="${y1 - PAD}" width="${x2 - x1 + PAD * 2}" height="${y2 - y1 + PAD * 2}" rx="24"/>`));
  }

  function pick(event) {
    if (found.size === L.diffs.length) return;
    const svg = event.currentTarget;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const inside = ([x1, y1, x2, y2]) => at.x >= x1 - PAD && at.x <= x2 + PAD && at.y >= y1 - PAD && at.y <= y2 + PAD;
    const i = L.diffs.findIndex((d, k) => !found.has(k) && inside(d));
    if (i < 0) {
      if (L.diffs.some(inside)) return;
      wrong++; tone([180]); $('message').textContent = 'Look more carefully and try again!'; return;
    }
    found.add(i);
    document.querySelectorAll(`[data-r="${i}"]`).forEach(el => el.remove());
    ring(i); tone([523, 659, 784]);
    $('message').textContent = `Clue Found! ${L.diffs[i][4]}.`;
    update();
    if (found.size === L.diffs.length) finish();
  }

  function finish() {
    const last = level === LEVELS.length - 1;
    const stars = Math.max(1, 3 - (hints < maxHints) - (wrong > 3));
    try { localStorage.setItem(KEY, String(last ? 0 : level + 1)); }
    catch (e) { $('message').textContent = 'Progress cannot be saved in this browser.'; }
    timer = setTimeout(() => {
      tone([523, 659, 784, 1047]);
      $('stars').textContent = '⭐'.repeat(stars);
      $('winTitle').textContent = last ? 'All Mysteries Solved!' : 'Mystery Solved!';
      $('winText').textContent = last ? `Excellent Detective Work, ${player}!` : 'The next level starts in a moment.';
      $('next').textContent = last ? 'Play Again' : 'Next Level ➜';
      $('win').hidden = false;
      if (!last) timer = setTimeout(advance, 3000);
    }, 1200);
  }

  function advance() { level = (level + 1) % LEVELS.length; load(); }

  $('form').onsubmit = e => {
    e.preventDefault();
    player = $('name').value.trim();
    if (!player) return $('name').focus();
    maxHints = { 'Class 5': 4, 'Class 6': 3, 'Class 7': 2 }[$('grade').value];
    try { level = Number(localStorage.getItem(KEY)) % LEVELS.length || 0; } catch (err) { level = 0; }
    $('welcome').hidden = true;
    setMusic(music);
    load();
  };
  $('a').onclick = pick;
  $('b').onclick = pick;
  $('hint').onclick = () => {
    const i = L.diffs.findIndex((_, k) => !found.has(k));
    if (document.querySelector(`[data-r="${i}"]`)) return;
    hints--; ring(i, 'hinted'); update();
  };
  $('sound').onclick = () => {
    sfx = !sfx;
    $('sound').textContent = sfx ? '🔊 Sound on' : '🔇 Sound off';
    $('sound').setAttribute('aria-pressed', String(sfx));
  };
  $('next').onclick = advance;
  $('music').onclick = () => {
    music = !music;
    setMusic(music);
    $('music').textContent = music ? '🎵 Music on' : '🎵 Music off';
    $('music').setAttribute('aria-pressed', String(music));
  };
  $('restart').onclick = () => { load(); $('message').textContent = 'Level restarted. Find the differences again!'; };
  $('exit').onclick = () => { clearTimeout(timer); setMusic(false); window.location.href = 'nv_sections.html'; };
})();
