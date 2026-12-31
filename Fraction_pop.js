NovaGames['fraction-pop'] = {
  start(root, { grade, level }, ctx) {
    const pool = grade === 4
      ? [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5]]
      : [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [7, 10]];
    const cfg = { easy: { bad: 3, v: 0.9 }, medium: { bad: 4, v: 1.3 }, hard: { bad: 5, v: 1.8 } }[level.id];
    const ROUNDS = 6, GOOD = 3;
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const trim = n => String(+n.toFixed(2));
    const reps = ([p, q]) => {
      const list = [2, 3, 4].map(k => ({ t: `${p * k}/${q * k}`, p: p * k, q: q * k }));
      list.unshift({ t: `${p}/${q}`, p, q });
      if (grade >= 5) list.push({ t: trim(p / q), p, q });
      if (grade >= 6) list.push({ t: `${trim(p / q * 100)}%`, p, q });
      return list;
    };
    const shuffle = a => a.sort(() => Math.random() - .5);
    const same = (a, b) => a.p * b.q === b.p * a.q;
    let round = 0, lives = 3, done = false, bubbles = [], left = 0, last = 0, target;

    root.innerHTML = `<div class="ng-hud"><span id="fpL"></span><span id="fpR"></span></div><p class="ng-sub" id="fpT"></p><div class="ng-pond" id="fpPond"></div>`;
    const pond = root.querySelector('#fpPond');
    const hud = () => {
      root.querySelector('#fpL').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
      root.querySelector('#fpR').textContent = `Round ${Math.min(round + 1, ROUNDS)}/${ROUNDS}`;
    };
    const finish = (stars, text) => { done = true; ctx.result(stars, text); };

    const startRound = () => {
      pond.innerHTML = ''; bubbles = [];
      const [p, q] = pool[Math.floor(Math.random() * pool.length)];
      const t = { p, q };
      const good = shuffle(reps([p, q])).slice(0, GOOD);
      const others = shuffle(pool.filter(v => v[0] * q !== p * v[1])).flatMap(v => shuffle(reps(v)).slice(0, 2));
      const bad = others.filter((o, i, a) => !same(o, t) && a.findIndex(x => x.t === o.t) === i).slice(0, cfg.bad);
      const all = shuffle([...good.map(g => ({ ...g, ok: true })), ...bad.map(b => ({ ...b, ok: false }))]);
      target = `${p}/${q}`; left = GOOD;
      root.querySelector('#fpT').innerHTML = `Pop every bubble equal to <b class="ng-tv">${target}</b>`;
      const W = pond.clientWidth, S = W < 420 ? 58 : 66;
      all.forEach((b, i) => {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'ng-bubble'; el.textContent = b.t;
        el.style.width = el.style.height = S + 'px';
        pond.appendChild(el);
        bubbles.push({ el, ok: b.ok, x: (i + .5) / all.length * (W - S) + (Math.random() * 10 - 5), y: pond.clientHeight + 20 + i * 62, ph: Math.random() * 6, S });
      });
      hud();
    };

    pond.addEventListener('pointerdown', e => {
      const el = e.target.closest('.ng-bubble'); if (!el || done) return;
      const i = bubbles.findIndex(b => b.el === el); if (i < 0) return;
      const b = bubbles[i]; bubbles.splice(i, 1);
      el.classList.add('pop'); setTimeout(() => el.remove(), 260);
      if (b.ok) { if (--left === 0) setTimeout(next, 450); }
      else { lives--; pond.classList.add('hurt'); setTimeout(() => pond.classList.remove('hurt'), 250); hud(); if (lives <= 0) finish(0, `Game over in round ${round + 1}. Try again!`); }
    });

    const next = () => {
      if (done) return;
      round++;
      if (round >= ROUNDS) return finish(lives, `You popped every bubble with ${lives} ${lives === 1 ? 'life' : 'lives'} left!`);
      startRound();
    };

    const loop = t => {
      if (done || !pond.isConnected) return;
      const dt = Math.min((t - (last || t)) / 16.7, 3); last = t;
      const H = pond.clientHeight;
      bubbles = bubbles.filter(b => {
        b.y -= cfg.v * dt * 1.4;
        b.el.style.transform = `translate(${b.x + Math.sin(t / 700 + b.ph) * 8}px,${b.y}px)`;
        if (b.y < -b.S) {
          b.el.remove();
          if (b.ok) { lives--; left--; hud(); pond.classList.add('hurt'); setTimeout(() => pond.classList.remove('hurt'), 250); }
          return false;
        }
        return true;
      });
      if (lives <= 0 && !done) return finish(0, `A bubble escaped. You reached round ${round + 1}. Try again!`);
      if (left <= 0 && bubbles.length === 0 && !done) { left = 99; setTimeout(next, 300); }
      requestAnimationFrame(loop);
    };
    startRound(); requestAnimationFrame(loop);
  }
};