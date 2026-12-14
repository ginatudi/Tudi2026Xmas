(function (Tudi) {
  'use strict';

  /** Candy Cane Snake: swipe to steer, eat canes, don't hit yourself (or the wall on harder levels). */
  Tudi.games.register({
    id: 'cane-snake',
    title: 'Candy Cane Snake',
    tag: 'action',
    description: 'Swipe to steer the ribbon. Eat canes and do not crash.',
    icon: '🐍',
    accent: '#a4142b',
    start: function (container, ctx) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var COLS = 13, ROWS = 17;
      var tick = Math.max(125, 260 - level * 11);
      var wrap = level <= 6;
      var par = 45;
      var timer = ctx.countUp ? ctx.countUp(par) : null;
      var bestMs = (ctx.player && ctx.player.scores && ctx.player.scores['cane-snake'] && ctx.player.scores['cane-snake'].bestTime) || 0;
      var bar = ui.el('div', { class: 'sn-timebar' }, [ui.el('i', { class: 'sn-timefill' })]);
      var fill = bar.firstChild;
      var barMax = Math.max(par * 1000, bestMs * 1.5);
      if (bestMs) {
        var mark = ui.el('b', { class: 'sn-record', text: 'Best ' + Math.floor(bestMs / 60000) + ':' + ('0' + Math.round((bestMs % 60000) / 1000)).slice(-2) });
        mark.style.left = Math.min(96, (bestMs / barMax) * 100) + '%';
        bar.appendChild(mark);
      }
      var goal = Math.round(6 + level * 1.0);
      var snake = [{ x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }];
      var dir = { x: 1, y: 0 }, queued = { x: 1, y: 0 };
      var cane = null, eaten = 0, dead = false, crashed = false, last = 0, raf = 0;
      var canvas = ui.el('canvas', { class: 'sn-canvas' });
      var status = ui.el('p', { class: 'timer-readout' });
      var stage = ui.el('div', { class: 'sn-stage' }, [canvas]);
      var g = canvas.getContext('2d');
      var size = 20;

      function place() {
        var guard = 0;
        do { cane = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; guard++; }
        while (snake.some(function (s) { return s.x === cane.x && s.y === cane.y; }) && guard < 50);
      }
      function resize() {
        var rect = stage.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        size = Math.max(8, Math.floor(Math.min(rect.width / COLS, rect.height / ROWS)));
        canvas.style.width = size * COLS + 'px'; canvas.style.height = size * ROWS + 'px';
        canvas.width = size * COLS * dpr; canvas.height = size * ROWS * dpr;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function steer(x, y) { if (x === -dir.x && y === -dir.y) return; queued = { x: x, y: y }; }
      var start = null;
      canvas.style.touchAction = 'none'; stage.style.touchAction = 'none';
      stage.addEventListener('pointerdown', function (e) { start = { x: e.clientX, y: e.clientY }; });
      stage.addEventListener('pointermove', function (e) {
        if (!start) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
          if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 1 : -1, 0); else steer(0, dy > 0 ? 1 : -1);
          start = { x: e.clientX, y: e.clientY };
        }
      });
      stage.addEventListener('pointerup', function () { start = null; });
      function onKey(e) {
        var m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
        if (m) { e.preventDefault(); steer(m[0], m[1]); }
      }
      window.addEventListener('keydown', onKey);

      function step() {
        dir = queued;
        var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (wrap) { head.x = (head.x + COLS) % COLS; head.y = (head.y + ROWS) % ROWS; }
        else if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) return die();
        if (snake.some(function (s) { return s.x === head.x && s.y === head.y; })) return die();
        snake.unshift(head);
        if (head.x === cane.x && head.y === cane.y) { eaten += 1; Tudi.audio.play('good'); place(); } else snake.pop();
        status.textContent = 'Canes ' + eaten + ' / ' + goal;
        if (eaten >= goal) finish();
      }
      function die() { crashed = true; Tudi.audio.play('bad'); finish(); }
      function draw(now) {
        g.fillStyle = '#0c2238'; g.fillRect(0, 0, size * COLS, size * ROWS);
        for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) { if ((x + y) % 2) { g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(x * size, y * size, size, size); } }
        snake.forEach(function (s, i) {
          g.fillStyle = i % 2 ? '#fff' : '#d6203a';
          g.beginPath(); g.arc(s.x * size + size / 2, s.y * size + size / 2, size * (i === 0 ? 0.48 : 0.42), 0, 6.3); g.fill();
        });
        var h = snake[0];
        g.fillStyle = '#12203a'; g.beginPath(); g.arc(h.x * size + size * 0.38, h.y * size + size * 0.4, size * 0.07, 0, 6.3); g.arc(h.x * size + size * 0.62, h.y * size + size * 0.4, size * 0.07, 0, 6.3); g.fill();
        if (cane) {
          g.save(); g.translate(cane.x * size + size / 2, cane.y * size + size / 2 + Math.sin(now / 200) * 1.5);
          g.shadowColor = '#ffe27a'; g.shadowBlur = 10; g.strokeStyle = '#fff'; g.lineWidth = size * 0.26; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-size * 0.12, size * 0.38); g.lineTo(-size * 0.12, -size * 0.1); g.arc(size * 0.1, -size * 0.1, size * 0.22, Math.PI, 0); g.stroke();
          g.strokeStyle = '#d6203a'; g.setLineDash([size * 0.12, size * 0.14]); g.beginPath(); g.moveTo(-size * 0.12, size * 0.38); g.lineTo(-size * 0.12, -size * 0.1); g.arc(size * 0.1, -size * 0.1, size * 0.22, Math.PI, 0); g.stroke();
          g.restore();
        }
        if (!wrap) { g.strokeStyle = '#F5C518'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, size * COLS - 3, size * ROWS - 3); }
      }
      function loop(now) {
        if (dead) return;
        raf = requestAnimationFrame(loop);
        if (!Tudi.clock.isPaused() && now - last > tick) { last = now; step(); }
        draw(now);
      }
      function finish() {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var reached = eaten >= goal;
        var accuracy = 700 * Math.min(1, eaten / goal);
        var speed = reached ? Math.round(300 * (timer ? timer.fractionLeft() : 0)) : Math.min(60, eaten * 6);
        var pack = Tudi.score.pack(accuracy, speed);
        if (reached && timer) pack.timeMs = timer.elapsed();
        if (reached) Tudi.audio.play('ok');
        setTimeout(function () { ctx.onFinish(pack); }, 600);
      }
      container.appendChild(ui.el('div', { class: 'stack fit-game' }, [
        ui.el('p', { class: 'prompt', text: (wrap ? 'Swipe to steer. You wrap around the edges.' : 'Swipe to steer. Walls hurt!') + ' Eat all the canes as fast as you can.' }),
        status, bar, stage,
        (function () {
          var pad = ui.el('div', { class: 'sn-pad' });
          [['▲', 0, -1, 'up'], ['◀', -1, 0, 'left'], ['▶', 1, 0, 'right'], ['▼', 0, 1, 'down']].forEach(function (d) {
            var b = ui.el('button', { type: 'button', class: 'sn-btn sn-' + d[3], text: d[0], 'aria-label': d[3] });
            b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); steer(d[1], d[2]); });
            pad.appendChild(b);
          });
          return pad;
        })()
      ]));
      place();
      status.textContent = 'Canes 0 / ' + goal;
      var tick2 = setInterval(function () {
        if (dead || !timer) return;
        var e = timer.elapsed();
        fill.style.width = Math.min(100, (e / barMax) * 100) + '%';
        fill.classList.toggle('is-over', bestMs > 0 && e > bestMs);
        if (e > 100000) finish();
      }, 150);
      requestAnimationFrame(function () { resize(); raf = requestAnimationFrame(loop); });
      return function () { dead = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); clearInterval(tick2); if (timer) timer.stop(); };
    }
  });
})(window.Tudi = window.Tudi || {});
