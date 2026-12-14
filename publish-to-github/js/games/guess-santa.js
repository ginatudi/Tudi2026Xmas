(function (Tudi) {
  'use strict';

  /**
   * Guess the Santa.
   * santa-boss.jpg is the correct portrait. Decoys are santa-decoy-1.jpg
   * through santa-decoy-12.jpg. Drop new files in assets/santas/ using those
   * names; missing files are skipped. The grid is shuffled every round.
   * There is no reference photo — players already know the boss.
   */
  var BOSS_SRC = 'assets/santas/santa-boss.jpg';
  var DECOY_FILES = [];
  var i;
  for (i = 1; i <= 12; i++) DECOY_FILES.push('assets/santas/santa-decoy-' + i + '.jpg');

  function probe(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      var settled = false;
      function finish(ok) {
        if (settled) return;
        settled = true;
        resolve(ok ? src : null);
      }
      img.onload = function () { finish(true); };
      img.onerror = function () { finish(false); };
      img.src = src;
    });
  }

  function loadRoster() {
    return Promise.all([probe(BOSS_SRC)].concat(DECOY_FILES.map(probe))).then(function (found) {
      var roster = [];
      found.forEach(function (src) {
        if (!src) return;
        roster.push({
          id: src,
          src: src,
          boss: src === BOSS_SRC
        });
      });
      return roster;
    });
  }

  function rosterFor(available, difficulty) {
    var bosses = available.filter(function (santa) { return santa.boss; });
    var decoys = available.filter(function (santa) { return !santa.boss; });
    var target = difficulty.santaCount > 0 ? difficulty.santaCount : available.length;
    var room = Math.max(0, target - bosses.length);
    return Tudi.ui.shuffle(bosses.concat(Tudi.ui.shuffle(decoys).slice(0, room)));
  }

  Tudi.games.register({
    id: 'guess-santa',
    title: 'Guess the Santa',
    tag: 'quick',
    description: 'Spot the boss in the Santa suit.',
    icon: '🎅',
    accent: '#A41935',
    start: function (container, ctx) {
      var dead = false;
      var timer = null;
      var pending = [];
      var clock = null;

      container.innerHTML = '';
      container.appendChild(Tudi.ui.el('p', { class: 'fine', text: 'Loading Santas…' }));

      loadRoster().then(function (available) {
        if (dead) return;
        if (!available.length) {
          container.innerHTML = '';
          container.appendChild(Tudi.ui.el('p', { class: 'feedback', text: 'No Santa photos found in assets/santas/.' }));
          return;
        }
        mount(available);
      });

      function mount(available) {
        if (ctx.params) {
          ctx.difficulty.santaCount = ctx.params.count;
          ctx.difficulty.santaSeconds = ctx.params.seconds;
        }
        var round = rosterFor(available, ctx.difficulty);
        var boss = null;
        round.forEach(function (santa) { if (santa.boss) boss = santa; });
        var picked = null;
        var done = false;
        var seconds = ctx.difficulty.santaSeconds || 10;
        var fill = Tudi.ui.el('div', { class: 'timer-fill' });
        var readout = Tudi.ui.el('p', { class: 'timer-readout', text: seconds + 's' });
        var grid = Tudi.ui.el('div', { class: 'santa-grid' });
        var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
        var lock = Tudi.ui.el('button', {
          type: 'button',
          class: 'btn btn-primary',
          text: 'Lock in this Santa',
          disabled: true
        });

        round.forEach(function (santa, index) {
          var button = Tudi.ui.el('button', {
            type: 'button',
            class: 'santa-card',
            'aria-label': 'Santa ' + (index + 1)
          });
          button.appendChild(Tudi.ui.el('img', { src: santa.src, alt: '' }));
          button.addEventListener('click', function () {
            if (done) return;
            picked = santa;
            var cards = grid.querySelectorAll('.santa-card');
            for (var n = 0; n < cards.length; n++) cards[n].classList.toggle('is-selected', cards[n] === button);
            lock.disabled = false;
            Tudi.audio.play('tap');
          });
          grid.appendChild(button);
        });

        function reveal(correct) {
          var cards = grid.querySelectorAll('.santa-card');
          for (var n = 0; n < cards.length; n++) {
            cards[n].disabled = true;
            var src = cards[n].querySelector('img').getAttribute('src');
            if (boss && src === boss.src) cards[n].classList.add('is-correct');
            else if (picked && src === picked.src) cards[n].classList.add('is-wrong');
          }
          feedback.textContent = correct ? 'You found the boss!' : 'Not this time. The boss’s Santa is highlighted.';
          Tudi.audio.play(correct ? 'ok' : 'bad');
          lock.disabled = true;
        }

        function queueFinish(score) {
          if (done) return;
          done = true;
          if (timer) timer.stop();
          if (clock) clearInterval(clock);
          pending.push(setTimeout(function () { ctx.onFinish(score); }, 900));
        }

        lock.addEventListener('click', function () {
          if (done || !picked) return;
          var left = timer ? timer.fractionLeft() : 0;
          var pack = picked.boss ? Tudi.score.pack(700, 300 * left) : Tudi.score.pack(0, 0);
          reveal(!!picked.boss);
          queueFinish(pack);
        });

        container.innerHTML = '';
        container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
          Tudi.ui.el('p', { class: 'prompt', text: 'Which Santa is the Boss, Mr. Tudi?' }),
          Tudi.ui.el('p', { class: 'fine', text: round.length + ' portraits. Positions are shuffled every round.' }),
          grid,
          feedback,
          lock
        ]));

        timer = ctx.arm(seconds, function () {
          if (done) return;
          reveal(false);
          feedback.textContent = 'Time is up. The boss’s Santa is highlighted.';
          queueFinish(Tudi.score.pack(0, 0));
        });
        clock = setInterval(function () {
          if (!timer || done) return;
          readout.textContent = Math.ceil(timer.fractionLeft() * seconds) + 's';
        }, 250);
      }

      return function () {
        dead = true;
        if (timer) timer.stop();
        if (clock) clearInterval(clock);
        pending.forEach(clearTimeout);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
