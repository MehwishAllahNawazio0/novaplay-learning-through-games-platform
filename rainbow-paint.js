'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const COLOURS = [['Red','#e53935'],['Orange','#fb8c00'],['Yellow','#fdd835'],['Green','#2e9e44'],['Blue','#1e88e5'],['Indigo','#3949ab'],
    ['Violet','#8e44ad'],['Pink','#ff77b7'],['Brown','#8d5a3b'],['Sky','#6fd3ff']];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { $('message').textContent = 'Progress cannot be saved in this browser.'; } }
  };
  let player, saveKey, best = {}, level = 0, mistakes, colour, busy, dragging = false, timers = [], audio, musicTimer, beat = 0;
  let music = true, sounds = true;

  function tone(freq, length, gain, delay = 0, endFreq = freq) {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + delay;
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, at); o.frequency.linearRampToValueAtTime(endFreq, at + length);
    g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    o.connect(g).connect(audio.destination);
    o.start(at); o.stop(at + length);
  }
  const sfx = (...notes) => { if (sounds) notes.forEach((f, i) => tone(f, .2, .09, i * .12)); };
  function playMusic(on) {
    clearInterval(musicTimer);
    if (on && music) musicTimer = setInterval(() => tone([262,330,392,523,440,392,330,294][beat++ % 8], .5, .03), 500);
  }
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let order, targets, painted;

  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // New picture order on every refresh, easy pictures first.
  const newOrder = () => [0, 5, 10].flatMap(s => shuffle([0, 1, 2, 3, 4].map(k => k + s)));
  const bucketArt = c => `<path d="M-18-9Q0-38 18-9" fill="none" stroke="#475569" stroke-width="3"/><path d="M-21-9H21L15 26H-15Z" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
    <ellipse cy="-9" rx="21" ry="7" fill="${c}" stroke="#334155" stroke-width="2"/><circle cx="-6" cy="9" r="2.5"/><circle cx="6" cy="9" r="2.5"/><path d="M-5 16q5 4 10 0" fill="none" stroke="#000" stroke-width="2"/>`;
  const shape = (markup, fill, extra) => markup.replace('/>', ` fill="${fill}" stroke="#334155" stroke-width="3" stroke-linejoin="round" ${extra}/>`);

  function moveBucket(x, y, tilt = 0) { $('bucket').style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`; }
  function restBucket() { moveBucket(365, 40); $('bucket').innerHTML = bucketArt(colour === null ? '#e2e8f0' : COLOURS[colour][1]); }

  function pickColour(c) {
    if (busy) return;
    colour = c; sfx(440 + c * 40);
    document.querySelectorAll('.rs-swatch').forEach(b => b.classList.toggle('selected', Number(b.dataset.c) === c));
    restBucket();
    $('message').textContent = `${COLOURS[c][0]} is in the bucket. Tap a part of your picture.`;
  }

  function load(n) {
    level = n; timers.forEach(clearTimeout); timers = [];
    painted = new Set(); mistakes = 0; colour = null; busy = false;
    $('modal').hidden = true;
    const [title, regions] = PICTURES[order[n]];
    const pool = shuffle(COLOURS.map((_, i) => i));
    const used = pool.slice(0, Math.min(regions.length, 7));
    targets = shuffle(regions.map((_, i) => used[i % used.length]));
    $('target').innerHTML = regions.map((r, i) => shape(r, COLOURS[targets[i]][1], `data-t="${targets[i]}"`)).join('');
    $('scene').innerHTML = regions.map((r, i) => shape(r, '#fff', `class="region" data-i="${i}" tabindex="0" role="button" aria-label="Part ${i + 1}"`)).join('') +
      '<g id="bucket" role="img" aria-label="Paint bucket"></g>';
    $('palette').replaceChildren(...shuffle(pool.slice(0, Math.min(regions.length, 7) + 2)).map(c => {
      const b = document.createElement('button');
      b.className = 'rs-swatch'; b.dataset.c = c; b.textContent = COLOURS[c][0]; b.style.setProperty('--c', COLOURS[c][1]);
      b.onclick = () => pickColour(c);
      return b;
    }));
    restBucket();
    $('message').textContent = `${player}, paint the ${title} like the target picture.`;
    const open = Math.min(Object.keys(best).length, PICTURES.length - 1);
    $('levelSelect').replaceChildren(...PICTURES.map((_, i) => {
      const option = new Option(`Level ${i + 1} ${'★'.repeat(best[i] || 0)}`, i);
      option.disabled = i > open;
      return option;
    }));
    $('levelSelect').value = level;
  }

  function paint(i) {
    if (busy || painted.has(i) || painted.size === targets.length) return;
    if (colour === null) { $('message').textContent = 'First choose a colour.'; return; }
    if (colour !== targets[i]) {
      mistakes++; sfx(180);
      $('message').textContent = 'That does not match the target. Look again!';
      return;
    }
    busy = true;
    const region = $('scene').querySelector(`[data-i="${i}"]`), box = region.getBBox();
    moveBucket(box.x + box.width / 2 - 20, Math.max(box.y - 10, 30), 55);
    later(() => {
      region.setAttribute('fill', COLOURS[colour][1]);
      region.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 800, easing: 'ease-in-out' });
      if (sounds) tone(500, .8, .08, 0, 180);
    }, 350);
    later(() => {
      painted.add(i); busy = false; restBucket(); sfx(523, 784);
      $('message').textContent = `Great! ${targets.length - painted.size} parts left.`;
      if (painted.size === targets.length) finish();
    }, 1200);
  }

  function finish() {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    best[level] = Math.max(best[level] || 0, stars);
    store.set(saveKey, best);
    const last = level === PICTURES.length - 1;
    $('mascot').innerHTML = `<svg viewBox="-150 -80 300 135" aria-label="Happy cloud"><path d="M-110 30C-150 30-140-25-95-18C-95-65-25-75-5-38C25-70 90-50 80-10C140-20 145 40 100 40H-85Z" fill="#fff" stroke="#334155" stroke-width="4"/><g fill="none" stroke="#14213d" stroke-width="6" stroke-linecap="round"><path d="M-35-5q10-14 20 0M20-5q10-14 20 0"/><path d="M-18 10Q3 38 24 10Z" fill="#e53935"/></g><circle cx="-52" cy="12" r="9" fill="#fda4af"/><circle cx="58" cy="12" r="9" fill="#fda4af"/></svg>`;
    $('stars').textContent = '✨' + '⭐'.repeat(stars) + '✨';
    $('modalTitle').textContent = 'Amazing work, Rainbow Artist!';
    $('modalText').className = 'bubble';
    $('modalText').textContent = PICTURES[order[level]][0] === 'rainbow' ? 'Wooohooo! You completed your beautiful rainbow!' : 'Wooohooo! Your picture matches perfectly!';
    $('action').textContent = last ? 'Play Again' : 'Next Level ➜';
    $('action').onclick = () => load(last ? 0 : level + 1);
    later(() => { $('modal').hidden = false; sfx(523, 659, 784, 1047, 784, 1047); }, 700);
  }

  const scene = $('scene');
  const stripAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.region');
  scene.addEventListener('click', e => { const s = e.target.closest('.region'); if (s) paint(Number(s.dataset.i)); });
  scene.addEventListener('keydown', e => {
    const s = e.target.closest('.region');
    if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); paint(Number(s.dataset.i)); }
  });
  scene.addEventListener('pointerdown', e => {
    if (!e.target.closest('#bucket') || busy || colour === null) return;
    dragging = true; scene.setPointerCapture(e.pointerId); $('bucket').classList.add('dragging');
  });
  scene.addEventListener('pointermove', e => {
    if (!dragging) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(scene.getScreenCTM().inverse());
    moveBucket(p.x, p.y);
  });
  const drop = e => {
    if (!dragging) return;
    dragging = false; $('bucket').classList.remove('dragging');
    const s = stripAt(e);
    if (s && e.type === 'pointerup') paint(Number(s.dataset.i)); else restBucket();
  };
  scene.addEventListener('pointerup', drop);
  scene.addEventListener('pointercancel', drop);

  $('form').onsubmit = e => {
    e.preventDefault();
    player = $('name').value.trim();
    if (!player) return $('name').focus();
    saveKey = `rp_${player.toLowerCase()}_${$('grade').value}`;
    best = store.get(saveKey, {});
    $('welcome').hidden = true;
    order = newOrder(); playMusic(true); load(Math.min(Object.keys(best).length, PICTURES.length - 1));
  };
  $('music').onclick = () => { music = !music; $('music').textContent = music ? '🎵 Music on' : '🎵 Music off'; playMusic(true); };
  $('sfx').onclick = () => { sounds = !sounds; $('sfx').textContent = sounds ? '🔊 Sounds on' : '🔇 Sounds off'; };
  $('levelSelect').onchange = e => load(Number(e.target.value));
  $('shuffle').onclick = () => load(level);
  $('restart').onclick = () => load(level);
  $('exit').onclick = () => { playMusic(false); window.location.href = 'nv_sections.html'; };
})();
