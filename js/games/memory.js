(function (Tudi) {
  'use strict';

  var ICON_NAMES = ['cane', 'gift', 'ornament', 'snowflake', 'star', 'bell', 'tree', 'hat', 'thermo', 'wrench', 'fan', 'duct'];
  var ICONS = ICON_NAMES.map(function (name) { return { id: name, get svg() { return Tudi.art.icon(name); } }; });

  Tudi.games.register({
    id: 'memory',
    title: 'Memory Match',
    tag: 'quick',
    description: 'Flip cards and match the pairs.',
    icon: '🃏',
    accent: '#A41935',
    start: function (container, ctx) {
      var params = ctx.params || { pairs: 4, flipMs: 700, peek: 0, seconds: 60 };
      var pairs = Math.min(params.pairs, ICONS.length);
      var deck = Tudi.ui.shuffle(ICONS).slice(0, pairs);
      var cards = Tudi.ui.shuffle(deck.concat(deck).map(function (icon, index) {
        return { icon: icon, key: icon.id, uid: index };
      }));
      var open = [];
      var matched = 0;
      var attempts = 0;
      var lock = false;
      var done = false;
      var grid = Tudi.ui.el('div', { class: 'memory-grid' + (pairs > 8 ? ' memory-dense' : '') });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite', text: '0 / ' + pairs + ' pairs' });
      var buttons = [];
      var timer = ctx.countUp ? ctx.countUp(params.seconds) : null;

      function finish() {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        var ratio = matched / pairs;
        var left = ratio === 1 && timer ? timer.fractionLeft() : 0;
        // Efficiency: perfect memory takes about 1.5 tries per pair. Four or more tries per pair is just guessing.
        var eff = pairs / Math.max(pairs, attempts);
        var q = Math.max(0, Math.min(1, (eff - 0.25) / 0.35));
        var pack = Tudi.score.pack(700 * ratio * (0.3 + 0.7 * q), 300 * ratio * left * q);
        pack.timeMs = timer && timer.elapsed ? timer.elapsed() : 0;
        ctx.onFinish(pack);
      }

      cards.forEach(function (card) {
        var button = Tudi.ui.el('button', { type: 'button', class: 'memory-card', 'aria-label': 'Hidden card' });
        button.innerHTML = '<span class="memory-back">?</span>';
        button.addEventListener('click', function () {
          if (lock || done || button.classList.contains('is-up') || button.classList.contains('is-matched')) return;
          button.classList.add('is-up');
          button.innerHTML = card.icon.svg;
          open.push({ button: button, key: card.key });
          if (open.length < 2) return;
          lock = true;
          attempts += 1;
          var a = open[0];
          var b = open[1];
          open = [];
          var same = a.key === b.key;
          setTimeout(function () {
            if (done) return;
            if (same) {
              a.button.classList.add('is-matched');
              b.button.classList.add('is-matched');
              matched += 1;
              feedback.textContent = matched + ' / ' + pairs + ' pairs';
              Tudi.audio.play('ok');
              if (matched === pairs) finish();
            } else {
              a.button.classList.remove('is-up');
              b.button.classList.remove('is-up');
              a.button.innerHTML = '<span class="memory-back">?</span>';
              b.button.innerHTML = '<span class="memory-back">?</span>';
              Tudi.audio.play('tap');
            }
            lock = false;
          }, params.flipMs);
        });
        buttons.push(button);
        grid.appendChild(button);
      });

      if (params.peek) {
        lock = true;
        buttons.forEach(function (button, index) {
          button.classList.add('is-up');
          button.innerHTML = cards[index].icon.svg;
        });
        setTimeout(function () {
          if (done) return;
          buttons.forEach(function (button) {
            button.classList.remove('is-up');
            button.innerHTML = '<span class="memory-back">?</span>';
          });
          lock = false;
        }, params.peek * 1000);
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Match the pairs.' }),
        feedback,
        grid
      ]));
      return function () {
        done = true;
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
