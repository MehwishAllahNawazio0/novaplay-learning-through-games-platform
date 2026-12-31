(() => {
  const { games, levels } = window.NovaData;
  const grid = document.getElementById('gamesGrid');
  const modal = document.getElementById('ngModal');
  const body = document.getElementById('ngBody');
  const title = document.getElementById('ngTitle');
  let state = {}, lastFocus = null;

  grid.innerHTML = games.map(g => `<button class="ng-card" data-id="${g.id}" type="button"><span class="ng-free">FREE</span><span class="ng-thumb" style="--c1:${g.c1};--c2:${g.c2}"><span class="ng-emoji">${g.emoji}</span>${g.ready ? '' : '<span class="ng-soon">Coming Soon</span>'}</span><span class="ng-name">${g.title}</span><span class="ng-meta">Grades ${g.grades[0]} – ${g.grades[1]}<i class="fa-solid fa-gamepad" aria-hidden="true"></i></span></button>`).join('');

  const open = () => { modal.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { modal.hidden = true; body.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  const pills = (items, key) => `<div class="ng-choices">${items.map(i => `<button class="ng-pill" type="button" data-${key}="${i.id}" style="--p:${i.color || '#ffb703'}">${i.label}</button>`).join('')}</div>`;

  function stepGrade() {
    const g = state.game, list = [];
    for (let i = g.grades[0]; i <= g.grades[1]; i++) list.push({ id: i, label: 'Grade ' + i });
    title.textContent = g.title;
    body.innerHTML = `<p class="ng-sub">Choose your grade</p>${pills(list, 'grade')}`;
  }
  function stepLevel() {
    body.innerHTML = `<p class="ng-sub">Grade ${state.grade}: choose your level</p>${pills(levels, 'level')}`;
  }
  function play() {
    const engine = NovaGames[state.game.id];
    engine.start(body, { grade: state.grade, level: state.level }, {
      result(stars, text) {
        body.innerHTML = `<div class="ng-stars" aria-label="${stars} stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p class="ng-sub">${text}</p><div class="ng-choices"><button class="ng-pill" data-act="again" type="button">Play again</button><button class="ng-pill" data-act="level" type="button" style="--p:#74c0fc">Change level</button></div>`;
      }
    });
  }

  grid.addEventListener('click', e => {
    const card = e.target.closest('.ng-card'); if (!card) return;
    lastFocus = card;
    state = { game: games.find(g => g.id === card.dataset.id) };
    open();
    if (!state.game.ready) {
      title.textContent = state.game.title;
      body.innerHTML = '<p class="ng-sub">This game is coming soon. Try Memory Match Stars or Math Rocket Race.</p>';
    } else stepGrade();
  });

  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.grade) { state.grade = +b.dataset.grade; stepLevel(); }
    else if (b.dataset.level) { state.level = levels.find(l => l.id === b.dataset.level); play(); }
    else if (b.dataset.act === 'again') play();
    else if (b.dataset.act === 'level') stepLevel();
  });

  document.getElementById('ngClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
})();