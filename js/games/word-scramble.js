(function (Tudi) {
  'use strict';

  /** Word Unscramble: Christmas and HVAC words. Tap letters in order. */
  var TIERS = [
    ['SNOW', 'STAR', 'GIFT', 'BELL', 'TREE', 'SLED', 'ELF', 'FAN', 'VENT', 'DUCT', 'HEAT', 'COOL', 'COIL', 'COCOA'],
    ['CANDY', 'MERRY', 'JOLLY', 'ANGEL', 'FILTER', 'WINTER', 'SLEIGH', 'PRESENT', 'MITTEN', 'TINSEL', 'HEATER', 'BREEZE', 'WREATH', 'AIRFLOW'],
    ['REINDEER', 'SNOWFLAKE', 'STOCKING', 'CHIMNEY', 'ORNAMENT', 'CAROLING', 'THERMOSTAT', 'CONDENSER', 'COMPRESSOR', 'EVAPORATOR', 'REFRIGERANT', 'FURNACE', 'GINGERBREAD', 'SNOWMAN']
  ];

  var ALTS = { STAR: ['ARTS', 'RATS'], SNOW: ['OWNS'], ANGEL: ['ANGLE'], HEATER: ['REHEAT'], TINSEL: ['LISTEN', 'SILENT', 'ENLIST'], FILTER: ['LIFTER'], SLED: ['LEDS'], HEAT: ['HATE'], COOL: [], COIL: [] };

  Tudi.games.register({
    id: 'word-scramble',
    title: 'Word Unscramble',
    tag: 'brain',
    description: 'Unscramble the Christmas and HVAC words.',
    icon: '🔤',
    accent: '#6d3fc4',
    start: function (container, ctx) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var tier = level <= 3 ? 0 : level <= 6 ? 1 : 2;
      var words = ui.shuffle(TIERS[tier].slice()).slice(0, 5);
      var round = 0, solved = 0, hints = 0, dead = false;
      var timer = ctx.countUp ? ctx.countUp(30 + tier * 25 + 20) : null;
      var status = ui.el('p', { class: 'timer-readout' });
      var slots = ui.el('div', { class: 'ws-slots' });
      var bank = ui.el('div', { class: 'ws-bank' });
      var answer = [], tiles = [];

      function scramble(w) {
        var letters = w.split('');
        var out, guard = 0;
        do { out = ui.shuffle(letters.slice()); guard++; } while (out.join('') === w && guard < 10);
        return out;
      }
      function paint() {
        var w = words[round];
        status.textContent = 'Word ' + (round + 1) + ' of ' + words.length + ' · ' + solved + ' solved';
        slots.innerHTML = '';
        for (var i = 0; i < w.length; i++) {
          var s = ui.el('button', { type: 'button', class: 'ws-slot' + (answer[i] ? ' is-filled' : ''), text: answer[i] ? answer[i].ch : '' });
          (function (idx) { s.addEventListener('click', function () { if (answer[idx]) { answer[idx].used = false; answer.splice(idx, 1); Tudi.audio.play('tap'); paint(); } }); })(i);
          slots.appendChild(s);
        }
        bank.innerHTML = '';
        tiles.forEach(function (t) {
          var b = ui.el('button', { type: 'button', class: 'ws-tile' + (t.used ? ' is-used' : ''), text: t.ch });
          b.addEventListener('click', function () {
            if (t.used || dead) return;
            t.used = true; answer.push(t); Tudi.audio.play('tap'); paint(); check();
          });
          bank.appendChild(b);
        });
      }
      function next() {
        round += 1;
        if (round >= words.length) { finish(); return; }
        load();
      }
      function load() {
        answer = [];
        tiles = scramble(words[round]).map(function (ch) { return { ch: ch, used: false }; });
        paint();
      }
      function check() {
        var w = words[round];
        if (answer.length < w.length) return;
        var guess = answer.map(function (t) { return t.ch; }).join('');
        if (guess === w || (ALTS[w] || []).indexOf(guess) >= 0) {
          solved += 1; Tudi.audio.play('good');
          slots.classList.add('is-right');
          setTimeout(function () { slots.classList.remove('is-right'); next(); }, 500);
        } else {
          Tudi.audio.play('bad');
          slots.classList.add('is-wrong');
          setTimeout(function () { slots.classList.remove('is-wrong'); answer.forEach(function (t) { t.used = false; }); answer = []; paint(); }, 450);
        }
      }
      function hint() {
        if (dead) return;
        var w = words[round];
        answer.forEach(function (t) { t.used = false; });
        answer = [];
        var correct = [];
        var pool = tiles.slice();
        for (var i = 0; i < Math.min(2, w.length); i++) {
          var t = pool.filter(function (x) { return x.ch === w[i] && correct.indexOf(x) < 0; })[0];
          if (t) { correct.push(t); }
        }
        correct.forEach(function (t) { t.used = true; answer.push(t); });
        hints += 1;
        paint();
      }
      function finish() {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var accuracy = Math.max(0, 700 * (solved / words.length) - hints * 50);
        var speed = solved ? Math.round(300 * (solved / words.length) * (timer ? timer.fractionLeft() : 0)) : 0;
        var pack = Tudi.score.pack(accuracy, speed);
        if (timer) pack.timeMs = timer.elapsed();
        setTimeout(function () { ctx.onFinish(pack); }, 300);
      }
      container.appendChild(ui.el('div', { class: 'stack fit-game' }, [
        ui.el('p', { class: 'prompt', text: 'Tap the letters in order. Tap a box to take a letter back.' }),
        status, slots, bank,
        ui.el('div', { class: 'wd-actions' }, [
          ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Hint (−50)', onClick: hint }),
          ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Skip', onClick: next })
        ])
      ]));
      load();
      return function () { dead = true; if (timer) timer.stop(); };
    }
  });
})(window.Tudi = window.Tudi || {});
