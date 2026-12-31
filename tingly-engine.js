/* Tingly Bubble Shooter Engine: pure staggered hex grid, raycast aiming, collision, BFS match & floating drops. */
(function (root) {
  'use strict';

  var W = 440, H = 580, R = 20, D = 40;
  var ROW_H = R * Math.sqrt(3);
  var TOP_PAD = 12;
  var DANGER_ROW = 11;
  var MAX_ROWS = 13;
  var COLS = 11;
  var SPEED = 800;
  var MAX_MISSES = 5;

  var PALETTE = [
    { id: 0, name: 'Red',    c1: '#ff7b89', c2: '#e11d48', sym: '●' },
    { id: 1, name: 'Blue',   c1: '#60a5fa', c2: '#1d4ed8', sym: '▲' },
    { id: 2, name: 'Yellow', c1: '#fde047', c2: '#ea580c', sym: '★' },
    { id: 3, name: 'Green',  c1: '#86efac', c2: '#16a34a', sym: '■' },
    { id: 4, name: 'Purple', c1: '#e9d5ff', c2: '#9333ea', sym: '◆' },
    { id: 5, name: 'Cyan',   c1: '#67e8f9', c2: '#0284c7', sym: '✚' }
  ];

  function isShifted(S, r) { return ((r + (S.rowShift || 0)) % 2) === 1; }
  function maxCols(S, r) { return isShifted(S, r) ? COLS - 1 : COLS; }
  function cellCenter(S, r, c) {
    return { x: R + (isShifted(S, r) ? R : 0) + c * D, y: TOP_PAD + R + r * ROW_H };
  }
  function dangerY() { return TOP_PAD + DANGER_ROW * ROW_H + R * 0.45; }
  function cannonPos() { return { x: W / 2, y: H - 40 }; }

  function emptyGrid() {
    var g = [];
    for (var r = 0; r < MAX_ROWS; r++) g.push(new Array(COLS).fill(-1));
    return g;
  }

  function neighbors(S, r, c) {
    var s = isShifted(S, r) ? 1 : 0;
    var dirs = s === 0
      ? [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]
      : [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]];
    var res = [];
    for (var i = 0; i < dirs.length; i++) {
      var nr = r + dirs[i][0], nc = c + dirs[i][1];
      if (nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < maxCols(S, nr)) res.push([nr, nc]);
    }
    return res;
  }

  function activeColors(S) {
    var seen = {}, list = [];
    for (var r = 0; r < MAX_ROWS; r++) {
      var mc = maxCols(S, r);
      for (var c = 0; c < mc; c++) {
        var v = S.grid[r][c];
        if (v >= 0 && !seen[v]) { seen[v] = true; list.push(v); }
      }
    }
    return list;
  }

  function pickColor(S) {
    var act = activeColors(S);
    if (act.length) return act[Math.floor(Math.random() * act.length)];
    return Math.floor(Math.random() * S.numColors);
  }

  function countBubbles(S) {
    var n = 0;
    for (var r = 0; r < MAX_ROWS; r++) {
      var mc = maxCols(S, r);
      for (var c = 0; c < mc; c++) if (S.grid[r][c] >= 0) n++;
    }
    return n;
  }

  function create(level, gradeTier) {
    var lvl = Math.max(1, level || 1);
    var tier = gradeTier || 2;
    // Stage 1 starts with 3 vibrant colors (like the Poki screenshot), scaling up cleanly
    var numColors = lvl === 1 ? 3 : Math.min(PALETTE.length, (tier <= 1 ? 4 : 5) + (lvl >= 4 ? 1 : 0));
    var startRows = Math.min(7, 5 + Math.floor((lvl - 1) / 2));

    var S = {
      level: lvl, gradeTier: tier, numColors: numColors, rowShift: 0,
      grid: emptyGrid(), curColor: 0, nextColor: 0, shot: null,
      score: 0, streak: 0, maxStreak: 0, popped: 0, dropped: 0,
      shotsFired: 0, matchesCount: 0, missesLeft: MAX_MISSES,
      totalTime: 0, paused: false, over: false, stageCleared: false
    };

    for (var r = 0; r < startRows; r++) {
      var mc = maxCols(S, r);
      for (var c = 0; c < mc; c++) {
        S.grid[r][c] = Math.floor(Math.random() * numColors);
      }
    }
    S.curColor = pickColor(S);
    S.nextColor = pickColor(S);
    return S;
  }

  function clampAngle(ang) { return Math.max(-Math.PI + 0.17, Math.min(-0.17, ang)); }

  function traceAim(S, angle) {
    var a = clampAngle(angle), cp = cannonPos();
    var x = cp.x, y = cp.y, vx = Math.cos(a), vy = Math.sin(a);
    var pts = [{ x: x, y: y }], step = 6;
    for (var i = 0; i < 160; i++) {
      x += vx * step; y += vy * step;
      if (x < R) { x = 2 * R - x; vx = Math.abs(vx); pts.push({ x: x, y: y }); }
      else if (x > W - R) { x = 2 * (W - R) - x; vx = -Math.abs(vx); pts.push({ x: x, y: y }); }
      if (y <= TOP_PAD + R) { pts.push({ x: x, y: TOP_PAD + R }); break; }
      var hit = false;
      for (var r = 0; r < MAX_ROWS && !hit; r++) {
        var mc = maxCols(S, r);
        for (var c = 0; c < mc; c++) {
          if (S.grid[r][c] < 0) continue;
          var p = cellCenter(S, r, c), dx = x - p.x, dy = y - p.y;
          if (dx * dx + dy * dy <= (R * 1.85) * (R * 1.85)) { hit = true; break; }
        }
      }
      if (hit) { pts.push({ x: x, y: y }); break; }
    }
    if (pts.length === 1) pts.push({ x: x, y: y });
    return pts;
  }

  function shoot(S, angle) {
    if (S.over || S.paused || S.stageCleared || S.shot) return false;
    var a = clampAngle(angle), cp = cannonPos();
    S.shot = { x: cp.x, y: cp.y, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED, color: S.curColor };
    S.shotsFired++;
    S.curColor = S.nextColor;
    S.nextColor = pickColor(S);
    return true;
  }

  function swap(S) {
    if (S.over || S.paused || S.stageCleared || S.shot) return false;
    var tmp = S.curColor; S.curColor = S.nextColor; S.nextColor = tmp;
    return true;
  }

  function findSnapCell(S, x, y) {
    var best = null, bestD2 = Infinity;
    for (var r = 0; r < MAX_ROWS; r++) {
      var mc = maxCols(S, r);
      for (var c = 0; c < mc; c++) {
        if (S.grid[r][c] >= 0) continue;
        var valid = r === 0;
        if (!valid) {
          var nb = neighbors(S, r, c);
          for (var i = 0; i < nb.length; i++) if (S.grid[nb[i][0]][nb[i][1]] >= 0) { valid = true; break; }
        }
        if (!valid) continue;
        var p = cellCenter(S, r, c), d2 = (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y);
        if (d2 < bestD2) { bestD2 = d2; best = { r: r, c: c }; }
      }
    }
    return best;
  }

  function connectedSameColor(S, sr, sc, color) {
    var q = [[sr, sc]], seen = {}, group = [];
    seen[sr + ',' + sc] = true;
    while (q.length) {
      var cur = q.shift(); group.push(cur);
      var nb = neighbors(S, cur[0], cur[1]);
      for (var i = 0; i < nb.length; i++) {
        var nr = nb[i][0], nc = nb[i][1], k = nr + ',' + nc;
        if (!seen[k] && S.grid[nr][nc] === color) { seen[k] = true; q.push([nr, nc]); }
      }
    }
    return group;
  }

  function findUnsupported(S) {
    var q = [], seen = {}, mc0 = maxCols(S, 0);
    for (var c = 0; c < mc0; c++) if (S.grid[0][c] >= 0) { seen['0,' + c] = true; q.push([0, c]); }
    while (q.length) {
      var cur = q.shift(), nb = neighbors(S, cur[0], cur[1]);
      for (var i = 0; i < nb.length; i++) {
        var nr = nb[i][0], nc = nb[i][1], k = nr + ',' + nc;
        if (!seen[k] && S.grid[nr][nc] >= 0) { seen[k] = true; q.push([nr, nc]); }
      }
    }
    var floating = [];
    for (var r = 0; r < MAX_ROWS; r++) {
      var mc = maxCols(S, r);
      for (var cc = 0; cc < mc; cc++) if (S.grid[r][cc] >= 0 && !seen[r + ',' + cc]) floating.push([r, cc]);
    }
    return floating;
  }

  function checkDangerOver(S) {
    for (var r = DANGER_ROW; r < MAX_ROWS; r++) {
      var mc = maxCols(S, r);
      for (var c = 0; c < mc; c++) if (S.grid[r][c] >= 0) { S.over = true; return true; }
    }
    return false;
  }

  function descendRow(S) {
    for (var r = MAX_ROWS - 1; r >= 1; r--) S.grid[r] = S.grid[r - 1].slice();
    S.rowShift = (S.rowShift + 1) % 2;
    var row0 = new Array(COLS).fill(-1), mc0 = maxCols(S, 0), act = activeColors(S);
    for (var c = 0; c < mc0; c++) {
      row0[c] = act.length ? act[Math.floor(Math.random() * act.length)] : Math.floor(Math.random() * S.numColors);
    }
    S.grid[0] = row0;
    S.missesLeft = MAX_MISSES;
    checkDangerOver(S);
  }

  function attachAndResolve(S, x, y, color) {
    var ev = [], cell = findSnapCell(S, x, y);
    if (!cell) { S.over = true; ev.push({ t: 'over' }); return ev; }
    S.grid[cell.r][cell.c] = color;
    ev.push({ t: 'attach', r: cell.r, c: cell.c, color: color });

    var group = connectedSameColor(S, cell.r, cell.c, color);
    if (group.length >= 3) {
      var poppedCells = [];
      group.forEach(function (rc) {
        var col = S.grid[rc[0]][rc[1]], pt = cellCenter(S, rc[0], rc[1]);
        poppedCells.push({ r: rc[0], c: rc[1], x: pt.x, y: pt.y, color: col });
        S.grid[rc[0]][rc[1]] = -1;
      });
      S.streak++; if (S.streak > S.maxStreak) S.maxStreak = S.streak;
      S.matchesCount++; S.popped += poppedCells.length;
      var pts = poppedCells.length * 10 + Math.max(0, poppedCells.length - 3) * 15 + (S.streak - 1) * 10;

      var dropped = findUnsupported(S), droppedCells = [];
      dropped.forEach(function (rc) {
        var col = S.grid[rc[0]][rc[1]], pt = cellCenter(S, rc[0], rc[1]);
        droppedCells.push({ r: rc[0], c: rc[1], x: pt.x, y: pt.y, color: col });
        S.grid[rc[0]][rc[1]] = -1;
      });
      if (droppedCells.length) { S.dropped += droppedCells.length; pts += droppedCells.length * 20; }
      S.score += pts;
      ev.push({ t: 'pop', cells: poppedCells, dropped: droppedCells, pts: pts, streak: S.streak });

      if (countBubbles(S) === 0) {
        var bonus = 250 * S.level;
        S.score += bonus; S.stageCleared = true;
        ev.push({ t: 'clear', bonus: bonus, level: S.level });
        return ev;
      }
      var act = activeColors(S);
      if (act.length && act.indexOf(S.curColor) === -1) S.curColor = pickColor(S);
      if (act.length && act.indexOf(S.nextColor) === -1) S.nextColor = pickColor(S);
    } else {
      S.streak = 0; S.missesLeft--;
      if (S.missesLeft <= 0) {
        descendRow(S); ev.push({ t: 'descend' });
        if (S.over) ev.push({ t: 'over' });
      }
    }
    if (!S.over && checkDangerOver(S)) ev.push({ t: 'over' });
    return ev;
  }

  function tick(S, dt) {
    var ev = [];
    if (S.over || S.paused || S.stageCleared) return ev;
    dt = Math.min(Math.max(dt || 0, 0), 0.05);
    S.totalTime += dt;
    if (!S.shot) return ev;

    var subSteps = 5, subDt = dt / subSteps;
    for (var s = 0; s < subSteps; s++) {
      var sh = S.shot; if (!sh) break;
      sh.x += sh.vx * subDt; sh.y += sh.vy * subDt;
      if (sh.x < R) { sh.x = 2 * R - sh.x; sh.vx = Math.abs(sh.vx); ev.push({ t: 'bounce', x: R, y: sh.y }); }
      else if (sh.x > W - R) { sh.x = 2 * (W - R) - sh.x; sh.vx = -Math.abs(sh.vx); ev.push({ t: 'bounce', x: W - R, y: sh.y }); }

      var collided = sh.y <= TOP_PAD + R;
      if (!collided) {
        for (var r = 0; r < MAX_ROWS && !collided; r++) {
          var mc = maxCols(S, r);
          for (var c = 0; c < mc; c++) {
            if (S.grid[r][c] < 0) continue;
            var p = cellCenter(S, r, c), dx = sh.x - p.x, dy = sh.y - p.y;
            if (dx * dx + dy * dy <= (R * 1.82) * (R * 1.82)) { collided = true; break; }
          }
        }
      }
      if (collided) {
        var cx = sh.x, cy = Math.max(TOP_PAD + R, sh.y), col = sh.color;
        S.shot = null;
        var resEv = attachAndResolve(S, cx, cy, col);
        for (var i = 0; i < resEv.length; i++) ev.push(resEv[i]);
        break;
      }
    }
    return ev;
  }

  var api = {
    W: W, H: H, R: R, D: D, ROW_H: ROW_H, TOP_PAD: TOP_PAD, DANGER_ROW: DANGER_ROW,
    MAX_ROWS: MAX_ROWS, COLS: COLS, MAX_MISSES: MAX_MISSES, PALETTE: PALETTE,
    isShifted: isShifted, maxCols: maxCols, cellCenter: cellCenter, dangerY: dangerY,
    cannonPos: cannonPos, neighbors: neighbors, activeColors: activeColors, countBubbles: countBubbles,
    create: create, clampAngle: clampAngle, traceAim: traceAim, shoot: shoot, swap: swap,
    tick: tick, connectedSameColor: connectedSameColor, findUnsupported: findUnsupported, descendRow: descendRow
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TBEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);