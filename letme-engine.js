/* Let Me Grow Engine: deterministic 7x9 water-flow puzzle + real BFS Hint solver. */
(function (root) {
  'use strict';

  var ROWS = 9, COLS = 7;
  var LEVELS = [
    {
      id: 1, title: 'First Streams',
      tutorialSteps: [
        { r: 6, c: 3, msg: 'Step 1: Hover or tap this Sand Block to dig a water path!' },
        { r: 3, c: 3, msg: 'Step 2: Now dig the upper Sand Block to water the second flower!' }
      ],
      grid: ['#######','#....F#','#.....#','##SSS##','#F....#','#.....#','##SSS##','#WWWWW#','#######']
    },
    { id: 2, title: 'Protect the Gnome',     grid: ['#######','#WWS.S#','###.###','#..F..#','#.#.#.#','#.#.#.#','#F#.#G#','#.....#','#######'] },
    { id: 3, title: 'Garden Valve',          grid: ['#######','#WWV..#','###.###','#F....#','####.##','#S..F.#','####.##','#...G.#','#######'] },
    { id: 4, title: 'Twin Valves',           grid: ['#######','#..F..#','###V###','#WW.WW#','###V###','##S..##','#F.#.G#','#S.#..#','#######'] },
    { id: 5, title: 'Red Underground Pipe',  grid: ['#######','#WWS.P#','#######','#.....#','#..P..#','#.#.#.#','#F#.#G#','#...S.#','#######'] },
    { id: 6, title: 'Valves & Pipes',        grid: ['#######','#WWV.F#','###.###','#P.S.G#','#######','#..P..#','#.F#..#','#S.#.F#','#######'] },
    { id: 7, title: 'Three Flowers',         grid: ['#######','#WWV..#','###.###','#F...F#','#.#.#.#','#G#.#G#','#S#.#S#','#..F..#','#######'] },
    { id: 8, title: 'Grand Master Garden',   grid: ['#######','#WWS.P#','###V###','#F...F#','#.#.#.#','#G#P#G#','###.###','#S.F.S#','#######'] }
  ];

  function create(levelNum) {
    var idx = Math.max(0, Math.min(LEVELS.length - 1, (levelNum || 1) - 1));
    var def = LEVELS[idx];
    var S = {
      level: def.id, title: def.title, tutorialSteps: def.tutorialSteps || null,
      grid: def.grid.map(function (row) { return row.split(''); }),
      water: [], sandBag: 0, moves: 0, elapsed: 0,
      flowersTotal: 0, flowersWatered: 0, gnomesSafe: 0, gnomesWet: 0,
      paused: false, status: 'playing', undoStack: []
    };
    recomputeFlow(S);
    return S;
  }

  function isPassable(ch) { return ch === '.' || ch === 'W' || ch === 'O' || ch === 'F' || ch === 'G' || ch === 'P'; }

  function recomputeFlow(S) {
    var w = [];
    for (var r = 0; r < ROWS; r++) w.push(new Array(COLS).fill(false));
    var q = [], pipes = [], flowers = 0, watered = 0, gnomes = 0, wet = 0;
    for (var rr = 0; rr < ROWS; rr++) {
      for (var cc = 0; cc < COLS; cc++) {
        var ch = S.grid[rr][cc];
        if (ch === 'W') { w[rr][cc] = true; q.push([rr, cc]); }
        else if (ch === 'P') pipes.push([rr, cc]);
        else if (ch === 'F') flowers++;
        else if (ch === 'G') gnomes++;
      }
    }
    var pipesTriggered = false, dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    while (q.length) {
      var cur = q.shift(), cr = cur[0], cc2 = cur[1];
      if (S.grid[cr][cc2] === 'P' && !pipesTriggered) {
        pipesTriggered = true;
        for (var p = 0; p < pipes.length; p++) {
          var pr = pipes[p][0], pc = pipes[p][1];
          if (!w[pr][pc]) { w[pr][pc] = true; q.push([pr, pc]); }
        }
      }
      for (var d = 0; d < 4; d++) {
        var nr = cr + dirs[d][0], nc = cc2 + dirs[d][1];
        if (nr < 0 || nc < 0 || nr >= ROWS || nc >= COLS || w[nr][nc]) continue;
        if (isPassable(S.grid[nr][nc])) { w[nr][nc] = true; q.push([nr, nc]); }
      }
    }
    for (var r2 = 0; r2 < ROWS; r2++) {
      for (var c2 = 0; c2 < COLS; c2++) {
        if (S.grid[r2][c2] === 'F' && w[r2][c2]) watered++;
        if (S.grid[r2][c2] === 'G' && w[r2][c2]) wet++;
      }
    }
    S.water = w; S.flowersTotal = flowers; S.flowersWatered = watered;
    S.gnomesWet = wet; S.gnomesSafe = gnomes - wet;
    if (wet > 0) S.status = 'failed';
    else if (flowers > 0 && watered === flowers) S.status = 'won';
    else S.status = 'playing';
  }

  function snapshot(S) { return JSON.stringify({ grid: S.grid, sandBag: S.sandBag, moves: S.moves }); }

  function interact(S, r, c) {
    if (S.paused || S.status !== 'playing' || r < 0 || c < 0 || r >= ROWS || c >= COLS) return { ok: false };
    var ch = S.grid[r][c], action = null;
    if (ch === 'S') {
      S.undoStack.push(snapshot(S)); S.grid[r][c] = '.'; S.sandBag += 1; S.moves += 1; action = 'dig';
    } else if (ch === '.' && !S.water[r][c] && S.sandBag > 0) {
      S.undoStack.push(snapshot(S)); S.grid[r][c] = 'S'; S.sandBag -= 1; S.moves += 1; action = 'place';
    } else if (ch === 'V' || ch === 'O') {
      S.undoStack.push(snapshot(S)); S.grid[r][c] = ch === 'V' ? 'O' : 'V'; S.moves += 1; action = ch === 'V' ? 'valveOpen' : 'valveClose';
    } else return { ok: false };

    var prevW = S.flowersWatered;
    recomputeFlow(S);
    return { ok: true, action: action, newlyWatered: S.flowersWatered > prevW, status: S.status };
  }

  function undo(S) {
    if (S.paused || !S.undoStack.length) return false;
    var snap = JSON.parse(S.undoStack.pop());
    S.grid = snap.grid; S.sandBag = snap.sandBag; S.moves = snap.moves;
    recomputeFlow(S);
    return true;
  }

  function findNextHint(S) {
    if (!S || S.status !== 'playing') return null;
    var key = function (g, bag) { return bag + '|' + g.map(function (r) { return r.join(''); }).join(''); };
    var seen = {}, q = [{ grid: S.grid.map(function (r) { return r.slice(); }), sandBag: S.sandBag, first: null }];
    seen[key(q[0].grid, q[0].sandBag)] = true;
    var steps = 0;
    while (q.length && steps++ < 2500) {
      var cur = q.shift();
      var simBase = { grid: cur.grid.map(function (r) { return r.slice(); }), sandBag: cur.sandBag, moves: 0, undoStack: [], paused: false, status: 'playing' };
      recomputeFlow(simBase);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var ch = cur.grid[r][c];
          if (ch !== 'S' && ch !== 'V' && ch !== 'O' && !(ch === '.' && !simBase.water[r][c] && cur.sandBag > 0)) continue;
          var sim = { grid: cur.grid.map(function (row) { return row.slice(); }), sandBag: cur.sandBag, moves: 0, undoStack: [], paused: false, status: 'playing' };
          recomputeFlow(sim);
          var res = interact(sim, r, c);
          if (!res.ok || sim.status === 'failed') continue;
          var move = cur.first || { r: r, c: c, action: res.action };
          if (sim.status === 'won') {
            var msgs = {
              dig: 'Hint: Click this Sand Block to dig it up!',
              place: 'Hint: Click this green box to place a Sand Block and keep the Gnome dry!',
              valveOpen: 'Hint: Click this Grey Valve to turn it OPEN!',
              valveClose: 'Hint: Click this Valve to turn it CLOSED!'
            };
            return { r: move.r, c: move.c, action: move.action, msg: msgs[move.action] || 'Hint: Click here!' };
          }
          var k = key(sim.grid, sim.sandBag);
          if (!seen[k]) { seen[k] = true; q.push({ grid: sim.grid, sandBag: sim.sandBag, first: move }); }
        }
      }
    }
    return { deadEnd: true, msg: 'No winning path from here — click Undo or Restart to try again!' };
  }

  var api = {
    ROWS: ROWS, COLS: COLS, LEVELS: LEVELS,
    create: create, interact: interact, undo: undo, recomputeFlow: recomputeFlow, findNextHint: findNextHint
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LMGEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);