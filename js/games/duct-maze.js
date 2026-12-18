(function (Tudi) {
  'use strict';

  var DIRS = [
    { x: 0, y: -1, name: 'n', back: 's' },
    { x: 1, y: 0, name: 'e', back: 'w' },
    { x: 0, y: 1, name: 's', back: 'n' },
    { x: -1, y: 0, name: 'w', back: 'e' }
  ];

  function shuffle(list) {
    return Tudi.ui.shuffle(list);
  }

  function build(n, scramble) {
    var cells = [];
    var i;
    for (i = 0; i < n * n; i++) cells.push({ n: 0, e: 0, s: 0, w: 0, rot: 0 });
    var seen = {};
    function id(x, y) { return y * n + x; }
    function walk(x, y) {
      seen[id(x, y)] = true;
      shuffle(DIRS).forEach(function (dir) {
        var nx = x + dir.x;
        var ny = y + dir.y;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n || seen[id(nx, ny)]) return;
        cells[id(x, y)][dir.name] = 1;
        cells[id(nx, ny)][dir.back] = 1;
        walk(nx, ny);
      });
    }
    walk(0, 0);
    var order = [];
    for (var k = 0; k < cells.length; k++) order.push(k);
    shuffle(order);
    var limit = scramble == null || scramble <= 0 ? cells.length : Math.min(cells.length, scramble);
    for (var s = 0; s < limit; s++) cells[order[s]].rot = 1 + Math.floor(Math.random() * 3);
    return cells;
  }

  function openings(cell) {
    var order = [cell.n, cell.e, cell.s, cell.w];
    var names = ['n', 'e', 's', 'w'];
    var out = {};
    names.forEach(function (name, index) {
      out[name] = order[(index - cell.rot + 4) % 4];
    });
    return out;
  }

  function connectedCount(cells, n) {
    var seen = {};
    var stack = [0];
    seen[0] = true;
    while (stack.length) {
      var cur = stack.pop();
      var x = cur % n;
      var y = Math.floor(cur / n);
      var open = openings(cells[cur]);
      DIRS.forEach(function (dir) {
        if (!open[dir.name]) return;
        var nx = x + dir.x;
        var ny = y + dir.y;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) return;
        var next = ny * n + nx;
        var back = openings(cells[next]);
        if (!back[dir.back] || seen[next]) return;
        seen[next] = true;
        stack.push(next);
      });
    }
    return Object.keys(seen).length;
  }

  Tudi.games.register({
    id: 'duct-maze',
    title: 'Duct Maze',
    tag: 'brain',
    description: 'Rotate ducts so air reaches every room.',
    icon: '🔄',
    accent: '#3768A0',
    start: function (container, ctx) {
      var params = ctx.params || { size: 4, seconds: 55, moveLimit: 0 };
      var size = params.size;
      var cells = build(size, params.scramble);
      var done = false;
      var moves = 0;
      var grid = Tudi.ui.el('div', { class: 'duct-grid' });
      grid.style.gridTemplateColumns = 'repeat(' + size + ', minmax(0, 1fr))';
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });

      function paint() {
        var linked = connectedCount(cells, size);
        feedback.textContent = linked + ' / ' + cells.length + ' sections linked to the air handler.' + (params.moveLimit ? ' ' + Math.max(0, params.moveLimit - moves) + ' turns left.' : '');
        if (linked === cells.length && !done) {
          done = true;
          if (timer) timer.stop();
          var left = timer ? timer.fractionLeft() : 0;
          var pack = Tudi.score.fromRatio(1, left);
          pack.timeMs = timer && timer.elapsed ? timer.elapsed() : 0;
          Tudi.audio.play('ok');
          setTimeout(function () { ctx.onFinish(pack); }, 400);
        } else if (params.moveLimit && moves >= params.moveLimit && !done) {
          done = true;
          if (timer) timer.stop();
          Tudi.audio.play('bad');
          setTimeout(function () { ctx.onFinish(Tudi.score.fromRatio(linked / cells.length, 0)); }, 400);
        }
      }

      cells.forEach(function (cell, index) {
        var button = Tudi.ui.el('button', {
          type: 'button',
          class: 'duct-tile' + (index === 0 ? ' is-handler' : ''),
          'aria-label': index === 0 ? 'Air handler' : 'Duct'
        });
        button.addEventListener('click', function () {
          if (done) return;
          cell.rot = (cell.rot + 1) % 4;
          moves += 1;
          draw(button, cell, index);
          Tudi.audio.play('tap');
          paint();
        });
        draw(button, cell, index);
        grid.appendChild(button);
      });

      function draw(button, cell, index) {
        var open = openings(cell);
        button.innerHTML = '';
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        function arm(x1, y1, x2, y2) {
          var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', x1);
          line.setAttribute('y1', y1);
          line.setAttribute('x2', x2);
          line.setAttribute('y2', y2);
          line.setAttribute('stroke', '#6fd4ff');
          line.setAttribute('stroke-width', '14');
          line.setAttribute('stroke-linecap', 'square');
          svg.appendChild(line);
        }
        if (open.n) arm(50, 50, 50, 0);
        if (open.e) arm(50, 50, 100, 50);
        if (open.s) arm(50, 50, 50, 100);
        if (open.w) arm(50, 50, 0, 50);
        var hub = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        hub.setAttribute('cx', '50');
        hub.setAttribute('cy', '50');
        hub.setAttribute('r', '8');
        hub.setAttribute('fill', index === 0 ? '#E82429' : '#6fd4ff');
        svg.appendChild(hub);
        button.appendChild(svg);
      }

      var timer = ctx.countUp ? ctx.countUp(params.seconds) : null;
      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Tap a duct to turn it.' }),
        Tudi.ui.el('p', { class: 'fine', text: 'The red hub is the air handler. Link every section.' }),
        grid,
        feedback
      ]));
      paint();
      return function () {
        done = true;
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
