NovaGames['memory-match'] = {
  start(root, { grade, level }, ctx) {
    const items = [['🐶','Dog'],['🐱','Cat'],['🐸','Frog'],['🦁','Lion'],['🐘','Elephant'],['🐼','Panda'],['🦊','Fox'],['🐵','Monkey'],['🐧','Penguin'],['🐢','Turtle'],['🦋','Butterfly'],['🐙','Octopus']];
    const pairs = { easy: 6, medium: 8, hard: 12 }[level.id];
    const cols = pairs === 6 ? 4 : pairs === 8 ? 4 : 6;
    const picked = items.sort(() => Math.random() - .5).slice(0, pairs);
    const matchWord = grade >= 3;
    const deck = picked.flatMap(([e, n], i) => [{ k: i, t: e }, { k: i, t: matchWord ? n : e, w: matchWord }]).sort(() => Math.random() - .5);
    let open = [], moves = 0, found = 0, lock = false;
    root.innerHTML = `<div class="ng-hud"><span>Moves: <b id="mm">0</b></span><span>Pairs: <b id="mp">0</b>/${pairs}</span></div><div class="ng-mem" style="--cols:${cols}">${deck.map((c, i) => `<button class="ng-tile" data-i="${i}" aria-label="Card ${i + 1}"><div class="ng-in"><span class="ng-f">⭐</span><span class="ng-b">${c.t}</span></div></button>`).join('')}</div>`;
    const tiles = [...root.querySelectorAll('.ng-tile')];
    root.querySelector('.ng-mem').addEventListener('click', e => {
      const t = e.target.closest('.ng-tile');
      if (!t || lock || t.classList.contains('on')) return;
      t.classList.add('on'); open.push(t);
      if (open.length < 2) return;
      moves++; root.querySelector('#mm').textContent = moves;
      const [a, b] = open;
      if (deck[a.dataset.i].k === deck[b.dataset.i].k) {
        a.classList.add('done'); b.classList.add('done'); open = []; found++;
        root.querySelector('#mp').textContent = found;
        if (found === pairs) setTimeout(() => ctx.result(moves <= pairs * 1.5 ? 3 : moves <= pairs * 2.2 ? 2 : 1, `You matched all ${pairs} pairs in ${moves} moves.`), 600);
      } else {
        lock = true;
        setTimeout(() => { a.classList.remove('on'); b.classList.remove('on'); open = []; lock = false; }, 800);
      }
    });
  }
};