(function (Tudi) {
  'use strict';

  var COLORS = [
    { id: 'red', hex: '#E82429' },
    { id: 'blue', hex: '#3768A0' },
    { id: 'cyan', hex: '#6fd4ff' },
    { id: 'gold', hex: '#F5C518' },
    { id: 'mint', hex: '#3ee0a2' },
    { id: 'crimson', hex: '#A41935' },
    { id: 'violet', hex: '#8b6cff' },
    { id: 'orange', hex: '#f08a3c' },
    { id: 'pink', hex: '#ff7aa2' },
    { id: 'lime', hex: '#b6e34a' },
    { id: 'navy', hex: '#1d4e89' },
    { id: 'white', hex: '#e8f4ff' }
  ];

  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - c / 2;
    var r = 0;
    var g = 0;
    var b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    function hex(v) {
      var n = Math.round((v + m) * 255);
      var s2 = n.toString(16);
      return s2.length === 1 ? '0' + s2 : s2;
    }
    return '#' + hex(r) + hex(g) + hex(b);
  }

  function makeSet(count, similar) {
    if (!similar) return Tudi.ui.shuffle(COLORS).slice(0, count);
    var base = Math.random() * 360;
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push({ id: 'c' + i, hex: hsl(base + i * 16, 0.62, 0.52) });
    }
    return out;
  }

  Tudi.games.register({
    id: 'wire-up',
    title: 'Wire It Up',
    tag: 'brain',
    description: 'Drag each wire to the matching terminal.',
    icon: '🔌',
    accent: '#F5C518',
    start: function (container, ctx) {
      var params = ctx.params || { count: 4, seconds: 40, similar: false, rotate: false, decoys: 0, crossed: false };
      var wires = makeSet(params.count, params.similar);
      var decoys = [];
      for (var d = 0; d < (params.decoys || 0); d++) {
        decoys.push({ id: 'decoy' + d, hex: hsl(Math.random() * 360, 0.55, 0.5), decoy: true });
      }
      var right = Tudi.ui.shuffle(wires.concat(decoys));
      var links = {};
      var done = false;
      var wrongDrops = 0;
      var board = Tudi.ui.el('div', { class: 'wire-board' + (wires.length > 6 ? ' wire-tall' : '') });
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'wire-svg');
      board.appendChild(svg);
      var leftCol = Tudi.ui.el('div', { class: 'wire-col' });
      var rightCol = Tudi.ui.el('div', { class: 'wire-col' });
      board.appendChild(leftCol);
      board.appendChild(rightCol);
      var drag = null;
      var timer = ctx.countUp ? ctx.countUp(params.seconds) : null;

      function portCenter(node) {
        var boardRect = board.getBoundingClientRect();
        var rect = node.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - boardRect.left,
          y: rect.top + rect.height / 2 - boardRect.top
        };
      }

      function line(a, b, color, width, opacity) {
        var el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        el.setAttribute('x1', a.x);
        el.setAttribute('y1', a.y);
        el.setAttribute('x2', b.x);
        el.setAttribute('y2', b.y);
        el.setAttribute('stroke', color);
        el.setAttribute('stroke-width', String(width || 6));
        el.setAttribute('stroke-linecap', 'round');
        if (opacity) el.setAttribute('opacity', String(opacity));
        svg.appendChild(el);
      }

      function redraw(extra) {
        var w = board.clientWidth || 1;
        var h = board.clientHeight || 1;
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.innerHTML = '';
        if (params.crossed) {
          wires.forEach(function (wire, index) {
            var from = leftCol.querySelector('[data-id="' + wire.id + '"]');
            var wrong = right[(index + 2) % right.length];
            var to = rightCol.querySelector('[data-id="' + wrong.id + '"]');
            if (from && to) line(portCenter(from), portCenter(to), '#6fd4ff', 3, 0.28);
          });
        }
        Object.keys(links).forEach(function (id) {
          var from = leftCol.querySelector('[data-id="' + id + '"]');
          var to = rightCol.querySelector('[data-id="' + links[id] + '"]');
          if (from && to) line(portCenter(from), portCenter(to), from.getAttribute('data-color'), 6);
        });
        if (extra) line(extra.a, extra.b, extra.color, 6);
      }

      function matched() {
        var good = 0;
        wires.forEach(function (wire) {
          if (links[wire.id] === wire.id) good += 1;
        });
        return good;
      }

      function finish(complete) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        var ratio = matched() / wires.length;
        var left = complete ? (timer ? timer.fractionLeft() : 0) : 0;
        var penalty = Math.min(wrongDrops * 35, 420);
        var pack = Tudi.score.pack(Math.max(ratio ? 280 : 0, 700 * ratio - penalty), 300 * ratio * left * (1 - penalty / 700));
        pack.timeMs = timer && timer.elapsed ? timer.elapsed() : 0;
        Tudi.audio.play(ratio === 1 ? 'ok' : 'bad');
        setTimeout(function () { ctx.onFinish(pack); }, 350);
      }

      wires.forEach(function (wire) {
        var node = Tudi.ui.el('button', {
          type: 'button',
          class: 'wire-port',
          'data-id': wire.id,
          'data-color': wire.hex,
          'aria-label': 'Wire'
        });
        node.style.background = wire.hex;
        node.addEventListener('pointerdown', function (event) {
          if (done) return;
          node.setPointerCapture(event.pointerId);
          drag = { id: wire.id, color: wire.hex, pointer: event.pointerId };
          delete links[wire.id];
        });
        node.addEventListener('pointermove', function (event) {
          if (!drag || drag.pointer !== event.pointerId) return;
          var boardRect = board.getBoundingClientRect();
          redraw({
            a: portCenter(node),
            b: { x: event.clientX - boardRect.left, y: event.clientY - boardRect.top },
            color: drag.color
          });
        });
        node.addEventListener('pointerup', function (event) {
          if (!drag || drag.pointer !== event.pointerId) return;
          var hit = document.elementFromPoint(event.clientX, event.clientY);
          var port = hit && hit.closest ? hit.closest('.wire-port') : null;
          if (port && rightCol.contains(port)) {
            var taken = port.getAttribute('data-id');
            Object.keys(links).forEach(function (key) {
              if (links[key] === taken) delete links[key];
            });
            links[drag.id] = taken;
            if (taken !== drag.id) wrongDrops += 1;
            Tudi.audio.play(taken === drag.id ? 'ok' : 'tap');
          }
          drag = null;
          redraw();
          if (matched() === wires.length) finish(true);
        });
        leftCol.appendChild(node);
      });

      right.forEach(function (wire) {
        var node = Tudi.ui.el('button', {
          type: 'button',
          class: 'wire-port',
          'data-id': wire.id,
          'aria-label': 'Terminal'
        });
        node.style.boxShadow = 'inset 0 0 0 6px ' + wire.hex;
        if (params.rotate) node.style.transform = 'rotate(180deg)';
        rightCol.appendChild(node);
      });

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Drag each wire to its color.' }),
        board
      ]));
      requestAnimationFrame(function () { redraw(); });
      return function () {
        done = true;
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
