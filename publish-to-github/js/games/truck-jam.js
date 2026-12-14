(function (Tudi) {
  'use strict';

  /* PUZZLES_START
     22 boards, BFS-checked. Bands: easy L1–2, mid L3–5, hard L6–8, expert L9–10.
     Each slide of any distance counts as one move, matching play. */
  var PUZZLES = [
    { id: 'easy-1', band: 'easy', size: 5, optimal: 2, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 4, len: 2 }
    ] },
    { id: 'easy-2', band: 'easy', size: 5, optimal: 3, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'h', r: 4, c: 0, len: 2 },
      { type: 'van', dir: 'h', r: 3, c: 2, len: 2 }
    ] },
    { id: 'easy-3', band: 'easy', size: 5, optimal: 3, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'h', r: 3, c: 2, len: 2 }
    ] },
    { id: 'easy-4', band: 'easy', size: 5, optimal: 2, vehicles: [
      { type: 'truck', dir: 'h', r: 2, c: 0, len: 2 },
      { type: 'trailer', dir: 'h', r: 4, c: 1, len: 3 },
      { type: 'trailer', dir: 'h', r: 3, c: 0, len: 3 },
      { type: 'van', dir: 'v', r: 1, c: 3, len: 2 }
    ] },
    { id: 'easy-5', band: 'easy', size: 5, optimal: 3, vehicles: [
      { type: 'truck', dir: 'h', r: 4, c: 0, len: 2 },
      { type: 'trailer', dir: 'h', r: 2, c: 1, len: 3 },
      { type: 'van', dir: 'v', r: 3, c: 3, len: 2 }
    ] },
    { id: 'easy-6', band: 'easy', size: 6, optimal: 2, vehicles: [
      { type: 'truck', dir: 'h', r: 4, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 5, len: 2 },
      { type: 'van', dir: 'h', r: 3, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 4, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 0, len: 2 },
      { type: 'van', dir: 'h', r: 5, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 2, c: 3, len: 2 }
    ] },
    { id: 'mid-1', band: 'mid', size: 5, optimal: 5, vehicles: [
      { type: 'truck', dir: 'h', r: 3, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 4, len: 2 },
      { type: 'van', dir: 'h', r: 0, c: 1, len: 2 },
      { type: 'trailer', dir: 'h', r: 1, c: 2, len: 3 },
      { type: 'van', dir: 'v', r: 1, c: 1, len: 2 }
    ] },
    { id: 'mid-2', band: 'mid', size: 6, optimal: 5, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 1, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'mid-3', band: 'mid', size: 6, optimal: 8, vehicles: [
      { type: 'truck', dir: 'h', r: 4, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 1, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'mid-4', band: 'mid', size: 6, optimal: 8, vehicles: [
      { type: 'truck', dir: 'h', r: 3, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 2, len: 2 },
      { type: 'van', dir: 'h', r: 2, c: 0, len: 2 },
      { type: 'trailer', dir: 'h', r: 0, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 4, len: 3 },
      { type: 'van', dir: 'v', r: 1, c: 5, len: 2 },
      { type: 'van', dir: 'h', r: 2, c: 2, len: 2 }
    ] },
    { id: 'mid-5', band: 'mid', size: 6, optimal: 7, vehicles: [
      { type: 'truck', dir: 'h', r: 4, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 1, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'mid-6', band: 'mid', size: 6, optimal: 8, vehicles: [
      { type: 'truck', dir: 'h', r: 4, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 1, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 3, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 2, len: 2 }
    ] },
    { id: 'hard-1', band: 'hard', size: 6, optimal: 11, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 3, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 0, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 5, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 3, len: 2 },
      { type: 'trailer', dir: 'h', r: 0, c: 0, len: 3 }
    ] },
    { id: 'hard-2', band: 'hard', size: 6, optimal: 11, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 5, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 0, c: 2, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 2, c: 5, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 4, c: 4, len: 2 },
      { type: 'trailer', dir: 'v', r: 0, c: 0, len: 3 }
    ] },
    { id: 'hard-3', band: 'hard', size: 6, optimal: 9, vehicles: [
      { type: 'truck', dir: 'h', r: 2, c: 0, len: 2 },
      { type: 'trailer', dir: 'v', r: 1, c: 5, len: 3 },
      { type: 'van', dir: 'v', r: 4, c: 2, len: 2 },
      { type: 'trailer', dir: 'v', r: 0, c: 4, len: 3 },
      { type: 'van', dir: 'h', r: 1, c: 2, len: 2 },
      { type: 'van', dir: 'h', r: 4, c: 4, len: 2 },
      { type: 'van', dir: 'h', r: 0, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 3, c: 0, len: 3 }
    ] },
    { id: 'hard-4', band: 'hard', size: 6, optimal: 12, vehicles: [
      { type: 'truck', dir: 'h', r: 3, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 2, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 2, c: 1, len: 3 },
      { type: 'trailer', dir: 'v', r: 1, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 0, c: 4, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'trailer', dir: 'h', r: 1, c: 0, len: 3 },
      { type: 'van', dir: 'h', r: 4, c: 0, len: 2 }
    ] },
    { id: 'hard-5', band: 'hard', size: 6, optimal: 9, vehicles: [
      { type: 'truck', dir: 'h', r: 3, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 2, len: 2 },
      { type: 'van', dir: 'h', r: 2, c: 0, len: 2 },
      { type: 'trailer', dir: 'h', r: 0, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 1, c: 4, len: 3 },
      { type: 'van', dir: 'v', r: 2, c: 5, len: 2 },
      { type: 'van', dir: 'h', r: 2, c: 2, len: 2 }
    ] },
    { id: 'hard-6', band: 'hard', size: 6, optimal: 10, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 2, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 2, len: 2 },
      { type: 'trailer', dir: 'h', r: 3, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 0, c: 5, len: 3 },
      { type: 'van', dir: 'h', r: 5, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'trailer', dir: 'h', r: 0, c: 0, len: 3 }
    ] },
    { id: 'expert-1', band: 'expert', size: 6, optimal: 14, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 1, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 2, len: 3 },
      { type: 'van', dir: 'h', r: 0, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 5, len: 2 },
      { type: 'trailer', dir: 'h', r: 4, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 3, c: 4, len: 2 },
      { type: 'trailer', dir: 'v', r: 2, c: 0, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'expert-2', band: 'expert', size: 6, optimal: 15, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 1, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 1, c: 2, len: 3 },
      { type: 'van', dir: 'h', r: 0, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 5, len: 2 },
      { type: 'trailer', dir: 'h', r: 4, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 3, c: 4, len: 2 },
      { type: 'trailer', dir: 'v', r: 2, c: 0, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'expert-3', band: 'expert', size: 6, optimal: 14, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 3, c: 1, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 3, c: 2, len: 3 },
      { type: 'van', dir: 'h', r: 0, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 5, len: 2 },
      { type: 'trailer', dir: 'h', r: 4, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 3, c: 4, len: 2 },
      { type: 'trailer', dir: 'v', r: 2, c: 0, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] },
    { id: 'expert-4', band: 'expert', size: 6, optimal: 14, vehicles: [
      { type: 'truck', dir: 'h', r: 1, c: 1, len: 2 },
      { type: 'van', dir: 'v', r: 0, c: 3, len: 2 },
      { type: 'van', dir: 'v', r: 4, c: 1, len: 2 },
      { type: 'trailer', dir: 'h', r: 5, c: 3, len: 3 },
      { type: 'trailer', dir: 'v', r: 2, c: 2, len: 3 },
      { type: 'van', dir: 'h', r: 0, c: 0, len: 2 },
      { type: 'van', dir: 'v', r: 1, c: 5, len: 2 },
      { type: 'trailer', dir: 'h', r: 4, c: 3, len: 3 },
      { type: 'van', dir: 'h', r: 3, c: 4, len: 2 },
      { type: 'trailer', dir: 'v', r: 2, c: 0, len: 3 },
      { type: 'van', dir: 'h', r: 2, c: 3, len: 2 }
    ] }
  ];
  /* PUZZLES_END */

  var VAN = ['#2f6f86', '#3d8ea8', '#4aa3b8', '#2a5d72'];
  var TRAILER = ['#4a5568', '#5b6578', '#3e4a5c', '#6a7588'];
  var RECENT_KEY = 'tudi.truckJam.recent';
  var recentMemory = [];

  function bandFor(level) {
    if (level <= 2) return 'easy';
    if (level <= 5) return 'mid';
    if (level <= 8) return 'hard';
    return 'expert';
  }

  function readRecent() {
    try {
      var raw = sessionStorage.getItem(RECENT_KEY);
      var parsed = raw ? JSON.parse(raw) : recentMemory.slice();
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return recentMemory.slice();
    }
  }

  function writeRecent(list) {
    recentMemory = list.slice();
    try { sessionStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (err) {}
  }

  function pickPuzzle(level) {
    var band = bandFor(level);
    var pool = PUZZLES.filter(function (puzzle) { return puzzle.band === band; });
    if (!pool.length) pool = PUZZLES;
    var all = readRecent();
    var played = all.filter(function (id) {
      return pool.some(function (puzzle) { return puzzle.id === id; });
    });
    var unused = pool.filter(function (puzzle) { return played.indexOf(puzzle.id) === -1; });
    if (!unused.length) {
      var last = played[played.length - 1];
      unused = pool.filter(function (puzzle) { return puzzle.id !== last; });
      if (!unused.length) unused = pool;
      played = [];
    }
    var choice = unused[Math.floor(Math.random() * unused.length)];
    played.push(choice.id);
    var rest = all.filter(function (id) {
      return !pool.some(function (puzzle) { return puzzle.id === id; });
    });
    writeRecent(rest.concat(played));
    return choice;
  }

  function clone(vehicles) {
    return vehicles.map(function (v) {
      return { type: v.type, dir: v.dir, r: v.r, c: v.c, len: v.len };
    });
  }

  function occupied(vehicles, skip) {
    var set = {};
    vehicles.forEach(function (v, index) {
      if (index === skip) return;
      for (var i = 0; i < v.len; i++) {
        var r = v.dir === 'h' ? v.r : v.r + i;
        var c = v.dir === 'h' ? v.c + i : v.c;
        set[r + ',' + c] = true;
      }
    });
    return set;
  }

  function slideRange(vehicles, size, index) {
    var v = vehicles[index];
    var occ = occupied(vehicles, index);
    if (v.dir === 'h') {
      var min = v.c;
      while (min > 0 && !occ[v.r + ',' + (min - 1)]) min -= 1;
      var max = v.c;
      while (max + v.len < size && !occ[v.r + ',' + (max + v.len)]) max += 1;
      return [min, max];
    }
    var minr = v.r;
    while (minr > 0 && !occ[(minr - 1) + ',' + v.c]) minr -= 1;
    var maxr = v.r;
    while (maxr + v.len < size && !occ[(maxr + v.len) + ',' + v.c]) maxr += 1;
    return [minr, maxr];
  }

  function colorFor(v, index) {
    if (v.type === 'truck') return '#A21C37';
    var list = v.type === 'trailer' ? TRAILER : VAN;
    return list[(index - 1) % list.length];
  }

  function asterisk() {
    return '<svg viewBox="-12 -12 24 24" aria-hidden="true">' +
      '<g fill="#fff">' +
      '<ellipse rx="1.6" ry="5" cy="-5"/>' +
      '<ellipse rx="1.6" ry="5" cy="-5" transform="rotate(60)"/>' +
      '<ellipse rx="1.6" ry="5" cy="-5" transform="rotate(120)"/>' +
      '<ellipse rx="1.6" ry="5" cy="-5" transform="rotate(180)"/>' +
      '<ellipse rx="1.6" ry="5" cy="-5" transform="rotate(240)"/>' +
      '<ellipse rx="1.6" ry="5" cy="-5" transform="rotate(300)"/>' +
      '<circle r="2.6"/>' +
      '</g></svg>';
  }

  function paintVehicle(el, v, cell, index) {
    var w = v.dir === 'h' ? v.len * cell : cell;
    var h = v.dir === 'h' ? cell : v.len * cell;
    el.style.width = (w - 6) + 'px';
    el.style.height = (h - 6) + 'px';
    el.style.left = (v.c * cell + 3) + 'px';
    el.style.top = (v.r * cell + 3) + 'px';
    el.style.background = colorFor(v, index);
    el.className = 'jam-vehicle jam-' + v.type + (v.dir === 'v' ? ' is-v' : '');
  }


  /* Random board generator: builds a board, solves it by BFS (each slide = 1 move) and keeps it
     only if the shortest solution fits the level's band. Gives every player different boards. */
  var BAND_TARGET = { easy: [2, 4, 4, 6], mid: [5, 8, 6, 8], hard: [9, 13, 8, 10], expert: [13, 25, 10, 12] };

  function solveOptimal(vehicles, size, cap) {
    var n = vehicles.length;
    var pos = vehicles.map(function (v) { return v.dir === 'h' ? v.c : v.r; });
    var occGrid = function (p) {
      var g = new Uint8Array(size * size);
      for (var i = 0; i < n; i++) {
        var v = vehicles[i];
        for (var k = 0; k < v.len; k++) {
          var r = v.dir === 'h' ? v.r : p[i] + k;
          var c = v.dir === 'h' ? p[i] + k : v.c;
          g[r * size + c] = 1;
        }
      }
      return g;
    };
    var seen = {};
    var key0 = pos.join(',');
    seen[key0] = 1;
    var frontier = [pos];
    var depth = 0, count = 1;
    while (frontier.length) {
      var next = [];
      for (var f = 0; f < frontier.length; f++) {
        var p = frontier[f];
        if (p[0] === size - 2) return depth;
        var g = occGrid(p);
        for (var i = 0; i < n; i++) {
          var v = vehicles[i];
          var fixed = v.dir === 'h' ? v.r : v.c;
          var base = p[i];
          // slide forward
          for (var dir = -1; dir <= 1; dir += 2) {
            var q = base;
            while (true) {
              var tryPos = q + dir;
              var edge = dir === 1 ? tryPos + v.len - 1 : tryPos;
              if (edge < 0 || edge >= size) break;
              var cellIdx = v.dir === 'h' ? fixed * size + edge : edge * size + fixed;
              if (g[cellIdx]) break;
              q = tryPos;
              var np = p.slice(); np[i] = q;
              var k = np.join(',');
              if (!seen[k]) { seen[k] = 1; next.push(np); count++; if (count > cap) return -1; }
            }
          }
        }
      }
      frontier = next; depth += 1;
    }
    return -1;
  }

  function randomBoard(band) {
    var size = 6;
    var t = BAND_TARGET[band];
    var vehicles = [];
    var truckRow = 1 + Math.floor(Math.random() * 4);
    vehicles.push({ type: 'truck', dir: 'h', r: truckRow, c: Math.floor(Math.random() * 3), len: 2 });
    var count = t[2] + Math.floor(Math.random() * (t[3] - t[2] + 1));
    var occ = {};
    function mark(v) { for (var i = 0; i < v.len; i++) occ[(v.dir === 'h' ? v.r : v.r + i) + ',' + (v.dir === 'h' ? v.c + i : v.c)] = true; }
    function fits(v) { for (var i = 0; i < v.len; i++) { var r = v.dir === 'h' ? v.r : v.r + i, c = v.dir === 'h' ? v.c + i : v.c; if (r >= size || c >= size || occ[r + ',' + c]) return false; } return true; }
    mark(vehicles[0]);
    var tries = 0;
    while (vehicles.length < count + 1 && tries < 200) {
      tries++;
      var len = Math.random() < 0.28 ? 3 : 2;
      var dir = Math.random() < 0.5 ? 'h' : 'v';
      var v = { type: len === 3 ? 'trailer' : 'van', dir: dir, r: Math.floor(Math.random() * size), c: Math.floor(Math.random() * size), len: len };
      if (dir === 'h' && v.r === truckRow) continue;
      if (fits(v)) { vehicles.push(v); mark(v); }
    }
    return { size: size, vehicles: vehicles };
  }

  function generate(level) {
    var band = bandFor(level);
    var t = BAND_TARGET[band];
    var started = Date.now();
    var best = null;
    var attempts = 0;
    while (Date.now() - started < 450 && attempts < 400) {
      attempts++;
      var b = randomBoard(band);
      var opt = solveOptimal(b.vehicles, b.size, 40000);
      if (opt >= t[0] && opt <= t[1]) {
        return { id: 'gen-' + Math.random().toString(36).slice(2, 7), band: band, size: b.size, optimal: opt, vehicles: b.vehicles };
      }
      if (opt > 0 && (!best || Math.abs(opt - t[0]) < Math.abs(best.optimal - t[0]))) best = { id: 'gen-near', band: band, size: b.size, optimal: opt, vehicles: b.vehicles };
    }
    return null;
  }

  Tudi.games.register({
    id: 'truck-jam',
    title: 'Tudi Truck Jam',
    tag: 'brain',
    description: 'Slide the red truck out to the exit.',
    icon: '🚚',
    iconSvg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="11" width="16" height="10" rx="2" fill="#fff"/><path fill="#fff" d="M19 14h6l3 4v3h-9z"/><circle cx="9" cy="22" r="2.2" fill="#1c2940"/><circle cx="23" cy="22" r="2.2" fill="#1c2940"/><circle cx="11" cy="16" r="2.2" fill="#A21C37"/></svg>',
    accent: '#A21C37',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var puzzle = generate(level) || pickPuzzle(level);
      var size = puzzle.size;
      var optimal = puzzle.optimal;
      var vehicles = clone(puzzle.vehicles);
      var start = clone(puzzle.vehicles);
      var moves = 0;
      var undo = [];
      var done = false;
      var cell = 48;
      var drag = null;
      var timer = null;

      var prompt = Tudi.ui.el('p', { class: 'prompt', text: 'Get the red truck to the exit.' });
      var moveRead = Tudi.ui.el('span', { class: 'timer-readout', text: 'Moves 0' });
      var timeRead = Tudi.ui.el('span', { class: 'timer-readout', text: '0:00' });
      var board = Tudi.ui.el('div', { class: 'jam-board', 'aria-label': 'Parking lot' });
      var note = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var undoBtn = Tudi.ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Undo' });
      var resetBtn = Tudi.ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Reset' });
      var pieces = [];

      function format(ms) {
        var total = Math.floor(ms / 1000);
        var m = Math.floor(total / 60);
        var s = total % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
      }

      function layout() {
        var width = board.parentNode ? board.parentNode.clientWidth : 320;
        var exitW = 36;
        cell = Math.max(34, Math.floor(Math.min(width - exitW - 8, 300) / size));
        board.style.width = (size * cell + exitW) + 'px';
        board.style.height = (size * cell) + 'px';
        var grid = board.querySelector('.jam-grid');
        if (grid) {
          grid.style.width = (size * cell) + 'px';
          grid.style.height = (size * cell) + 'px';
        }
        pieces.forEach(function (el, index) { paintVehicle(el, vehicles[index], cell, index); });
        var exit = board.querySelector('.jam-exit');
        if (exit) {
          exit.style.top = (vehicles[0].r * cell) + 'px';
          exit.style.left = (size * cell) + 'px';
          exit.style.height = cell + 'px';
          exit.style.width = '36px';
        }
      }

      function buildBoard() {
        board.innerHTML = '';
        var grid = Tudi.ui.el('div', { class: 'jam-grid' });
        grid.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
        grid.style.gridTemplateRows = 'repeat(' + size + ', 1fr)';
        for (var i = 0; i < size * size; i++) grid.appendChild(Tudi.ui.el('div', { class: 'jam-cell' }));
        board.appendChild(grid);
        var exit = Tudi.ui.el('div', { class: 'jam-exit', text: 'EXIT' });
        board.appendChild(exit);
        pieces = vehicles.map(function (v, index) {
          var el = Tudi.ui.el('div', { class: 'jam-vehicle' });
          el.innerHTML = v.type === 'truck' ? asterisk() : '';
          if (v.type === 'trailer') el.appendChild(Tudi.ui.el('span', { class: 'jam-stripe' }));
          el.style.touchAction = 'none';
          paintVehicle(el, v, cell, index);
          el.addEventListener('pointerdown', function (event) { begin(event, index); });
          board.appendChild(el);
          return el;
        });
        layout();
      }

      function setMoves(n) {
        moves = n;
        moveRead.textContent = 'Moves ' + moves;
      }

      function win() {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        var elapsed = timer ? timer.elapsed() : 0;
        var eff = Math.min(1, optimal / Math.max(1, moves));
        var par = optimal * 12000 + 8000;
        var timeFrac = Math.max(0, 1 - elapsed / par);
        var pack = Tudi.score.pack(700 * eff, 300 * eff * timeFrac);
        pack.timeMs = elapsed;
        note.textContent = 'Clear! ' + moves + ' moves, best is ' + optimal + '.';
        Tudi.audio.play('ok');
        setTimeout(function () { ctx.onFinish(pack); }, 900);
      }

      function begin(event, index) {
        if (done) return;
        var v = vehicles[index];
        var span = slideRange(vehicles, size, index);
        drag = {
          index: index,
          id: event.pointerId,
          start: v.dir === 'h' ? v.c : v.r,
          pointer: v.dir === 'h' ? event.clientX : event.clientY,
          min: span[0],
          max: span[1]
        };
        pieces[index].setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
      }

      function move(event) {
        if (!drag || event.pointerId !== drag.id) return;
        var v = vehicles[drag.index];
        var pointer = v.dir === 'h' ? event.clientX : event.clientY;
        var next = drag.start + (pointer - drag.pointer) / cell;
        next = Math.max(drag.min, Math.min(drag.max, next));
        var el = pieces[drag.index];
        if (v.dir === 'h') el.style.left = (next * cell + 3) + 'px';
        else el.style.top = (next * cell + 3) + 'px';
        drag.pos = next;
      }

      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        var v = vehicles[drag.index];
        var pos = drag.pos == null ? drag.start : drag.pos;
        var snapped = Math.round(pos);
        snapped = Math.max(drag.min, Math.min(drag.max, snapped));
        if (snapped !== drag.start) {
          undo.push({ index: drag.index, pos: drag.start });
          if (v.dir === 'h') v.c = snapped;
          else v.r = snapped;
          setMoves(moves + 1);
          Tudi.audio.play('tap');
        }
        paintVehicle(pieces[drag.index], v, cell, drag.index);
        drag = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (vehicles[0].c === size - 2) win();
      }

      undoBtn.addEventListener('click', function () {
        if (done || !undo.length) return;
        var last = undo.pop();
        var v = vehicles[last.index];
        if (v.dir === 'h') v.c = last.pos;
        else v.r = last.pos;
        paintVehicle(pieces[last.index], v, cell, last.index);
        setMoves(Math.max(0, moves - 1));
      });

      resetBtn.addEventListener('click', function () {
        if (done) return;
        vehicles = clone(start);
        undo = [];
        setMoves(0);
        pieces.forEach(function (el, index) { paintVehicle(el, vehicles[index], cell, index); });
        if (timer) timer.stop();
        timer = ctx.countUp(60);
      });

      container.appendChild(Tudi.ui.el('div', { class: 'stack jam-game' }, [
        prompt,
        Tudi.ui.el('div', { class: 'jam-meta' }, [timeRead, moveRead]),
        Tudi.ui.el('div', { class: 'jam-stage' }, [board]),
        note,
        Tudi.ui.el('div', { class: 'jam-actions' }, [undoBtn, resetBtn])
      ]));

      buildBoard();
      timer = ctx.countUp(60);
      var clock = setInterval(function () {
        if (timer) timeRead.textContent = format(timer.elapsed());
      }, 200);
      window.addEventListener('resize', layout);

      return function () {
        done = true;
        clearInterval(clock);
        if (timer) timer.stop();
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        window.removeEventListener('resize', layout);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
