NovaGames.snowman = {
  start(root, { grade, free }, ctx) {
    const guided = !free && grade <= 2;
    const ALL = [['#e63946', 'Red'], ['#3a86ff', 'Blue'], ['#2a9d58', 'Green'], ['#ffb703', 'Yellow'], ['#8e55ff', 'Purple'], ['#ff8fab', 'Pink'], ['#ff8a3d', 'Orange'], ['#2b2d42', 'Black']];
    const cols = ALL.slice(0, guided ? 4 : (!free && grade <= 4) ? 6 : 8);
    const BODY = ['#ffffff', '#e3f4ff', '#ffe8f0', '#fff3c4'];
    const STK = ['⭐', '❤️', '❄️', '🌟', '🎀', '🐧'];
    const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
    const blank = () => ({ balls: 0, eyes: 'coal', nose: 'carrot', mouth: 'smile', brows: 'none', hat: 'none', hatC: cols[0][0], scarf: 'none', buttons: 0, bcol: '#2b2d42', arms: 'none', gloves: 'none', body: '#ffffff', st: [] });
    let s = blank(), hist = [], tab = 'build', popIdx = -1, sel = -1, dragging = false, shown = false;
    const cn = c => (ALL.find(x => x[0] === c) || [0, c])[1];

    /* goals (grade-adaptive creative challenges) */
    let goals = [];
    if (!free && grade >= 3 && grade <= 4) goals = [
      { t: 'Hat and scarf in the same colour', ok: s => s.hat !== 'none' && s.scarf !== 'none' && s.hatC === s.scarf },
      { t: 'Use at least 2 buttons', ok: s => s.buttons >= 2 }];
    if (!free && grade >= 5) {
      const h = pick(cols), sc = pick(cols.filter(c => c !== h)), n = 1 + rnd(3);
      goals = [
        { t: `Wear a ${h[1]} hat`, ok: s => s.hat !== 'none' && s.hatC === h[0] },
        { t: `Wear a ${sc[1]} scarf`, ok: s => s.scarf === sc[0] },
        { t: `Exactly ${n} button${n > 1 ? 's' : ''}`, ok: s => s.buttons === n }];
      if (grade === 6) goals.push({ t: 'Symmetry: two matching stickers, one on each side', ok: s => s.st.some((a, i) => s.st.some((b, j) => j > i && a.e === b.e && Math.abs(a.x + b.x - 300) < 24 && Math.abs(a.y - b.y) < 24)) });
    }

    /* ---------- drawing ---------- */
    const EYES = {
      coal: '<circle cx="139" cy="92" r="3.6" fill="#222"/><circle cx="161" cy="92" r="3.6" fill="#222"/>',
      big: '<circle cx="139" cy="92" r="7" fill="#fff" stroke="#222" stroke-width="1.5"/><circle cx="140" cy="93" r="3.5" fill="#222"/><circle cx="161" cy="92" r="7" fill="#fff" stroke="#222" stroke-width="1.5"/><circle cx="160" cy="93" r="3.5" fill="#222"/>',
      happy: '<path d="M133 95Q139 87 145 95M155 95Q161 87 167 95" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>',
      sleepy: '<path d="M133 92Q139 98 145 92M155 92Q161 98 167 92" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>' };
    const NOSE = { carrot: '<path d="M148 100L182 106L148 111Z" fill="#ff8a3d" stroke="#d9620f" stroke-width="1.5" stroke-linejoin="round"/>', round: '<circle cx="150" cy="103" r="5" fill="#ff8a3d"/>', none: '' };
    const MOUTH = {
      smile: '<path d="M136 114Q150 127 164 114" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>',
      dots: [[135, 113], [140, 119], [150, 122], [160, 119], [165, 113]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#222"/>`).join(''),
      open: '<ellipse cx="150" cy="118" rx="7" ry="6" fill="#7a1f2b"/>', none: '' };
    const BROWS = {
      none: '', straight: '<path d="M132 81h14M154 81h14" stroke="#222" stroke-width="3" stroke-linecap="round"/>',
      raised: '<path d="M132 82Q139 74 146 80M154 80Q161 74 168 82" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>',
      angry: '<path d="M132 76L146 83M168 76L154 83" stroke="#222" stroke-width="3" stroke-linecap="round"/>' };
    function hatSvg(s) {
      const c = s.hatC;
      return ({
        top: `<rect x="127" y="28" width="46" height="36" rx="3" fill="${c}"/><rect x="116" y="61" width="68" height="9" rx="4" fill="${c}" stroke="#0003"/><rect x="127" y="52" width="46" height="8" fill="#fff" opacity=".35"/>`,
        beanie: `<path d="M118 70Q118 34 150 34Q182 34 182 70Z" fill="${c}"/><rect x="114" y="62" width="72" height="13" rx="6" fill="${c}" stroke="#0003"/><circle cx="150" cy="31" r="8" fill="#fff"/>`,
        santa: `<path d="M118 70Q126 30 172 38Q160 50 182 70Z" fill="${c}"/><rect x="114" y="62" width="72" height="13" rx="6" fill="#fff" stroke="#0002"/><circle cx="172" cy="38" r="8" fill="#fff"/>`,
        crown: '<polygon points="120,70 124,40 138,56 150,36 162,56 176,40 180,70" fill="#ffcf33" stroke="#c99700" stroke-width="2" stroke-linejoin="round"/>' })[s.hat] || '';
    }
    function figure(s) {
      let o = '';
      const ball = (i, cx, cy, r) => `<g class="${popIdx === i ? 'sn-pop' : ''}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.body}" stroke="#8fb0d0" stroke-width="3"/><ellipse cx="${cx - r * .35}" cy="${cy - r * .4}" rx="${r * .28}" ry="${r * .18}" fill="#fff" opacity=".7"/></g>`;
      if (s.balls >= 2 && s.arms === 'sticks') {
        o += '<path d="M110 168L60 128M72 138L58 148M72 138L66 122M190 168L240 128M228 138L242 148M228 138L234 122" stroke="#6b4423" stroke-width="5" stroke-linecap="round" fill="none"/>';
        if (s.gloves !== 'none') o += `<circle cx="58" cy="126" r="10" fill="${s.gloves}" stroke="#0003"/><circle cx="242" cy="126" r="10" fill="${s.gloves}" stroke="#0003"/>`;
      }
      if (s.balls >= 1) o += ball(0, 150, 250, 58);
      if (s.balls >= 2) o += ball(1, 150, 168, 44);
      if (s.balls >= 3) o += ball(2, 150, 100, 34);
      if (s.balls >= 2 && s.buttons) o += ({ 1: [168], 2: [158, 182], 3: [148, 168, 188] })[s.buttons].map(y => `<circle cx="150" cy="${y}" r="5.5" fill="${s.bcol}" stroke="#fff" stroke-width="1.5"/>`).join('');
      if (s.balls >= 3) {
        if (s.scarf !== 'none') o += `<path d="M116 126Q150 146 184 126L186 140Q150 160 114 140Z" fill="${s.scarf}" stroke="#0003"/><rect x="164" y="136" width="16" height="40" rx="4" fill="${s.scarf}" stroke="#0003" transform="rotate(-8 172 136)"/>`;
        o += BROWS[s.brows] + EYES[s.eyes] + NOSE[s.nose] + MOUTH[s.mouth] + (s.hat !== 'none' ? hatSvg(s) : '');
      }
      return o;
    }
    function scene(s, live) {
      const flakes = Array.from({ length: 14 }, (_, i) => `<circle class="sn-flake" cx="${(i * 23 + 10) % 300}" cy="-8" r="${2 + i % 3 * .6}" style="animation-delay:-${(i * .9).toFixed(1)}s;animation-duration:${5 + i % 4}s"/>`).join('');
      const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><polygon points="0,60 25,0 50,60" fill="#2f7d5b"/><polygon points="-6,90 25,25 56,90" fill="#38906a"/><polygon points="12,22 25,0 38,22" fill="#fff"/><polygon points="2,52 25,30 48,52 38,46 25,40 12,46" fill="#fff"/><rect x="21" y="88" width="9" height="14" fill="#6b4423"/></g>`;
      const st = s.st.map((t, i) => `${live && sel === i ? `<circle cx="${t.x}" cy="${t.y}" r="20" fill="none" stroke="#3a86ff" stroke-width="2" stroke-dasharray="4 3"/>` : ''}<text x="${t.x}" y="${t.y}" font-size="28" text-anchor="middle" dominant-baseline="central" ${live ? `data-st="${i}" tabindex="0" class="sn-st" aria-label="Sticker ${t.e}"` : ''}>${t.e}</text>`).join('');
      return `<defs><linearGradient id="snSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs><rect width="300" height="340" fill="url(#snSky)"/><circle cx="256" cy="38" r="20" fill="#fff6c9"/>${tree(12, 168, .9)}${tree(238, 178, .8)}${tree(-4, 200, .6)}<path d="M0 270Q80 250 150 266T300 260V340H0Z" fill="#fff"/><path d="M0 300Q100 285 300 300V340H0Z" fill="#dcecf9"/>${figure(s)}${st}${live && !ctx.reduce ? flakes : ''}`;
    }

    /* ---------- UI ---------- */
    const GROUPS = {
      face: [['eyes', 'Eyes', [['coal', '⚫ Coal'], ['big', '👀 Big'], ['happy', '😊 Happy'], ['sleepy', '😴 Sleepy']]], ['nose', 'Nose', [['carrot', '🥕 Carrot'], ['round', '🟠 Round'], ['none', 'None']]], ['mouth', 'Mouth', [['smile', '🙂 Smile'], ['dots', '⚫ Coal'], ['open', '😮 Open'], ['none', 'None']]], ['brows', 'Brows', [['none', 'None'], ['straight', 'Straight'], ['raised', 'Raised'], ['angry', 'Angry']]]],
      hat: [['hat', 'Hat', [['none', 'None'], ['top', '🎩 Top hat'], ['beanie', '🧢 Beanie'], ['santa', '🎅 Santa'], ['crown', '👑 Crown']]], ['hatC', 'Hat colour', cols.map(c => [c[0], c[1], c[0]])]],
      style: [['scarf', 'Scarf', [['none', 'None'], ...cols.map(c => [c[0], c[1], c[0]])]], ['buttons', 'Buttons', [[0, '0'], [1, '1'], [2, '2'], [3, '3']]], ['bcol', 'Button colour', cols.map(c => [c[0], c[1], c[0]])], ['arms', 'Arms', [['none', 'None'], ['sticks', '🌿 Sticks']]], ['gloves', 'Gloves', [['none', 'None'], ...cols.map(c => [c[0], c[1], c[0]])]], ['body', 'Snow tint', BODY.map((c, i) => [c, ['White', 'Ice', 'Rose', 'Cream'][i], c])]]
    };
    const TABS = [['build', '⛄ Build'], ['face', '😀 Face'], ['hat', '🎩 Hat'], ['style', '🧣 Style'], ['st', '✨ Stickers']];
    const GUIDE = ['Tap to roll the big bottom snowball!', 'Now roll the middle snowball!', 'Last one: roll the snowman’s head!', 'Wonderful! Now decorate your snowman.'];

    function build() {
      root.innerHTML = `<div class="sn"><div class="sn-goals" id="snG"></div><p class="ng-sub" id="snH" aria-live="polite"></p><div class="sn-scene"><svg id="snSvg" viewBox="0 0 300 340" role="img" aria-label="Your snowman scene"></svg></div><div class="sn-tabs" id="snT" role="tablist"></div><div class="sn-opts" id="snO"></div><div class="sn-act"><button class="ng-pill" data-a="undo" type="button" style="--p:#74c0fc">↶ Undo</button><button class="ng-pill" data-a="reset" type="button" style="--p:#ff8fab">Reset</button><button class="ng-pill" data-a="rand" type="button" style="--p:#b8a9ff">🎲 Random</button><button class="ng-pill" data-a="done" type="button" style="--p:#8ec91a">✔ Done</button></div></div>`;
      shown = false; paint();
    }
    function paint() {
      const svg = root.querySelector('#snSvg'); if (!svg) return;
      svg.innerHTML = scene(s, true);
      const g = root.querySelector('#snG');
      g.innerHTML = goals.length ? goals.map(x => `<span class="sn-goal ${x.ok(s) ? 'ok' : ''}">${x.ok(s) ? '✅' : '⬜'} ${x.t}</span>`).join('') : '';
      root.querySelector('#snH').textContent = s.balls < 3 ? (guided ? GUIDE[s.balls] : 'Roll three snowballs to build your snowman.') : (guided && !shown ? GUIDE[3] : free ? 'Free play: make it any way you like!' : 'Tap, drag and decorate. Press Done when you are happy!');
      root.querySelector('#snT').innerHTML = TABS.map(([k, l]) => `<button class="sn-tab" data-t="${k}" type="button" role="tab" aria-selected="${tab === k}" ${k !== 'build' && s.balls < 3 ? 'disabled' : ''}>${l}</button>`).join('');
      const o = root.querySelector('#snO');
      if (tab === 'build' || s.balls < 3) {
        o.innerHTML = s.balls < 3 ? `<button class="ng-pill sn-big" data-a="add" type="button" style="--p:#8fd3ff">⛄ Roll snowball (${s.balls}/3)</button>` : '<p class="ng-sub">All three snowballs are ready! Open the other tabs to decorate.</p>';
      } else if (tab === 'st') {
        o.innerHTML = `<div class="sn-grp"><b>Tap a sticker, then drag it (or select it and tap the scene).</b><div class="sn-row">${STK.map(e => `<button class="sn-o" data-s="${e}" type="button">${e}</button>`).join('')}<button class="sn-o" data-a="delst" type="button">🗑 Remove</button></div></div>`;
      } else {
        o.innerHTML = GROUPS[tab].map(([k, l, list]) => `<div class="sn-grp"><b>${l}</b><div class="sn-row">${list.map(([v, t, sw]) => `<button class="sn-o ${sw ? 'sw' : ''}" data-k="${k}" data-v="${v}" type="button" ${sw ? `style="--sw:${sw}" aria-label="${t}"` : ''} aria-pressed="${String(s[k]) === String(v)}">${sw ? '' : t}</button>`).join('')}</div></div>`).join('');
      }
    }
    const commit = () => { hist.push(JSON.stringify(s)); if (hist.length > 60) hist.shift(); };
    const randomize = () => {
      s.balls = 3; s.eyes = pick(Object.keys(EYES)); s.nose = pick(Object.keys(NOSE)); s.mouth = pick(Object.keys(MOUTH)); s.brows = pick(Object.keys(BROWS));
      s.hat = pick(['none', 'top', 'beanie', 'santa', 'crown']); s.hatC = pick(cols)[0]; s.scarf = pick(cols)[0]; s.buttons = rnd(4); s.bcol = pick(cols)[0];
      s.arms = pick(['none', 'sticks']); s.gloves = s.arms === 'sticks' ? pick(cols)[0] : 'none'; s.body = pick(BODY);
      s.st = Array.from({ length: rnd(3) }, () => ({ e: pick(STK), x: 30 + rnd(240), y: 30 + rnd(120) }));
    };

    function finish() {
      const met = goals.filter(x => x.ok(s)).length;
      const stars = !goals.length ? 3 : met === goals.length ? 3 : met >= goals.length / 2 ? 2 : 1;
      shown = true;
      root.innerHTML = `<div class="sn-done"><div class="sn-conf" aria-hidden="true">${ctx.reduce ? '' : Array.from({ length: 16 }, (_, i) => `<span style="left:${i * 6.4}%;animation-delay:${(i % 6) * .25}s">${['🎉', '❄️', '✨', '⭐'][i % 4]}</span>`).join('')}</div><h3>Your Snowman Is Ready!</h3><div class="sn-scene"><svg viewBox="0 0 300 340" role="img" aria-label="Your finished snowman">${scene(s, false)}</svg></div>${goals.length ? `<p class="ng-sub">Challenges completed: ${met}/${goals.length}</p>` : ''}<p class="ng-sub" id="snSaved" aria-live="polite"></p><div class="ng-choices"><button class="ng-pill" data-a="save" type="button" style="--p:#74c0fc">💾 Save</button><button class="ng-pill" data-a="another" type="button">➕ Create Another</button><button class="ng-pill" data-a="end" type="button" style="--p:#8ec91a">Finish</button></div></div>`;
      root._stars = stars; ctx.sfx('win');
    }

    root.addEventListener('click', e => {
      if (ctx.paused) return;
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.t) { tab = d.t; paint(); return; }
      if (d.k) { commit(); s[d.k] = d.k === 'buttons' ? +d.v : d.v; ctx.sfx('tap'); paint(); return; }
      if (d.s) { commit(); s.st.push({ e: d.s, x: 150 + (rnd(5) - 2) * 14, y: 40 + rnd(30) }); sel = s.st.length - 1; ctx.sfx('place'); paint(); return; }
      if (d.a === 'add') { commit(); s.balls++; popIdx = s.balls - 1; ctx.sfx('place'); if (s.balls === 3) tab = 'face'; paint(); }
      else if (d.a === 'undo') { if (hist.length) { s = JSON.parse(hist.pop()); sel = -1; paint(); } }
      else if (d.a === 'reset') { commit(); s = blank(); tab = 'build'; sel = -1; popIdx = -1; paint(); }
      else if (d.a === 'rand') { commit(); randomize(); tab = 'style'; sel = -1; popIdx = -1; ctx.sfx('ok'); paint(); }
      else if (d.a === 'delst') { if (s.st.length) { commit(); s.st.splice(sel >= 0 ? sel : s.st.length - 1, 1); sel = -1; paint(); } }
      else if (d.a === 'done') {
        if (s.balls < 3) { const h = root.querySelector('#snH'); h.textContent = 'Build all three snowballs first!'; ctx.sfx('bad'); return; }
        finish();
      }
      else if (d.a === 'save') {
        (window.NovaSavedSnowmen = window.NovaSavedSnowmen || []).push(JSON.stringify(s));
        root.querySelector('#snSaved').textContent = `Saved! You have ${window.NovaSavedSnowmen.length} snowman${window.NovaSavedSnowmen.length > 1 ? 'men' : ''} this session.`; ctx.sfx('ok');
      }
      else if (d.a === 'another') { s = blank(); hist = []; tab = 'build'; sel = -1; popIdx = -1; build(); }
      else if (d.a === 'end') ctx.result(root._stars || 3, 'You built a fantastic snowman. Come back to make another!');
    });

    /* drag / tap-to-place / keyboard for stickers */
    root.addEventListener('pointerdown', e => {
      const svg = root.querySelector('#snSvg'); if (!svg || !svg.contains(e.target) || ctx.paused) return;
      const t = e.target.closest('[data-st]');
      const pt = () => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      if (t) { sel = +t.dataset.st; commit(); dragging = true; svg.setPointerCapture(e.pointerId); paint(); }
      else if (sel >= 0 && s.st[sel]) { commit(); const q = pt(); s.st[sel].x = Math.round(q.x); s.st[sel].y = Math.round(q.y); ctx.sfx('place'); paint(); }
    });
    root.addEventListener('pointermove', e => {
      if (!dragging) return;
      const svg = root.querySelector('#snSvg'); const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      if (s.st[sel]) { s.st[sel].x = Math.max(10, Math.min(290, Math.round(q.x))); s.st[sel].y = Math.max(10, Math.min(330, Math.round(q.y))); paint(); }
    });
    const stop = () => { dragging = false; };
    root.addEventListener('pointerup', stop); root.addEventListener('pointercancel', stop);
    root.addEventListener('keydown', e => {
      const t = e.target.closest && e.target.closest('[data-st]'); if (!t) return;
      const i = +t.dataset.st, st = s.st[i]; if (!st) return;
      const mv = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
      if (mv) { e.preventDefault(); commit(); st.x += mv[0]; st.y += mv[1]; sel = i; paint(); const n = root.querySelector(`[data-st="${i}"]`); if (n) n.focus(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { commit(); s.st.splice(i, 1); sel = -1; paint(); }
    });
    build();
  }
};