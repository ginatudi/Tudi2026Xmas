(function (Tudi) {
  'use strict';

  /** Gremlin Whack: gremlins pop out of vents. Tap them. Don't tap the elf friends. */
  Tudi.games.register({
    id: 'whack-gremlin',
    title: 'Gremlin Whack',
    tag: 'action',
    description: 'Gremlins pop out of the vents. Tap them fast, but leave the elves alone.',
    icon: '🔨',
    accent: '#1f242d',
    start: function (container, ctx) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var seconds = 20;
      var DECOYS = ['hat', 'gift', 'ornament', 'star', 'bell', 'cane', 'tree', 'snowflake'];
      var up = Math.max(430, 900 - level * 50);
      var every = Math.max(340, 640 - level * 30);
      var friends = level >= 2 ? Math.min(0.42, 0.12 + level * 0.035) : 0;
      var goal = Math.round((0.8 + 0.12 * level) * seconds);
      var hits = 0, wrong = 0, escaped = 0, streak = 0, bestStreak = 0, lives = 4, dead = false;
      var holes = [];
      var status = ui.el('p', { class: 'timer-readout', text: '' });
      var board = ui.el('div', { class: 'wk-board' });
      for (var i = 0; i < 9; i++) {
        (function (index) {
          var hole = ui.el('button', { type: 'button', class: 'wk-hole', 'aria-label': 'Vent ' + (index + 1) });
          hole.innerHTML = '<span class="wk-vent"></span><span class="wk-pop"></span>';
          hole.addEventListener('pointerdown', function (e) { e.preventDefault(); whack(index); });
          board.appendChild(hole);
          holes.push({ el: hole, pop: hole.querySelector('.wk-pop'), kind: null, t: 0 });
        })(i);
      }
      function paint() {
        var hearts = '';
        for (var n = 0; n < 4; n++) hearts += n < lives ? '♥' : '♡';
        status.textContent = hearts + '   Points ' + Math.max(0, hits - wrong * 2) + (streak >= 3 ? '   streak x' + streak : '');
      }
      function show(index, kind) {
        var h = holes[index];
        h.kind = kind; h.t = Date.now() + up;
        h.pop.innerHTML = Tudi.art.icon(kind === 'gremlin' ? 'gremlin' : kind);
        h.el.classList.add('is-up');
      }
      function hide(index) {
        var h = holes[index];
        h.kind = null;
        h.el.classList.remove('is-up', 'is-hit');
      }
      function whack(index) {
        if (dead) return;
        var h = holes[index];
        if (!h.kind) return;
        if (h.kind === 'gremlin') {
          hits += 1; streak += 1; bestStreak = Math.max(bestStreak, streak);
          Tudi.audio.play('good');
          h.el.classList.add('is-hit');
        } else {
          wrong += 1; lives -= 1; streak = 0;
          h.pop.innerHTML = '<b class="wk-minus">−2</b>';
          h.el.classList.add('is-hit');
          Tudi.audio.play('bad');
          if (lives <= 0) finish();
        }
        var idx = index;
        h.kind = null;
        setTimeout(function () { hide(idx); }, 180);
        paint();
      }
      var spawnTimer = setInterval(function () {
        if (dead) return;
        var now = Date.now();
        holes.forEach(function (h, index) {
          if (h.kind && now > h.t) { if (h.kind === 'gremlin') { streak = 0; escaped += 1; } hide(index); }
        });
        var free = holes.map(function (h, index) { return h.kind ? -1 : index; }).filter(function (v) { return v >= 0; });
        if (!free.length) return;
        var count = level >= 5 && Math.random() < Math.min(0.7, 0.2 + level * 0.05) ? 2 : 1;
        for (var c = 0; c < count && free.length; c++) {
          var pick = free.splice(Math.floor(Math.random() * free.length), 1)[0];
          show(pick, Math.random() < friends ? DECOYS[Math.floor(Math.random() * DECOYS.length)] : 'gremlin');
        }
        paint();
      }, every);
      function finish() {
        if (dead) return;
        dead = true;
        clearInterval(spawnTimer);
        var accuracy = Math.max(0, 700 * Math.min(1, Math.max(0, hits - wrong * 2 - escaped * 0.3) / goal));
        var speed = Math.min(300, bestStreak * 12);
        setTimeout(function () { ctx.onFinish(Tudi.score.pack(accuracy, speed)); }, 250);
      }
      container.appendChild(ui.el('div', { class: 'stack fit-game' }, [
        ui.el('p', { class: 'prompt', text: 'Tap the gremlins (+1). Only the grey gremlins! Anything else costs 2 points.' }),
        status,
        ui.el('div', { class: 'wk-wrap' }, [board])
      ]));
      paint();
      var hud = ctx.arm(seconds, finish);
      return function () { dead = true; clearInterval(spawnTimer); if (hud) hud.stop(); };
    }
  });
})(window.Tudi = window.Tudi || {});
