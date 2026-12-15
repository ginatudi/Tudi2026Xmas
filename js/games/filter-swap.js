(function (Tudi) {
  'use strict';

  /**
   * Filter Sort. Racks hold stacks of HVAC filters. Move the top filter(s) from
   * one rack onto another, but only onto the same size (or into an empty rack).
   * Sort until every rack holds a single size.
   */
  var SIZES = ['16×20', '16×25', '20×25', '20×30', '14×25', '14×20', '20×20', '24×24'];
  var COLORS = {
    '16×20': ['#6fa8ff', '#2a5fc4'], '16×25': ['#5af0b2', '#0f8a56'], '20×25': ['#ff6b84', '#a4142b'], '20×30': ['#ffd24a', '#c98a00'],
    '14×25': ['#d2b0ff', '#6d3fc4'], '14×20': ['#ffa75a', '#c24f10'], '20×20': ['#8ff0e6', '#127a6b'], '24×24': ['#ffa8c8', '#b83a78']
  };
  var CAP = 4;

  function deal(kinds, empties) {
    var racks = [], stack = [], i, j;
    for (i = 0; i < kinds; i++) for (j = 0; j < CAP; j++) stack.push(i);
    var guard = 0, ok = false;
    while (!ok && guard < 50) {
      guard += 1;
      stack = Tudi.ui.shuffle(stack);
      racks = [];
      for (i = 0; i < kinds; i++) racks.push(stack.slice(i * CAP, (i + 1) * CAP));
      ok = !racks.some(function (r) { return r.every(function (v) { return v === r[0]; }); });
    }
    for (i = 0; i < empties; i++) racks.push([]);
    return racks;
  }

  Tudi.games.register({
    id: 'filter-swap',
    title: 'Filter Sort',
    tag: 'brain',
    description: 'Stack the filters so every rack holds one size. You can only stack on the same size.',
    icon: '📦',
    accent: '#c4965a',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var params = ctx.params || {};
      var kinds = [3, 3, 4, 4, 5, 5, 6, 6, 7, 8][Math.max(0, Math.min(9, level - 1))];
      var picks = Tudi.ui.shuffle(SIZES.slice()).slice(0, kinds);
      var racks = deal(kinds, 2);
      var par = params.seconds || 70;
      var timer = ctx.countUp ? ctx.countUp(par) : null;
      var parMoves = kinds * 3 + 1;
      var moves = 0;
      var selected = -1;
      var history = [];
      var dead = false;

      var status = Tudi.ui.el('p', { class: 'timer-readout', text: '' });
      var warn = Tudi.ui.el('p', { class: 'fs-warn', 'aria-live': 'assertive', text: '' });
      var warnT = 0;
      function say(t) { warn.textContent = t; warn.classList.add('is-on'); clearTimeout(warnT); warnT = setTimeout(function () { warn.classList.remove('is-on'); }, 2600); }
      var board = Tudi.ui.el('div', { class: 'fs-board' });
      var cols = racks.length <= 5 ? racks.length : Math.ceil(racks.length / 2);
      board.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      var els = racks.map(function (r, i) {
        var b = Tudi.ui.el('button', { type: 'button', class: 'fs-rack', 'aria-label': 'Rack ' + (i + 1) });
        b.addEventListener('click', function () { tap(i); });
        board.appendChild(b);
        return b;
      });

      function sorted(rack) { return rack.length === CAP && rack.every(function (v) { return v === rack[0]; }); }
      function topRun(rack) {
        var n = 0;
        for (var i = rack.length - 1; i >= 0 && rack[i] === rack[rack.length - 1]; i--) n += 1;
        return n;
      }
      function canMove(a, b) {
        if (a === b || !racks[a].length) return false;
        var run = topRun(racks[a]);
        if (racks[b].length + 1 > CAP) return false;
        if (racks[b].length && racks[b][racks[b].length - 1] !== racks[a][racks[a].length - 1]) return false;
        return run > 0;
      }
      function paint() {
        var done = 0;
        racks.forEach(function (rack, i) {
          var el = els[i];
          el.innerHTML = '';
          var ok = sorted(rack);
          if (ok) done += 1;
          el.classList.toggle('is-done', ok);
          el.classList.toggle('is-sel', i === selected);
          var lift = i === selected ? topRun(rack) : 0;
          rack.forEach(function (v, k) {
            var c = COLORS[picks[v]];
            var box = Tudi.ui.el('div', { class: 'fs-box' + (k >= rack.length - lift ? ' is-lift' : '') });
            box.style.background = 'linear-gradient(180deg,' + c[0] + ',' + c[1] + ')';
            box.innerHTML = '<span class="fs-pleats"></span><b>' + picks[v] + '</b>';
            el.appendChild(box);
          });
        });
        status.textContent = done + ' of ' + kinds + ' racks sorted · ' + moves + ' moves';
        return done;
      }
      function tap(i) {
        if (dead) return;
        if (selected < 0) {
          if (!racks[i].length || sorted(racks[i])) return;
          selected = i; Tudi.audio.play('tap'); paint(); return;
        }
        if (selected === i) { selected = -1; paint(); return; }
        if (canMove(selected, i)) {
          history.push(JSON.stringify(racks));
          var run = topRun(racks[selected]);
          var room = CAP - racks[i].length;
          var count = Math.min(run, room);
          for (var n = 0; n < count; n++) racks[i].push(racks[selected].pop());
          moves += 1;
          selected = -1;
          Tudi.audio.play(sorted(racks[i]) ? 'good' : 'tap');
          if (paint() === kinds) finish(true);
        } else {
          Tudi.audio.play('bad');
          var src = racks[selected], dst = racks[i];
          if (dst.length >= CAP) say('That rack is full. Each rack holds ' + CAP + '.');
          else if (dst.length && dst[dst.length - 1] !== src[src.length - 1]) say("Can't stack that. A filter only goes on the same size, or into an empty rack.");
          else say("Can't move that one.");
          if (racks[i].length && !sorted(racks[i])) selected = i; else selected = -1;
          paint();
        }
      }
      function undo() {
        if (dead || !history.length) return;
        racks = JSON.parse(history.pop());
        moves = Math.max(0, moves - 1);
        selected = -1;
        paint();
      }
      function finish(done) {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var sortedCount = racks.filter(sorted).length;
        var accuracy = done ? 350 + 350 * Math.min(1, parMoves / Math.max(parMoves, moves)) : 350 * (sortedCount / kinds);
        var left = done && timer ? timer.fractionLeft() : 0;
        var pack = Tudi.score.pack(accuracy, Math.round(300 * left));
        pack.timeMs = timer ? timer.elapsed() : 0;
        Tudi.audio.play(done ? 'ok' : 'bad');
        setTimeout(function () { if (ctx.onFinish) ctx.onFinish(pack); }, done ? 700 : 100);
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack fit-game' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Tap a rack, then tap where it goes. Same size only.' }),
        status,
        warn,
        Tudi.ui.el('div', { class: 'fs-wrap' }, [board]),
        Tudi.ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Undo', onClick: undo })
      ]));
      paint();
      var cap = setInterval(function () { if (!dead && timer && timer.elapsed() > par * 2200) finish(false); }, 1000);
      return function () { dead = true; clearInterval(cap); if (timer) timer.stop(); };
    }
  });
})(window.Tudi = window.Tudi || {});
