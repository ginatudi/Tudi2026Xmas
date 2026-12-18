(function (Tudi) {
  'use strict';

  /**
   * Picture Puzzle (id kept as square-up). A Christmas picture is cut into tiles
   * and scrambled. Tap one tile, then another, to swap them. Tiles in the right
   * place lock with a glow. Fewer swaps and a faster time score higher.
   */
  function stars(seed, n, w, h) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var x = (i * 53 + seed * 17) % w, y = ((i * 91 + seed * 31) % h);
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.8 + (i % 3) * 0.6) + '" fill="#fff" opacity="' + (0.35 + (i % 4) * 0.15) + '"/>';
    }
    return out;
  }
  function house(x, y, w, h, wall, roof, lit) {
    var win = '';
    for (var i = 0; i < lit; i++) win += '<rect x="' + (x + 6 + i * 14) + '" y="' + (y + 10) + '" width="9" height="11" rx="1.5" fill="#ffe27a"/>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + wall + '"/>' +
      '<path d="M' + (x - 4) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - 16) + ' L' + (x + w + 4) + ' ' + y + ' Z" fill="' + roof + '"/>' +
      '<path d="M' + (x - 4) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - 16) + ' L' + (x + w + 4) + ' ' + y + ' L' + (x + w + 4) + ' ' + (y + 3) + ' L' + (x - 4) + ' ' + (y + 3) + ' Z" fill="#fff" opacity="0.5"/>' +
      win + '<rect x="' + (x + w - 14) + '" y="' + (y + h - 16) + '" width="9" height="16" rx="2" fill="#6b3a1f"/>';
  }
  function pine(x, y, h, c) {
    return '<path d="M' + x + ' ' + (y - h) + ' L' + (x + h * 0.34) + ' ' + y + ' L' + (x - h * 0.34) + ' ' + y + ' Z" fill="' + c + '"/>' +
      '<path d="M' + x + ' ' + (y - h * 0.62) + ' L' + (x + h * 0.4) + ' ' + (y + h * 0.1) + ' L' + (x - h * 0.4) + ' ' + (y + h * 0.1) + ' Z" fill="' + c + '" opacity="0.85"/>' +
      '<rect x="' + (x - 2) + '" y="' + (y + h * 0.1) + '" width="4" height="7" fill="#5a3a1c"/>';
  }
  function snowman(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cy="-10" r="14" fill="#fff"/><circle cy="-32" r="10" fill="#fff"/>' +
      '<circle cx="-3" cy="-34" r="1.4" fill="#222"/><circle cx="3" cy="-34" r="1.4" fill="#222"/><path d="M0 -31 L9 -29 L0 -28 Z" fill="#ff8a1f"/>' +
      '<rect x="-9" y="-46" width="18" height="4" fill="#222"/><rect x="-6" y="-56" width="12" height="11" fill="#222"/><path d="M-9 -22 Q0 -17 9 -22" stroke="#d6203a" stroke-width="3" fill="none"/>' +
      '<circle cy="-12" r="1.6" fill="#222"/><circle cy="-6" r="1.6" fill="#222"/></g>';
  }
  var SCENES = [
    function village() {
      return '<defs><linearGradient id="pzA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14183c"/><stop offset="0.6" stop-color="#5b3b86"/><stop offset="1" stop-color="#e48a7a"/></linearGradient></defs>' +
        '<rect width="192" height="192" fill="url(#pzA)"/>' + stars(1, 30, 192, 80) +
        '<circle cx="150" cy="30" r="15" fill="#fff6d6"/><circle cx="145" cy="26" r="15" fill="#5b3b86" opacity="0.25"/>' +
        '<path d="M0 118 L30 76 L56 108 L86 64 L124 112 L156 80 L192 116 V192 H0Z" fill="#6c5fa8"/><path d="M86 64 L97 80 L86 76 L76 82Z M30 76 L38 88 L30 84 L22 90Z" fill="#fff"/>' +
        '<path d="M0 130 Q50 112 100 128 T192 124 V192 H0Z" fill="#2a3b66"/>' +
        house(14, 112, 40, 30, '#b5483a', '#7b2530', 2) + house(70, 118, 34, 26, '#d99a3a', '#7b2530', 2) + house(124, 108, 48, 34, '#4a7d9a', '#27425a', 3) +
        pine(60, 150, 34, '#0f5a3a') + pine(112, 152, 28, '#146b45') + pine(182, 150, 30, '#0f5a3a') +
        '<path d="M0 150 Q48 140 96 152 T192 150 V192 H0Z" fill="#f2faff"/><path d="M0 170 Q60 160 120 172 T192 168 V192 H0Z" fill="#d6e9f7"/>' +
        snowman(150, 176, 0.8) +
        '<path d="M16 176 v-24 a6 6 0 1 1 12 0" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M16 176 v-24 a6 6 0 1 1 12 0" stroke="#d6203a" stroke-width="3.5" stroke-dasharray="3 3" fill="none"/>' +
        '<path d="M0 108 Q48 96 96 108 T192 104" stroke="#444" stroke-width="1.2" fill="none"/>' +
        [10, 40, 70, 100, 130, 160, 188].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (104 + (i % 2) * 3) + '" r="2.4" fill="' + ['#ff5a5e', '#ffe27a', '#6ff0b0', '#6fd4ff'][i % 4] + '"/>'; }).join('');
    },
    function sleigh() {
      return '<defs><linearGradient id="pzB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a26"/><stop offset="1" stop-color="#1d6d8f"/></linearGradient><linearGradient id="pzAur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3dffb0" stop-opacity="0"/><stop offset="0.5" stop-color="#3dffb0" stop-opacity="0.6"/><stop offset="1" stop-color="#9a6bff" stop-opacity="0"/></linearGradient></defs>' +
        '<rect width="192" height="192" fill="url(#pzB)"/>' + stars(5, 40, 192, 100) +
        '<path d="M0 40 Q50 10 100 38 T192 30 V62 Q140 80 96 56 T0 70Z" fill="url(#pzAur)"/>' +
        '<g transform="translate(30 56)"><path d="M0 24 Q10 30 52 28 L64 12 L56 12 L50 20 L8 18Z" fill="#d6203a"/><path d="M-4 34 Q30 40 62 30" stroke="#ffd24a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="36" cy="10" r="7" fill="#fff"/><path d="M30 6 L38 -4 L44 8Z" fill="#d6203a"/><rect x="14" y="8" width="18" height="14" rx="3" fill="#2f9c5a"/><rect x="18" y="4" width="10" height="6" fill="#ffd24a"/></g>' +
        '<g fill="#8a5a2e"><ellipse cx="108" cy="78" rx="11" ry="6"/><circle cx="120" cy="72" r="5"/><ellipse cx="136" cy="76" rx="11" ry="6"/><circle cx="148" cy="70" r="5"/></g><circle cx="152" cy="71" r="2" fill="#ff3b3b"/><path d="M76 84 L106 78 M126 80 L136 76" stroke="#ffd24a" stroke-width="1.5"/>' +
        '<path d="M0 132 L192 132 V192 H0Z" fill="#9db9cf"/><path d="M0 128 H192 V138 H0Z" fill="#fff"/>' +
        '<rect x="14" y="98" width="54" height="34" fill="#5b6b7d"/><rect x="18" y="104" width="46" height="5" fill="#8a96a3"/><rect x="18" y="114" width="46" height="5" fill="#8a96a3"/><text x="41" y="128" text-anchor="middle" font-size="9" font-weight="700" fill="#ffd24a" font-family="sans-serif">RTU</text>' +
        '<rect x="132" y="96" width="14" height="36" fill="#a24a3a"/><rect x="130" y="94" width="18" height="5" fill="#7b2530"/><circle cx="142" cy="82" r="6" fill="#fff" opacity="0.5"/><circle cx="148" cy="70" r="8" fill="#fff" opacity="0.35"/>' +
        [4, 22, 40, 58, 76, 94, 112, 130, 148, 166, 184].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (140 + (i % 2) * 5) + '" r="3.2" fill="' + ['#ff5a5e', '#ffe27a', '#6ff0b0', '#6fd4ff'][i % 4] + '"/>'; }).join('') +
        '<path d="M0 150 H192" stroke="#46566a" stroke-width="1.4"/>' + pine(96, 186, 34, '#0f5a3a') + pine(170, 190, 40, '#146b45') + pine(24, 188, 30, '#146b45') +
        '<g transform="translate(70 168)"><circle r="6" fill="#222"/><ellipse cx="0" cy="5" rx="4" ry="5" fill="#fff"/><path d="M-1 -1 L4 1 L-1 2Z" fill="#ff8a1f"/></g>';
    },
    function room() {
      return '<defs><linearGradient id="pzC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b1d2e"/><stop offset="1" stop-color="#4a1020"/></linearGradient></defs>' +
        '<rect width="192" height="192" fill="url(#pzC)"/>' +
        '<rect x="0" y="150" width="192" height="42" fill="#7a4b2b"/><path d="M0 150 H192" stroke="#4a2a14" stroke-width="3"/>' +
        '<rect x="14" y="22" width="44" height="52" rx="3" fill="#14304f" stroke="#e8c27a" stroke-width="4"/><path d="M36 22 V74 M14 48 H58" stroke="#e8c27a" stroke-width="2"/>' + stars(3, 8, 44, 40).replace(/cx="(\d+)"/g, function (m, v) { return 'cx="' + (14 + parseInt(v, 10)) + '"'; }).replace(/cy="(\d+)"/g, function (m, v) { return 'cy="' + (22 + parseInt(v, 10) % 50) + '"'; }) +
        '<rect x="104" y="64" width="72" height="88" fill="#6b3a24"/><rect x="112" y="74" width="56" height="78" fill="#1c0f0a"/><path d="M118 152 Q140 116 162 152Z" fill="#ff8a1f"/><path d="M126 152 Q140 128 154 152Z" fill="#ffd24a"/><rect x="98" y="58" width="84" height="9" rx="3" fill="#8a5a3a"/>' +
        ['#d6203a', '#2f9c5a', '#ffd24a'].map(function (c, i) { return '<path d="M' + (112 + i * 22) + ' 67 v16 h10 v-6 h-5 v-10Z" fill="' + c + '"/><rect x="' + (112 + i * 22) + '" y="67" width="8" height="4" fill="#fff"/>'; }).join('') +
        pine(60, 148, 70, '#146b45') + '<path d="M60 70 l4 7 8 1 -6 5 2 8 -8 -4 -8 4 2 -8 -6 -5 8 -1Z" fill="#ffd24a"/>' +
        [[52, 96, '#ff5a5e'], [68, 112, '#6fd4ff'], [50, 126, '#ffd24a'], [70, 134, '#ff5a5e'], [58, 106, '#fff']].map(function (o) { return '<circle cx="' + o[0] + '" cy="' + o[1] + '" r="3.6" fill="' + o[2] + '"/>'; }).join('') +
        [['#d6203a', 18, 150, 22, 16], ['#2f9c5a', 36, 156, 18, 12], ['#3a74d8', 128, 156, 22, 18], ['#ffd24a', 154, 160, 18, 14], ['#9a6bff', 90, 158, 14, 10]].map(function (b) { return '<rect x="' + b[1] + '" y="' + b[2] + '" width="' + b[3] + '" height="' + b[4] + '" fill="' + b[0] + '"/><rect x="' + (b[1] + b[3] / 2 - 1.5) + '" y="' + b[2] + '" width="3" height="' + b[4] + '" fill="#fff" opacity="0.85"/>'; }).join('');
    },
    function penguins() {
      return '<defs><linearGradient id="pzD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1f4a"/><stop offset="0.55" stop-color="#7fb8e6"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs>' +
        '<rect width="192" height="192" fill="url(#pzD)"/>' + stars(9, 22, 192, 60) +
        '<circle cx="40" cy="36" r="13" fill="#fff6d6"/>' +
        '<path d="M0 110 L40 70 L70 100 L110 56 L150 100 L192 76 V192 H0Z" fill="#a9d0ee"/><path d="M110 56 L120 70 L110 66 L100 72Z" fill="#fff"/>' +
        '<path d="M0 126 Q60 112 120 130 T192 122 V192 H0Z" fill="#f2faff"/>' +
        '<path d="M120 150 A34 34 0 0 1 188 150Z" fill="#e8f4ff" stroke="#9fc4e0" stroke-width="2"/><path d="M144 150 A10 12 0 0 1 164 150Z" fill="#1d3a5a"/><path d="M130 130 L148 126 M156 120 L172 126 M140 140 H176" stroke="#9fc4e0" stroke-width="1.4"/>' +
        [[30, 156, 1.1], [66, 164, 0.9], [96, 150, 0.8]].map(function (p) {
          return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')"><ellipse rx="14" ry="20" fill="#1c2434"/><ellipse cx="0" cy="3" rx="9" ry="14" fill="#fff"/><circle cx="-4" cy="-8" r="1.8" fill="#fff"/><circle cx="4" cy="-8" r="1.8" fill="#fff"/><circle cx="-4" cy="-8" r="0.9" fill="#111"/><circle cx="4" cy="-8" r="0.9" fill="#111"/><path d="M-3 -4 L3 -4 L0 1Z" fill="#ff8a1f"/><path d="M-12 -14 Q0 -26 12 -14Z" fill="#d6203a"/><circle cy="-25" r="3" fill="#fff"/><ellipse cx="-6" cy="20" rx="6" ry="2.5" fill="#ff8a1f"/><ellipse cx="6" cy="20" rx="6" ry="2.5" fill="#ff8a1f"/></g>';
        }).join('') +
        snowman(172, 184, 0.7) + '<path d="M0 176 Q50 166 100 178 T192 176 V192 H0Z" fill="#d6e9f7"/>' +
        '<g fill="#6fd4ff" opacity="0.9"><path d="M8 96 l3 5 5 1 -4 4 1 6 -5 -3 -5 3 1 -6 -4 -4 5 -1Z"/><path d="M168 92 l3 5 5 1 -4 4 1 6 -5 -3 -5 3 1 -6 -4 -4 5 -1Z"/></g>';
    }
  ];

  function sceneMarkup(scene) { return scene(); }

  function permutation(n) {
    var order, fixed, guard = 0;
    do {
      order = [];
      for (var i = 0; i < n; i++) order.push(i);
      order = Tudi.ui.shuffle(order);
      fixed = 0;
      order.forEach(function (v, k) { if (v === k) fixed += 1; });
      guard += 1;
    } while (fixed > 1 && guard < 40);
    return order;
  }

  function minSwaps(order) {
    var seen = {}, cycles = 0;
    for (var i = 0; i < order.length; i++) {
      if (seen[i]) continue;
      cycles += 1;
      var j = i;
      while (!seen[j]) { seen[j] = true; j = order[j]; }
    }
    return order.length - cycles;
  }

  Tudi.games.register({
    id: 'square-up',
    title: 'Picture Puzzle',
    tag: 'brain',
    description: 'Swap the tiles to rebuild the Christmas picture.',
    icon: '🧩',
    accent: '#0b6a39',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var params = ctx.params || {};
      var size = [3, 3, 3, 4, 4, 4, 5, 5, 5, 5][Math.max(0, Math.min(9, level - 1))];
      var n = size * size;
      var scene = SCENES[Math.floor(Math.random() * SCENES.length)];
      var hints = level <= 4;
      var markup = sceneMarkup(scene);
      var par = params.seconds || 60;
      var order = permutation(n); // order[slot] = which tile piece sits in that slot
      var best = minSwaps(order);
      var swaps = 0;
      var selected = -1;
      var dead = false;
      var timer = ctx.countUp ? ctx.countUp(par) : null;

      var status = Tudi.ui.el('p', { class: 'timer-readout pz-status' });
      var thumb = Tudi.ui.el('div', { class: 'pz-ref', 'aria-label': 'The finished picture' });
      var gridLines = '';
      if (hints) for (var gl = 1; gl < size; gl++) gridLines += '<path d="M' + (gl * 192 / size) + ' 0V192M0 ' + (gl * 192 / size) + 'H192" stroke="#fff" stroke-width="2" opacity="0.7"/>';
      thumb.innerHTML = '<svg viewBox="0 0 192 192">' + markup + gridLines + '</svg><span>Goal</span>';
      var board = Tudi.ui.el('div', { class: 'pz-board' });
      board.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
      var cells = [];
      var cw = 192 / size;
      for (var slot = 0; slot < n; slot++) {
        (function (slotIndex) {
          var b = Tudi.ui.el('button', { type: 'button', class: 'pz-tile', 'aria-label': 'Tile ' + (slotIndex + 1) });
          wireDrag(b, slotIndex);
          board.appendChild(b);
          cells.push(b);
        })(slot);
      }

      // Drag a tile onto another to swap them, or tap one then another. Any tile can move.
      function cellAt(x, y, skip) {
        for (var i = 0; i < cells.length; i++) {
          if (i === skip) continue;
          var r = cells[i].getBoundingClientRect();
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return i;
        }
        return -1;
      }
      function wireDrag(btn, slotIndex) {
        var startX = 0, startY = 0, dragging = false, pid = null;
        btn.setAttribute('draggable', 'false');
        btn.addEventListener('dragstart', function (e) { e.preventDefault(); });
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        btn.addEventListener('pointerdown', function (e) {
          if (dead) return;
          pid = e.pointerId; startX = e.clientX; startY = e.clientY; dragging = false;
          try { btn.setPointerCapture(pid); } catch (err) { /* ignore */ }
        });
        btn.addEventListener('pointermove', function (e) {
          if (e.pointerId !== pid || dead) return;
          var dx = e.clientX - startX, dy = e.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) > 8) {
            dragging = true;
            selected = -1;
            btn.classList.add('is-drag');
          }
          if (dragging) {
            var br = board.getBoundingClientRect();
            // keep the dragged tile inside the board frame
            var r = btn.getBoundingClientRect();
            var cx = r.left - (btn._dx || 0), cy = r.top - (btn._dy || 0);
            var nx = Math.max(br.left - cx, Math.min(br.right - r.width - cx, dx));
            var ny = Math.max(br.top - cy, Math.min(br.bottom - r.height - cy, dy));
            btn._dx = nx; btn._dy = ny;
            btn.style.transform = 'translate(' + nx + 'px,' + ny + 'px) scale(1.08)';
            var over = cellAt(e.clientX, e.clientY, slotIndex);
            cells.forEach(function (c, i) { c.classList.toggle('is-over', i === over && i !== slotIndex); });
          }
        });
        function end(e) {
          if (e.pointerId !== pid) return;
          pid = null;
          try { btn.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          cells.forEach(function (c) { c.classList.remove('is-over'); });
          if (dragging) {
            var target = e.type === 'pointerup' ? cellAt(e.clientX, e.clientY, slotIndex) : -1;
            btn.classList.remove('is-drag');
            btn.style.transform = '';
            btn._dx = 0; btn._dy = 0;
            dragging = false;
            if (target >= 0 && target !== slotIndex) swap(slotIndex, target);
            return;
          }
          if (e.type === 'pointerup') tap(slotIndex);
        }
        btn.addEventListener('pointerup', end);
        btn.addEventListener('pointercancel', end);
      }

      function draw(slotIndex) {
        var piece = order[slotIndex];
        var col = piece % size, row = Math.floor(piece / size);
        cells[slotIndex].innerHTML = (hints ? '<i class="pz-num">' + (piece + 1) + '</i>' : '') + '<svg viewBox="' + (col * cw) + ' ' + (row * cw) + ' ' + cw + ' ' + cw + '" preserveAspectRatio="none">' + markup + '</svg>';
      }
      function right(slotIndex) { return order[slotIndex] === slotIndex; }
      function paint() {
        var okCount = 0;
        for (var i = 0; i < n; i++) {
          draw(i);
          var ok = right(i);
          if (ok) okCount += 1;
          cells[i].classList.toggle('is-right', ok);
          cells[i].classList.toggle('is-sel', i === selected);
        }
        status.textContent = okCount + ' of ' + n + ' in place · ' + swaps + ' swaps';
        return okCount;
      }
      function swap(a, b) {
        if (dead || a === b) return;
        var t = order[a]; order[a] = order[b]; order[b] = t;
        selected = -1;
        swaps += 1;
        var placed = right(a) || right(b);
        Tudi.audio.play(placed ? 'good' : 'tap');
        var okCount = paint();
        if (placed) { cells[a].classList.add('pz-pop'); cells[b].classList.add('pz-pop'); }
        if (okCount === n) finish(true);
      }
      function tap(slotIndex) {
        if (dead) return;
        if (selected < 0) { selected = slotIndex; Tudi.audio.play('tap'); paint(); return; }
        if (selected === slotIndex) { selected = -1; paint(); return; }
        swap(selected, slotIndex);
      }
      function finish(done) {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var okCount = 0;
        for (var i = 0; i < n; i++) if (right(i)) okCount += 1;
        var efficiency = done ? Math.min(1, best / Math.max(best, swaps)) : 0;
        var accuracy = done ? 350 + 350 * efficiency : 350 * (okCount / n);
        var left = done && timer ? timer.fractionLeft() : 0;
        var pack = Tudi.score.pack(accuracy, Math.round(300 * left));
        pack.timeMs = timer ? timer.elapsed() : 0;
        Tudi.audio.play(done ? 'ok' : 'bad');
        setTimeout(function () { if (ctx.onFinish) ctx.onFinish(pack); }, done ? 700 : 100);
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack fit-game' }, [
        Tudi.ui.el('p', { class: 'prompt', text: hints ? 'Drag a tile onto another to swap. The little number is the spot it belongs in (left to right, top to bottom).' : 'Drag a tile onto another to swap them.' }),
        Tudi.ui.el('div', { class: 'pz-top' }, [status, thumb]),
        Tudi.ui.el('div', { class: 'pz-board-wrap' }, [board])
      ]));
      paint();
      var cap = setInterval(function () {
        if (!dead && timer && timer.elapsed() > par * 2200) finish(false);
      }, 1000);

      return function () {
        dead = true;
        clearInterval(cap);
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
