(function (Tudi) {
  'use strict';

  /** Connect Four vs the computer. You are red. Harder levels think further ahead. */
  var COLS = 7, ROWS = 6;

  function lines() {
    var out = [], r, c, k;
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
        var cells = [];
        for (k = 0; k < 4; k++) { var rr = r + d[0] * k, cc = c + d[1] * k; if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) return; cells.push([rr, cc]); }
        out.push(cells);
      });
    }
    return out;
  }
  var LINES = lines();

  function winner(b) {
    for (var i = 0; i < LINES.length; i++) {
      var l = LINES[i], v = b[l[0][0]][l[0][1]];
      if (v && v === b[l[1][0]][l[1][1]] && v === b[l[2][0]][l[2][1]] && v === b[l[3][0]][l[3][1]]) return { who: v, cells: l };
    }
    return null;
  }
  function dropRow(b, c) { for (var r = ROWS - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; }
  function score(b) {
    var s = 0;
    LINES.forEach(function (l) {
      var me = 0, you = 0;
      l.forEach(function (p) { var v = b[p[0]][p[1]]; if (v === 2) me++; else if (v === 1) you++; });
      if (me && !you) s += [0, 1, 6, 30, 1000][me];
      if (you && !me) s -= [0, 1, 6, 40, 1000][you];
    });
    for (var r = 0; r < ROWS; r++) if (b[r][3] === 2) s += 3;
    return s;
  }
  function search(b, depth, alpha, beta, ai) {
    var w = winner(b);
    if (w) return { s: w.who === 2 ? 100000 + depth : -100000 - depth };
    if (depth === 0) return { s: score(b) };
    var best = { s: ai ? -Infinity : Infinity, c: -1 }, order = [3, 2, 4, 1, 5, 0, 6], any = false;
    for (var i = 0; i < order.length; i++) {
      var c = order[i], r = dropRow(b, c);
      if (r < 0) continue;
      any = true;
      b[r][c] = ai ? 2 : 1;
      var res = search(b, depth - 1, alpha, beta, !ai);
      b[r][c] = 0;
      if (ai ? res.s > best.s : res.s < best.s) { best = { s: res.s, c: c }; }
      if (ai) alpha = Math.max(alpha, best.s); else beta = Math.min(beta, best.s);
      if (alpha >= beta) break;
    }
    if (!any) return { s: 0, c: -1 };
    return best;
  }

  function pickMove(b, depth, level) {
    var cands = [], i, c, r, best = -Infinity;
    for (i = 0; i < COLS; i++) {
      r = dropRow(b, i);
      if (r < 0) continue;
      b[r][i] = 2;
      var res = winner(b) ? { s: 200000 } : search(b, depth - 1, -Infinity, Infinity, false);
      b[r][i] = 0;
      cands.push({ c: i, s: res.s + Math.random() * (level <= 4 ? 14 : 4) - (Math.abs(i - 3) * 0.2) });
      if (cands[cands.length - 1].s > best) best = cands[cands.length - 1].s;
    }
    cands.sort(function (a, b2) { return b2.s - a.s; });
    return cands[0].c;
  }

  Tudi.games.register({
    id: 'connect-four',
    title: 'Connect Four',
    tag: 'brain',
    description: 'Drop discs and connect four in a row before the computer does.',
    icon: '🔴',
    accent: '#a4142b',
    start: function (container, ctx) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var depth = Math.max(1, Math.min(6, Math.ceil(level / 1.7)));
      var board = [], r, c;
      for (r = 0; r < ROWS; r++) { board.push([]); for (c = 0; c < COLS; c++) board[r].push(0); }
      var turn = 1, moves = 0, dead = false;
      var timer = ctx.countUp ? ctx.countUp(90) : null;
      var status = ui.el('p', { class: 'timer-readout', text: 'Your move. You are red.' });
      var grid = ui.el('div', { class: 'c4-board' });
      var cells = [];
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
        var cell = ui.el('div', { class: 'c4-cell' });
        cells.push(cell); grid.appendChild(cell);
      }
      var cols = ui.el('div', { class: 'c4-cols' });
      for (c = 0; c < COLS; c++) {
        (function (col) {
          var b = ui.el('button', { type: 'button', class: 'c4-col', 'aria-label': 'Drop in column ' + (col + 1), text: '▼' });
          b.addEventListener('click', function () { play(col); });
          cols.appendChild(b);
        })(c);
      }
      function paint() {
        for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) {
          var el = cells[rr * COLS + cc];
          el.className = 'c4-cell' + (board[rr][cc] === 1 ? ' is-red' : board[rr][cc] === 2 ? ' is-gold' : '');
        }
      }
      function end(result) {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var w = winner(board);
        if (w) w.cells.forEach(function (p) { cells[p[0] * COLS + p[1]].classList.add('is-win'); });
        var mine = Math.ceil(moves / 2);
        var accuracy = result === 'win' ? 700 : result === 'draw' ? 350 : 100;
        var speed = result === 'win' ? Math.round(300 * Math.max(0, Math.min(1, (24 - mine) / 17))) : 0;
        status.textContent = result === 'win' ? 'You win!' : result === 'draw' ? 'A draw.' : 'The computer wins this one.';
        Tudi.audio.play(result === 'win' ? 'ok' : 'bad');
        var pack = Tudi.score.pack(accuracy, speed);
        if (timer) pack.timeMs = timer.elapsed();
        setTimeout(function () { ctx.onFinish(pack); }, 1400);
      }
      function afterMove() {
        paint();
        var w = winner(board);
        if (w) { end(w.who === 1 ? 'win' : 'loss'); return true; }
        if (moves >= ROWS * COLS) { end('draw'); return true; }
        return false;
      }
      function play(col) {
        if (dead || turn !== 1) return;
        var row = dropRow(board, col);
        if (row < 0) { Tudi.audio.play('bad'); return; }
        board[row][col] = 1; moves += 1; Tudi.audio.play('tap');
        if (afterMove()) return;
        turn = 2;
        status.textContent = 'Computer is thinking…';
        setTimeout(function () {
          if (dead) return;
          var cc = pickMove(board, depth, level);
          if (level <= 2 && Math.random() < 0.3) { var open = []; for (var k = 0; k < COLS; k++) if (dropRow(board, k) >= 0) open.push(k); cc = open[Math.floor(Math.random() * open.length)]; }
          var rr = dropRow(board, cc);
          board[rr][cc] = 2; moves += 1;
          turn = 1;
          if (!afterMove()) status.textContent = 'Your move.';
        }, 450);
      }
      container.appendChild(ui.el('div', { class: 'stack fit-game' }, [
        ui.el('p', { class: 'prompt', text: 'Tap a column to drop your disc. Get four in a row.' }),
        status,
        ui.el('div', { class: 'c4-wrap' }, [cols, grid])
      ]));
      paint();
      return function () { dead = true; if (timer) timer.stop(); };
    }
  });
})(window.Tudi = window.Tudi || {});
