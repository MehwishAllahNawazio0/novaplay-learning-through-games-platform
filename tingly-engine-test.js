const E = require('./tingly-engine.js');
let pass = 0, fail = 0;
const test = (name, ok) => ok ? pass++ : (fail++, console.error('FAIL:', name));

const S1 = E.create(1, 2);
test('creates non-empty board', E.countBubbles(S1) > 20);
test('queued colors belong to active board colors', E.activeColors(S1).includes(S1.curColor) && E.activeColors(S1).includes(S1.nextColor));
test('clamps aiming angles cleanly', E.clampAngle(0.5) < 0 && E.clampAngle(-Math.PI) > -Math.PI);
test('aim trace returns valid path', E.traceAim(S1, -Math.PI / 4).length >= 2);

const S2 = E.create(1, 2);
for (let r = 0; r < E.MAX_ROWS; r++) S2.grid[r].fill(-1);
S2.grid[0][2] = 0; S2.grid[0][3] = 0; S2.grid[0][4] = 1;
test('2 connected bubbles do not qualify for 3+ match', E.connectedSameColor(S2, 0, 2, 0).length === 2);
S2.grid[0][1] = 0;
test('3 connected bubbles qualify for match', E.connectedSameColor(S2, 0, 2, 0).length === 3);

const S3 = E.create(1, 2);
for (let r = 0; r < E.MAX_ROWS; r++) S3.grid[r].fill(-1);
S3.grid[0][0] = 1;
S3.grid[3][3] = 2; S3.grid[3][4] = 2;
test('detects disconnected floating bubbles', E.findUnsupported(S3).length === 2);

const S4 = E.create(1, 2);
test('swap works when idle', E.swap(S4) === true);
test('shoot launches projectile', E.shoot(S4, -0.35) === true && S4.shot !== null);
test('cannot swap during active shot', E.swap(S4) === false);

let bounced = false, attached = false;
for (let i = 0; i < 300; i++) {
  const ev = E.tick(S4, 0.016);
  if (ev.some(e => e.t === 'bounce')) bounced = true;
  if (ev.some(e => e.t === 'attach')) { attached = true; break; }
}
test('wall bounce works', bounced);
test('collision attaches projectile to grid', attached && S4.shot === null);

const S5 = E.create(1, 2);
const prevShift = S5.rowShift;
E.descendRow(S5);
test('descendRow toggles rowShift & resets misses', S5.rowShift !== prevShift && S5.missesLeft === E.MAX_MISSES);

const S6 = E.create(1, 2);
S6.grid[E.DANGER_ROW][0] = 0;
E.descendRow(S6);
test('game over triggers when bubbles reach danger row', S6.over === true);

console.log(`tingly engine tests: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);