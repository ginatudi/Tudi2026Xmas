(function (Tudi) {
  'use strict';

  /**
   * Live duels: two players on two phones play each other through the party server.
   * One player makes a duel, the other taps Join. State is a small object under /duels/<code>.
   * Games here: Connect Four, Tic-Tac-Toe, Coal-Gift-Scissors, Trivia Face-off, Gremlin Whack.
   */
  var ui = Tudi.ui;
  var net = Tudi.net;
  var BASE = '/duels';
  var overlay = null, bodyEl = null, cur = null, pollT = 0, lobbyT = 0, lastWrite = 0;
  var mounted = null, mountedRound = null, misses = 0, wonRounds = {};

  function me() { return Tudi.currentPlayer && Tudi.currentPlayer(); }
  function pub(p) {
    var a = p.avatar ? JSON.parse(JSON.stringify(p.avatar)) : null;
    if (a) delete a.photo;
    return { id: p.id, name: p.name, avatar: a };
  }
  function face(person) {
    var d = ui.el('span', { class: 'du-face' });
    try { d.innerHTML = Tudi.avatar.render(person && person.avatar); } catch (e) { /* ignore */ }
    return d;
  }
  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function other(role) { return role === 'a' ? 'b' : 'a'; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  /* ---------------- shared screens ---------------- */

  function shell(title, onClose) {
    clear(bodyEl);
    var head = ui.el('div', { class: 'du-head' }, [
      ui.el('h2', { class: 'du-title', text: title }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost du-x', text: 'Close', onClick: onClose || close })
    ]);
    bodyEl.appendChild(head);
  }

  function stopTimers() { clearInterval(pollT); clearInterval(lobbyT); pollT = 0; lobbyT = 0; }

  function close() {
    stopTimers();
    leaveCurrent();
    if (overlay) { overlay.remove(); overlay = null; }
    mounted = null;
  }

  function leaveCurrent() {
    if (!cur) return;
    var c = cur;
    cur = null;
    if (mounted && mounted.stop) { try { mounted.stop(); } catch (e) { /* ignore */ } }
    if (c.role === 'a' && (!c.data || c.data.status === 'open')) net.remove(BASE + '/' + c.code);
    else net.put(BASE + '/' + c.code + '/left', c.role);
  }

  /* ---------------- lobby ---------------- */

  function lobby() {
    stopTimers();
    leaveCurrent();
    mounted = null; mountedRound = null;
    shell('Duels', close);
    bodyEl.appendChild(ui.el('p', { class: 'fine du-intro', text: 'Challenge a friend on two phones. Pick a game, then your friend taps Join. Highest score wins!' }));
    [['Arcade duels · the real party games', 'arcade'], ['Classic duels', 'classic']].forEach(function (sec) {
      var list = GAMES.filter(function (g) { return (g.kind || 'classic') === sec[1]; });
      if (!list.length) return;
      bodyEl.appendChild(ui.el('h3', { class: 'du-sub', text: sec[0] }));
      var grid = ui.el('div', { class: 'du-games' });
      list.forEach(function (g) {
        grid.appendChild(ui.el('button', { type: 'button', class: 'du-game', onClick: function () { create(g); } }, [
          ui.el('span', { class: 'du-game-emoji', text: g.emoji }),
          ui.el('span', { class: 'du-game-name', text: g.title }),
          ui.el('span', { class: 'du-game-blurb', text: g.blurb })
        ]));
      });
      bodyEl.appendChild(grid);
    });

    var open = ui.el('div', { class: 'du-open' }, [ui.el('p', { class: 'fine', text: 'Looking for waiting duels…' })]);
    bodyEl.appendChild(ui.el('h3', { class: 'du-sub', text: 'Join a duel' }));
    bodyEl.appendChild(open);

    var codeIn = ui.el('input', { type: 'text', class: 'text-input du-code', placeholder: 'Code', inputmode: 'numeric', maxlength: '4' });
    bodyEl.appendChild(ui.el('div', { class: 'du-codeRow' }, [
      codeIn,
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Join with code', onClick: function () { join(String(codeIn.value).trim()); } })
    ]));
    var champs = ui.el('div', { class: 'du-champs' });
    bodyEl.appendChild(ui.el('h3', { class: 'du-sub', text: 'Duel champions' }));
    bodyEl.appendChild(champs);

    function refresh() {
      net.get(BASE).then(function (all) {
        if (!overlay || cur) return;
        clear(open);
        var rows = [];
        Object.keys(all || {}).forEach(function (code) {
          var d = all[code];
          if (d && d.status === 'open' && d.a && me() && d.a.id !== me().id && Date.now() - (d.created || 0) < 30 * 60000) rows.push({ code: code, d: d });
        });
        if (!rows.length) open.appendChild(ui.el('p', { class: 'fine', text: 'No one is waiting right now. Start a duel above and ask a friend to join.' }));
        rows.forEach(function (row) {
          var g = gameById(row.d.game);
          open.appendChild(ui.el('div', { class: 'du-row' }, [
            face(row.d.a),
            ui.el('span', { class: 'du-row-txt', text: row.d.a.name + ' · ' + (g ? g.title : '') }),
            ui.el('button', { type: 'button', class: 'btn btn-primary du-join', text: 'Join', onClick: function () { join(row.code); } })
          ]));
        });
      });
      net.get('/duelwins').then(function (w) {
        if (!overlay || cur) return;
        clear(champs);
        var list = Object.keys(w || {}).map(function (id) { return w[id]; }).filter(Boolean).sort(function (x, y) { return (y.wins || 0) - (x.wins || 0); }).slice(0, 5);
        if (!list.length) champs.appendChild(ui.el('p', { class: 'fine', text: 'No duel wins yet. Be the first!' }));
        list.forEach(function (p, i) { champs.appendChild(ui.el('p', { class: 'du-champ', text: (i + 1) + '. ' + p.name + ' · ' + p.wins + (p.wins === 1 ? ' win' : ' wins') })); });
      });
    }
    refresh();
    lobbyT = setInterval(refresh, 2500);
  }

  function gameById(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }

  function create(game) {
    var p = me();
    if (!p) return;
    var code = String(Math.floor(1000 + Math.random() * 9000));
    var data = { game: game.id, status: 'open', created: Date.now(), a: pub(p), state: game.init(1) };
    net.put(BASE + '/' + code, data).then(function () { watch(code, 'a', data); });
    stopTimers();
    shell('Starting…', close);
  }

  function join(code) {
    var p = me();
    if (!p || !code) return;
    net.get(BASE + '/' + code).then(function (d) {
      if (!d || d.status !== 'open' || !d.a) { toast('That duel is not open any more.'); return; }
      if (d.a.id === p.id) { toast('That is your own duel. Ask a friend to join it.'); return; }
      return net.patch(BASE + '/' + code, { b: pub(p), status: 'playing', startedAt: Date.now() }).then(function () {
        return net.get(BASE + '/' + code);
      }).then(function (d2) {
        if (!d2 || !d2.b || d2.b.id !== p.id) { toast('Someone else joined first.'); return; }
        watch(code, 'b', d2);
      });
    });
  }

  function toast(msg) {
    if (!overlay) return;
    var t = ui.el('div', { class: 'du-toast', text: msg });
    overlay.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------------- a duel in progress ---------------- */

  function watch(code, role, first) {
    stopTimers();
    cur = { code: code, role: role, data: first };
    mounted = null; mountedRound = null; misses = 0;
    route();
    pollT = setInterval(tick, 700);
  }

  function tick() {
    if (!cur) return;
    var t0 = Date.now();
    var code = cur.code;
    net.get(BASE + '/' + code).then(function (d) {
      if (!cur || cur.code !== code) return;
      if (d === null) {
        misses += 1;
        if (misses >= 6) ended('The duel was closed.');
        return;
      }
      misses = 0;
      if (t0 < lastWrite) return;
      cur.data = d;
      route();
    });
  }

  function ended(msg) {
    stopTimers();
    var had = cur;
    cur = null;
    if (mounted && mounted.stop) { try { mounted.stop(); } catch (e) { /* ignore */ } }
    mounted = null;
    shell('Duel over', close);
    bodyEl.appendChild(ui.el('p', { class: 'du-msg', text: msg }));
    bodyEl.appendChild(ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Back to Duels', onClick: lobby }));
    if (had && had.role === 'a') net.remove(BASE + '/' + had.code);
  }

  function route() {
    var d = cur && cur.data;
    if (!d || !overlay) return;
    if (d.left && d.left !== cur.role) { ended('Your friend left the duel.'); return; }
    if (d.status === 'open') { if (!bodyEl.querySelector('.du-wait')) waiting(); return; }
    var game = gameById(d.game);
    if (!game || !d.b) return;
    var round = d.state && d.state.round || 1;
    if (!mounted || mountedRound !== round) mountGame(game, d, round);
    mounted.update(d);
  }

  function waiting() {
    shell('Waiting for a friend', function () { lobby(); });
    var g = gameById(cur.data.game);
    bodyEl.appendChild(ui.el('div', { class: 'du-wait' }, [
      ui.el('p', { class: 'du-big', text: g ? g.emoji + ' ' + g.title : '' }),
      ui.el('p', { class: 'fine', text: 'Your friend opens Duels and taps Join next to your name, or types this code:' }),
      ui.el('p', { class: 'du-code-big', text: cur.code }),
      ui.el('p', { class: 'fine', text: 'Waiting…' }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Cancel', onClick: lobby })
    ]));
  }

  function mountGame(game, d, round) {
    if (mounted && mounted.stop) { try { mounted.stop(); } catch (e) { /* ignore */ } }
    var role = cur.role;
    shell(game.title, function () { lobby(); });
    var opp = d[other(role)];
    var mine = d[role];
    bodyEl.appendChild(ui.el('div', { class: 'du-vs' }, [
      ui.el('div', { class: 'du-side is-me' }, [face(mine), ui.el('b', { text: 'You' })]),
      ui.el('span', { class: 'du-vs-mark', text: 'VS' }),
      ui.el('div', { class: 'du-side' }, [face(opp), ui.el('b', { text: opp ? opp.name : '' })])
    ]));
    var root = ui.el('div', { class: 'du-stage' });
    bodyEl.appendChild(root);
    var api = {
      role: role,
      oppName: opp ? opp.name : 'Friend',
      state: function () { return cur && cur.data && cur.data.state || {}; },
      put: function (sub, val) {
        if (!cur) return;
        var s = cur.data.state, keys = sub.split('/'), o = s;
        for (var i = 0; i < keys.length - 1; i++) { o[keys[i]] = o[keys[i]] || {}; o = o[keys[i]]; }
        o[keys[keys.length - 1]] = val;
        lastWrite = Date.now();
        net.put(BASE + '/' + cur.code + '/state/' + sub, val).then(function () { lastWrite = Date.now(); });
      },
      patch: function (obj) {
        if (!cur) return;
        Object.keys(obj).forEach(function (k) { if (obj[k] === null) delete cur.data.state[k]; else cur.data.state[k] = obj[k]; });
        lastWrite = Date.now();
        net.patch(BASE + '/' + cur.code + '/state', obj).then(function () { lastWrite = Date.now(); });
      },
      rematch: function () {
        if (!cur) return;
        var old = cur.data.state, next = game.init((old.round || 1) + 1), patch = {};
        Object.keys(old).forEach(function (k) { if (!(k in next)) patch[k] = null; });
        Object.keys(next).forEach(function (k) { patch[k] = next[k]; });
        api.patch(patch);
        cur.data.state = next;
        route();
      },
      result: function (winner, detail) {
        // winner: 'a' | 'b' | 'draw'
        if (root.querySelector('.du-result')) return;
        var iWon = winner === role;
        var text = winner === 'draw' ? 'A draw!' : iWon ? 'You win!' : (opp ? opp.name : 'Your friend') + ' wins';
        if (iWon) recordWin(round);
        Tudi.audio && Tudi.audio.play(iWon ? 'ok' : 'bad');
        root.appendChild(ui.el('div', { class: 'du-result' + (iWon ? ' is-win' : '') }, [
          ui.el('p', { class: 'du-result-big', text: (iWon ? '🏆 ' : '') + text }),
          detail ? ui.el('p', { class: 'fine', text: detail }) : null,
          ui.el('div', { class: 'du-result-btns' }, [
            ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Play again', onClick: api.rematch }),
            ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'All duels', onClick: lobby })
          ])
        ]));
      }
    };
    mounted = game.mount(root, api);
    mountedRound = round;
  }

  function recordWin(round) {
    var p = me();
    var key = (cur ? cur.code : '') + ':' + round;
    if (!p || wonRounds[key]) return;
    wonRounds[key] = true;
    try { var upd = Tudi.storage.recordDuelWin(p.id); if (upd && Tudi.refreshPlayer) Tudi.refreshPlayer(upd); } catch (e) { /* ignore */ }
    net.get('/duelwins/' + encodeURIComponent(p.id)).then(function (v) {
      net.put('/duelwins/' + encodeURIComponent(p.id), { name: p.name, wins: ((v && v.wins) || 0) + 1 });
    });
  }

  /* ---------------- games ---------------- */

  var GAMES = [];

  // ---- Connect Four ----
  var C_COLS = 7, C_ROWS = 6, C_LINES = (function () {
    var out = [], r, c, k;
    for (r = 0; r < C_ROWS; r++) for (c = 0; c < C_COLS; c++) {
      [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
        var cells = [];
        for (k = 0; k < 4; k++) { var rr = r + d[0] * k, cc = c + d[1] * k; if (rr < 0 || rr >= C_ROWS || cc < 0 || cc >= C_COLS) return; cells.push(rr * C_COLS + cc); }
        out.push(cells);
      });
    }
    return out;
  })();
  function c4win(b) {
    for (var i = 0; i < C_LINES.length; i++) {
      var l = C_LINES[i], v = b.charAt(l[0]);
      if (v !== '0' && v === b.charAt(l[1]) && v === b.charAt(l[2]) && v === b.charAt(l[3])) return l;
    }
    return null;
  }
  function setCh(str, i, ch) { return str.slice(0, i) + ch + str.slice(i + 1); }

  GAMES.push({
    id: 'connect4', title: 'Connect Four', emoji: '🔴', blurb: 'Four in a row wins.',
    init: function (round) { return { round: round, board: new Array(43).join('0'), turn: round % 2 ? 'a' : 'b', winner: '', win: '' }; },
    mount: function (root, api) {
      var status = ui.el('p', { class: 'du-status' });
      var cols = ui.el('div', { class: 'c4-cols' }), grid = ui.el('div', { class: 'c4-board' }), cells = [];
      for (var i = 0; i < C_ROWS * C_COLS; i++) { var cell = ui.el('div', { class: 'c4-cell' }); cells.push(cell); grid.appendChild(cell); }
      for (var c = 0; c < C_COLS; c++) {
        (function (col) {
          cols.appendChild(ui.el('button', { type: 'button', class: 'c4-col', text: '▼', 'aria-label': 'Column ' + (col + 1), onClick: function () { move(col); } }));
        })(c);
      }
      root.appendChild(status);
      root.appendChild(ui.el('div', { class: 'c4-wrap' }, [cols, grid]));
      function move(col) {
        var s = api.state();
        if (s.winner || s.turn !== api.role) return;
        var row = -1;
        for (var r = C_ROWS - 1; r >= 0; r--) if (s.board.charAt(r * C_COLS + col) === '0') { row = r; break; }
        if (row < 0) return;
        var b = setCh(s.board, row * C_COLS + col, api.role === 'a' ? '1' : '2');
        var w = c4win(b);
        Tudi.audio && Tudi.audio.play('tap');
        api.patch({ board: b, turn: other(api.role), winner: w ? api.role : (b.indexOf('0') < 0 ? 'draw' : ''), win: w ? w.join(',') : '' });
        paint();
      }
      function paint() {
        var s = api.state();
        for (var i = 0; i < cells.length; i++) {
          var v = s.board.charAt(i);
          cells[i].className = 'c4-cell' + (v === '1' ? ' is-red' : v === '2' ? ' is-gold' : '');
        }
        if (s.win) String(s.win).split(',').forEach(function (n) { cells[+n].classList.add('is-win'); });
        var mineColor = api.role === 'a' ? 'red' : 'gold';
        if (s.winner) status.textContent = '';
        else status.textContent = s.turn === api.role ? 'Your move. You are ' + mineColor + '.' : 'Waiting for ' + api.oppName + '…';
        status.classList.toggle('is-turn', !s.winner && s.turn === api.role);
        if (s.winner) api.result(s.winner);
      }
      return { update: paint };
    }
  });

  // ---- Tic-Tac-Toe ----
  var T_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  GAMES.push({
    id: 'tictactoe', title: 'Tic-Tac-Toe', emoji: '⭕', blurb: 'Snowmen against trees.',
    init: function (round) { return { round: round, board: '000000000', turn: round % 2 ? 'a' : 'b', winner: '', win: '' }; },
    mount: function (root, api) {
      var status = ui.el('p', { class: 'du-status' });
      var grid = ui.el('div', { class: 'ttt-board' }), cells = [];
      for (var i = 0; i < 9; i++) {
        (function (n) {
          var b = ui.el('button', { type: 'button', class: 'ttt-cell', 'aria-label': 'Square ' + (n + 1), onClick: function () { move(n); } });
          cells.push(b); grid.appendChild(b);
        })(i);
      }
      root.appendChild(status); root.appendChild(grid);
      function move(n) {
        var s = api.state();
        if (s.winner || s.turn !== api.role || s.board.charAt(n) !== '0') return;
        var b = setCh(s.board, n, api.role === 'a' ? '1' : '2'), w = null;
        T_LINES.forEach(function (l) { var v = b.charAt(l[0]); if (!w && v !== '0' && v === b.charAt(l[1]) && v === b.charAt(l[2])) w = l; });
        Tudi.audio && Tudi.audio.play('tap');
        api.patch({ board: b, turn: other(api.role), winner: w ? api.role : (b.indexOf('0') < 0 ? 'draw' : ''), win: w ? w.join(',') : '' });
        paint();
      }
      function paint() {
        var s = api.state();
        for (var i = 0; i < 9; i++) {
          var v = s.board.charAt(i);
          cells[i].textContent = v === '1' ? '⛄' : v === '2' ? '🎄' : '';
          cells[i].className = 'ttt-cell' + (v !== '0' ? ' is-set' : '');
        }
        if (s.win) String(s.win).split(',').forEach(function (n) { cells[+n].classList.add('is-win'); });
        if (s.winner) status.textContent = '';
        else status.textContent = (s.turn === api.role ? 'Your move' : 'Waiting for ' + api.oppName + '…') + ' · you are ' + (api.role === 'a' ? '⛄' : '🎄');
        status.classList.toggle('is-turn', !s.winner && s.turn === api.role);
        if (s.winner) api.result(s.winner);
      }
      return { update: paint };
    }
  });

  // ---- Coal, Gift, Scissors ----
  var RPS = { coal: { e: '🪨', n: 'Coal', beats: 'scissors' }, gift: { e: '🎁', n: 'Gift', beats: 'coal' }, scissors: { e: '✂️', n: 'Scissors', beats: 'gift' } };
  GAMES.push({
    id: 'rps', title: 'Coal, Gift, Scissors', emoji: '🪨', blurb: 'Best of five. Gift wraps coal, coal breaks scissors.',
    init: function (round) { return { round: round, base: 1, cur: 1, picks: {} }; },
    mount: function (root, api) {
      var score = ui.el('p', { class: 'du-score' }), status = ui.el('p', { class: 'du-status' }), reveal = ui.el('div', { class: 'rps-reveal' });
      var btns = ui.el('div', { class: 'rps-btns' }), advancing = false;
      Object.keys(RPS).forEach(function (k) {
        btns.appendChild(ui.el('button', { type: 'button', class: 'rps-btn', onClick: function () { pick(k); } }, [
          ui.el('span', { class: 'rps-e', text: RPS[k].e }), ui.el('span', { text: RPS[k].n })
        ]));
      });
      root.appendChild(score); root.appendChild(reveal); root.appendChild(status); root.appendChild(btns);
      function pick(k) {
        var s = api.state(), r = 'r' + s.cur, mine = s.picks && s.picks[r] && s.picks[r][api.role];
        if (mine || over(s)) return;
        Tudi.audio && Tudi.audio.play('tap');
        api.put('picks/' + r + '/' + api.role, k);
        paint();
      }
      function outcome(a, b) { return a === b ? 'tie' : RPS[a].beats === b ? 'a' : 'b'; }
      function tally(s) {
        var w = { a: 0, b: 0 };
        for (var i = s.base; i < s.cur; i++) {
          var p = s.picks && s.picks['r' + i];
          if (p && p.a && p.b) { var o = outcome(p.a, p.b); if (o !== 'tie') w[o] += 1; }
        }
        var p2 = s.picks && s.picks['r' + s.cur];
        if (p2 && p2.a && p2.b) { var o2 = outcome(p2.a, p2.b); if (o2 !== 'tie') w[o2] += 1; }
        return w;
      }
      function over(s) { var w = tally(s); return w.a >= 3 || w.b >= 3; }
      function paint() {
        var s = api.state(), r = 'r' + s.cur, p = (s.picks && s.picks[r]) || {}, w = tally(s);
        var meK = api.role, opK = other(api.role);
        score.textContent = 'You ' + w[meK] + '  –  ' + w[opK] + ' ' + api.oppName + '   (first to 3)';
        clear(reveal);
        if (p.a && p.b) {
          var o = outcome(p.a, p.b);
          reveal.appendChild(ui.el('div', { class: 'rps-pair' }, [
            ui.el('span', { class: 'rps-big', text: RPS[p[meK]].e }), ui.el('span', { class: 'du-vs-mark', text: o === 'tie' ? 'TIE' : o === meK ? 'WIN' : 'LOSS' }), ui.el('span', { class: 'rps-big', text: RPS[p[opK]].e })
          ]));
          status.textContent = o === 'tie' ? 'Same pick. Go again!' : o === meK ? 'You win the round!' : api.oppName + ' wins the round.';
          if (over(s)) { api.result(w.a >= 3 ? 'a' : 'b'); return; }
          if (api.role === 'a' && !advancing) {
            advancing = true;
            setTimeout(function () { advancing = false; if (api.state().cur === s.cur) api.patch({ cur: s.cur + 1 }); }, 1700);
          }
        } else if (p[meK]) {
          status.textContent = 'Locked in ' + RPS[p[meK]].e + '. Waiting for ' + api.oppName + '…';
        } else {
          status.textContent = 'Round ' + (s.cur - s.base + 1) + ': pick one!';
        }
        var locked = !!p[meK] || over(s);
        Array.prototype.forEach.call(btns.children, function (b) { b.disabled = locked; });
      }
      return { update: paint, stop: function () { advancing = false; } };
    }
  });

  // ---- Trivia Face-off ----
  function triviaPool() {
    var b = Tudi.triviaBanks || {}, out = [];
    ['kids', 'grade', 'adults'].forEach(function (k) { (b[k] || []).forEach(function (q) { out.push(q); }); });
    return out;
  }
  GAMES.push({
    id: 'trivia', title: 'Trivia Face-off', emoji: '❓', blurb: 'Same 7 questions. Right and fast wins.',
    init: function (round) {
      var pool = Tudi.ui.shuffle(triviaPool()).slice(0, 7);
      var qs = pool.map(function (q) {
        var idx = Tudi.ui.shuffle(q.choices.map(function (c, i) { return i; }));
        return { q: q.q, c: idx.map(function (i) { return q.choices[i]; }), a: idx.indexOf(q.answer) };
      });
      return { round: round, qs: qs, ans: { q0: { seed: 1 } } };
    },
    mount: function (root, api) {
      var LIMIT = 12;
      var head = ui.el('p', { class: 'du-score' }), clock = ui.el('div', { class: 'du-clock' }, [ui.el('i')]);
      var qEl = ui.el('h3', { class: 'du-q' }), choices = ui.el('div', { class: 'du-choices' }), status = ui.el('p', { class: 'du-status' });
      root.appendChild(head); root.appendChild(clock); root.appendChild(qEl); root.appendChild(choices); root.appendChild(status);
      var shown = -1, revealing = false, revealed = {}, started = 0, tmr = 0, submitted = {};
      function ans(s, i, who) { var a = s.ans && s.ans['q' + i]; return a && a[who]; }
      function complete(s, i) { return !!(ans(s, i, 'a') && ans(s, i, 'b')); }
      function curIndex(s) { for (var i = 0; i < s.qs.length; i++) if (!complete(s, i)) return i; return -1; }
      function points(s) {
        var t = { a: 0, b: 0 };
        for (var i = 0; i < s.qs.length; i++) {
          if (!complete(s, i)) continue;
          var A = ans(s, i, 'a'), B = ans(s, i, 'b'), ca = A.c === s.qs[i].a, cb = B.c === s.qs[i].a;
          if (ca) t.a += 1; if (cb) t.b += 1;
          if (ca && cb) { if (A.ms < B.ms) t.a += 1; else if (B.ms < A.ms) t.b += 1; }
        }
        return t;
      }
      function submit(i, c) {
        if (submitted[i]) return;
        submitted[i] = true;
        clearInterval(tmr);
        api.put('ans/q' + i + '/' + api.role, { c: c, ms: Math.min(LIMIT * 1000, Date.now() - started) });
        render();
      }
      function showQuestion(s, i) {
        clearInterval(tmr);
        var q = s.qs[i];
        qEl.textContent = (i + 1) + '/' + s.qs.length + '  ' + q.q;
        clear(choices);
        q.c.forEach(function (text, n) { choices.appendChild(ui.el('button', { type: 'button', class: 'choice', text: text, onClick: function () { submit(i, n); } })); });
        started = Date.now();
        clock.firstChild.style.width = '100%';
        tmr = setInterval(function () {
          var left = Math.max(0, 1 - (Date.now() - started) / (LIMIT * 1000));
          clock.firstChild.style.width = (left * 100) + '%';
          if (left <= 0) submit(i, -1);
        }, 120);
      }
      function showReveal(s, i) {
        clearInterval(tmr);
        var q = s.qs[i], A = ans(s, i, 'a'), B = ans(s, i, 'b');
        Array.prototype.forEach.call(choices.children, function (b, n) {
          b.disabled = true;
          if (n === q.a) b.classList.add('is-correct');
          else if (n === ans(s, i, api.role).c) b.classList.add('is-wrong');
        });
        var mineR = ans(s, i, api.role).c === q.a, oppR = ans(s, i, other(api.role)).c === q.a;
        status.textContent = mineR && oppR ? (ans(s, i, api.role).ms <= ans(s, i, other(api.role)).ms ? 'Both right, you were faster! +2' : 'Both right, ' + api.oppName + ' was faster. +1') : mineR ? 'You got it! +1' : oppR ? api.oppName + ' got it.' : 'Nobody got it.';
      }
      function render() {
        var s = api.state();
        if (revealing || !s.qs) return;
        var i = curIndex(s), pt = points(s);
        head.textContent = 'You ' + pt[api.role] + '  –  ' + pt[other(api.role)] + ' ' + api.oppName;
        if (shown >= 0 && shown !== i && complete(s, shown) && !revealed[shown]) {
          revealing = true;
          showReveal(s, shown);
          setTimeout(function () { revealed[shown] = true; revealing = false; render(); }, 1800);
          return;
        }
        if (i === -1) {
          clear(choices); qEl.textContent = 'All done!'; status.textContent = '';
          clock.style.visibility = 'hidden';
          api.result(pt.a === pt.b ? 'draw' : pt.a > pt.b ? 'a' : 'b', 'Final: ' + pt.a + ' to ' + pt.b);
          return;
        }
        if (i !== shown) { shown = i; showQuestion(s, i); status.textContent = ''; }
        else if (ans(s, i, api.role)) {
          Array.prototype.forEach.call(choices.children, function (b, n) { b.disabled = true; if (n === ans(s, i, api.role).c) b.classList.add('is-picked'); });
          status.textContent = 'Locked in. Waiting for ' + api.oppName + '…';
        }
      }
      return { update: render, stop: function () { clearInterval(tmr); } };
    }
  });

  // ---- Arcade duels: the real app games, same level and same seed, best score wins ----
  var ARCADE = ['whack-gremlin', 'cane-snake', 'avatar-dash', 'snowflakes', 'word-scramble', 'memory', 'wire-up', 'duct-maze', 'thermostat', 'spot-difference', 'whats-missing', 'filter-swap'];
  var DUEL_LEVEL = 4;

  function seededRandom(seed) { var r = rng(seed); return r; }

  function arcadeGame(gid) {
    var reg = null;
    Tudi.games.all().forEach(function (g) { if (g.id === gid) reg = g; });
    if (!reg) return null;
    var BLURB = { 'whack-gremlin': 'Whack gremlins, skip the decoys.', 'cane-snake': 'Eat the canes fast.', 'avatar-dash': 'Jump and run.', snowflakes: 'Catch snow, dodge coal.', 'word-scramble': 'Unscramble the word.', memory: 'Match the cards.', 'wire-up': 'Connect the wires.', 'duct-maze': 'Move the air.', thermostat: 'Stop the needle.', 'spot-difference': 'Find what changed.', 'whats-missing': 'What left?', 'filter-swap': 'Sort the filters.' };
    return {
      id: 'arc-' + gid, arcade: gid, kind: 'arcade', title: reg.title, emoji: reg.icon, blurb: BLURB[gid] || 'Same game, best score wins.',
      init: function (round) { return { round: round, seed: Math.floor(Math.random() * 1e9), ready: {}, res: {} }; },
      mount: function (root, api) {
        var info = Tudi.levels.howTo(gid);
        var intro = ui.el('div', { class: 'du-intro-card' });
        var demo = ui.el('div', { class: 'du-demo' });
        demo.innerHTML = Tudi.levels.howtoSvg(info.kind, gid);
        var readyBtn = ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'I am ready!', onClick: function () { readyBtn.disabled = true; api.put('ready/' + api.role, true); } });
        var status = ui.el('p', { class: 'du-status' });
        intro.appendChild(demo);
        intro.appendChild(ui.el('p', { class: 'du-big', text: info.say }));
        intro.appendChild(ui.el('p', { class: 'fine', text: 'Same game for both of you. Highest score wins.' }));
        intro.appendChild(readyBtn);
        root.appendChild(intro);
        root.appendChild(status);

        var phase = 'intro', cleanup = null, handles = [], origRandom = null, finished = false, cd = 0, hud = null;
        function restore() { if (origRandom) { Math.random = origRandom; origRandom = null; } }

        function armTimer(seconds, onDone) {
          var fill = document.getElementById('round-timer-fill');
          var read = document.getElementById('round-timer-read');
          var handle = Tudi.ui.startTimer(null, seconds * 1000, function () { if (onDone) onDone(); });
          var iv = setInterval(function () {
            var left = Math.ceil(handle.fractionLeft() * seconds);
            if (fill) fill.style.transform = 'scaleX(' + handle.fractionLeft() + ')';
            if (read) read.textContent = left + 's';
          }, 200);
          var h = { stop: function () { handle.stop(); clearInterval(iv); }, fractionLeft: function () { return handle.fractionLeft(); }, elapsed: function () { return Math.round((1 - handle.fractionLeft()) * seconds * 1000); } };
          handles.push(h);
          return h;
        }
        function countUp(par) {
          var read = document.getElementById('round-timer-read');
          var handle = Tudi.ui.startCountUp(function (elapsed) { if (read) { var t = Math.round(elapsed / 1000); read.textContent = Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); } });
          var h = { stop: function () { handle.stop(); }, elapsed: function () { return handle.elapsed(); }, fractionLeft: function () { return handle.fractionLeft((par || 45) * 1000); } };
          handles.push(h);
          return h;
        }

        function begin() {
          phase = 'play';
          clear(root);
          bodyEl.classList.add('is-playing');
          hud = ui.el('div', { class: 'du-hud' }, [
            ui.el('span', { class: 'du-hud-title', text: 'Go!' }),
            ui.el('span', { class: 'timer-readout', id: 'round-timer-read', text: '' })
          ]);
          var bar = ui.el('div', { class: 'timer round-timer', id: 'round-timer' }, [ui.el('div', { class: 'timer-fill', id: 'round-timer-fill' })]);
          var oppLine = ui.el('p', { class: 'du-oppline', id: 'du-oppline', text: api.oppName + ' is playing too…' });
          var gameRoot = ui.el('div', { id: 'game-root', class: 'game-root du-gameroot' });
          root.appendChild(hud); root.appendChild(bar); root.appendChild(oppLine); root.appendChild(gameRoot);
          var params = Tudi.levels.params(gid, DUEL_LEVEL);
          origRandom = Math.random;
          Math.random = seededRandom(api.state().seed || 1);
          var me0 = me();
          try {
            cleanup = reg.start(gameRoot, {
              player: me0, level: DUEL_LEVEL, params: params,
              difficulty: Tudi.levels.legacy(10, DUEL_LEVEL, params),
              arm: armTimer, countUp: countUp,
              onFinish: function (pack) { done(pack); }
            });
          } catch (err) { restore(); done({ score: 0 }); }
        }

        function done(pack) {
          if (finished) return;
          finished = true;
          restore();
          handles.forEach(function (h) { h.stop(); });
          var sc = Math.round((pack && pack.score) || 0);
          setTimeout(function () {
            if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
            phase = 'wait';
            clear(root);
            bodyEl.classList.remove('is-playing');
            root.appendChild(ui.el('p', { class: 'du-big', text: 'You scored ' + sc }));
            root.appendChild(ui.el('p', { class: 'du-status', id: 'du-waitline', text: 'Waiting for ' + api.oppName + ' to finish…' }));
            api.put('res/' + api.role, sc);
          }, 900);
        }

        function update() {
          var s = api.state(), rd = s.ready || {}, rs = s.res || {};
          var opp = other(api.role);
          if (phase === 'intro') {
            if (rd[api.role] && rd[opp] && !cd) {
              cd = 3;
              readyBtn.style.display = 'none';
              status.textContent = 'Get set… 3';
              var iv = setInterval(function () {
                cd -= 1;
                if (cd <= 0) { clearInterval(iv); begin(); } else status.textContent = 'Get set… ' + cd;
              }, 900);
            } else if (rd[api.role] && !cd) status.textContent = 'Waiting for ' + api.oppName + ' to be ready…';
            else if (!cd) status.textContent = 'Tap ready when you are. You both start together.';
          }
          var line = document.getElementById('du-oppline');
          if (line && rs[opp] !== undefined) line.textContent = api.oppName + ' has finished!';
          if (rs.a !== undefined && rs.b !== undefined) {
            restore();
            if (phase === 'play') return; // let my own game finish first
            bodyEl.classList.remove('is-playing');
            var A = rs.a, B = rs.b;
            Array.prototype.slice.call(root.children).forEach(function (n) { if (!n.classList.contains('du-result')) n.remove(); });
            api.result(A === B ? 'draw' : A > B ? 'a' : 'b', 'Final: ' + (api.role === 'a' ? A : B) + ' to ' + (api.role === 'a' ? B : A) + ' (you first)');
          }
        }
        return { update: update, stop: function () { restore(); handles.forEach(function (h) { h.stop(); }); if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignore */ } } bodyEl.classList.remove('is-playing'); } };
      }
    };
  }
  ARCADE.forEach(function (gid) { var g = arcadeGame(gid); if (g) GAMES.unshift(g); });
  // keep arcade in the listed order after unshift reversal
  (function () { var arc = GAMES.filter(function (g) { return g.kind === 'arcade'; }).reverse(); var rest = GAMES.filter(function (g) { return g.kind !== 'arcade'; }); GAMES.length = 0; arc.concat(rest).forEach(function (g) { GAMES.push(g); }); })();

  /* ---------------- open / close ---------------- */

  function open() {
    if (!net || !net.enabled || !me()) return;
    if (overlay) return;
    overlay = ui.el('div', { class: 'du-overlay', role: 'dialog', 'aria-label': 'Duels' });
    bodyEl = ui.el('div', { class: 'du-body' });
    overlay.appendChild(bodyEl);
    document.body.appendChild(overlay);
    lobby();
  }

  Tudi.duels = { open: open, close: close, enabled: function () { return !!(net && net.enabled); } };
})(window.Tudi = window.Tudi || {});
