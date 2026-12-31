const E = require('./letme-engine.js');
let pass = 0, fail = 0;
const test = (name, ok) => ok ? pass++ : (fail++, console.error('FAIL:', name));

// 1. Level 1 tutorial flow
const S1 = E.create(1);
test('level 1 starts dry and in playing status', S1.status === 'playing' && S1.flowersWatered === 0 && S1.flowersTotal === 2);
const r1 = E.interact(S1, 6, 3);
test('digging lower sand waters lower flower and adds sand to bag', r1.ok && S1.sandBag === 1 && S1.flowersWatered === 1);
const r2 = E.interact(S1, 3, 3);
test('digging upper sand wins level 1', r2.ok && S1.status === 'won' && S1.flowersWatered === 2);

// 2. Undo restores previous water state
const S2 = E.create(2);
E.interact(S2, 1, 3); // floods unprotected gnome
test('unprotected gnome triggers failed state', S2.status === 'failed' && S2.gnomesWet > 0);
test('undo restores safe state', E.undo(S2) === true && S2.status === 'playing' && S2.gnomesWet === 0);

// 3. Verify all 8 levels are solvable via BFS state solver!
function isLevelSolvable(lvlId) {
  const start = E.create(lvlId);
  const visited = new Set();
  const q = [{ grid: start.grid, sandBag: start.sandBag }];
  const key = st => st.sandBag + '|' + st.grid.map(r => r.join('')).join('');
  visited.add(key(q[0]));
  let steps = 0;

  while (q.length && steps++ < 4000) {
    const cur = q.shift();
    for (let r = 0; r < E.ROWS; r++) {
      for (let c = 0; c < E.COLS; c++) {
        const ch = cur.grid[r][c];
        if (ch !== 'S' && ch !== 'V' && ch !== 'O' && !(ch === '.' && cur.sandBag > 0)) continue;
        const sim = E.create(lvlId);
        sim.grid = cur.grid.map(row => row.slice());
        sim.sandBag = cur.sandBag;
        E.recomputeFlow(sim);
        const res = E.interact(sim, r, c);
        if (!res.ok) continue;
        if (sim.status === 'won') return true;
        if (sim.status === 'failed') continue;
        const k = key({ grid: sim.grid, sandBag: sim.sandBag });
        if (!visited.has(k)) { visited.add(k); q.push({ grid: sim.grid, sandBag: sim.sandBag }); }
      }
    }
  }
  return false;
}

for (let id = 1; id <= E.LEVELS.length; id++) {
  test(`Level ${id} (${E.LEVELS[id - 1].title}) has a verified winning solution`, isLevelSolvable(id));
}

console.log(`letme_grow engine tests: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);