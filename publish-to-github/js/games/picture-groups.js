(function (Tudi) {
  'use strict';

  function group(name, color, emojis) {
    return {
      name: name,
      color: color,
      tiles: emojis.map(function (emoji) { return { emoji: emoji, name: name }; })
    };
  }

  function puzzle(min, max, groups) {
    return { min: min, max: max, size: groups[0].tiles.length, groups: groups };
  }

  var Y = 'yellow';
  var G = 'green';
  var B = 'blue';
  var P = 'purple';

  var PUZZLES = [
    puzzle(1, 2, [
      group('Treats', Y, ['🍪', '🍬', '🧁']),
      group('Coats', G, ['🧥', '🧤', '🧣'])
    ]),
    puzzle(1, 2, [
      group('Snow play', Y, ['⛄', '🎿', '🛷']),
      group('Warm mugs', G, ['☕', '🍵', '🥛'])
    ]),
    puzzle(1, 2, [
      group('Lights', Y, ['💡', '✨', '🕯️']),
      group('Greenery', G, ['🎄', '🌲', '🌿'])
    ]),
    puzzle(1, 2, [
      group('Noise', Y, ['🔔', '🎺', '🥁']),
      group('Gifts', G, ['🎁', '🎀', '📦'])
    ]),
    puzzle(3, 4, [
      group('Treats', Y, ['🍪', '🍬', '🧁', '🍩']),
      group('Coats', G, ['🧥', '🧤', '🧣', '👢']),
      group('Animals', B, ['🦌', '🐧', '🐻', '🐰']),
      group('Sky', P, ['🌙', '⭐', '☀️', '☁️'])
    ]),
    puzzle(3, 5, [
      group('Toys', Y, ['🧸', '🎈', '🪀', '🪁']),
      group('Food', G, ['🍕', '🍔', '🍟', '🌭']),
      group('Weather', B, ['❄️', '🌧️', '⛈️', '🌈']),
      group('Music', P, ['🎸', '🎹', '🎷', '🎻'])
    ]),
    puzzle(4, 6, [
      group('Cold', Y, ['❄️', '🧊', '🥶', '🍦']),
      group('Red', G, ['🍓', '🌹', '🍎', '🍅']),
      group('Tools', B, ['🔧', '🔨', '🪛', '🪚']),
      group('Stripes', P, ['🦓', '🐅', '🏁', '🍭'])
    ]),
    puzzle(4, 6, [
      group('Breakfast', Y, ['🥐', '🥞', '🍳', '☕']),
      group('Plants', G, ['🌵', '🌻', '🍀', '🌴']),
      group('Round', B, ['⚽', '🏀', '🎱', '🟠']),
      group('Sleepy', P, ['🛏️', '😴', '💤', '🌙'])
    ]),
    puzzle(5, 7, [
      group('You wear it', Y, ['👑', '💍', '👓', '👟']),
      group('It flies', G, ['✈️', '🕊️', '🪁', '🐝']),
      group('Hot', B, ['🔥', '🌶️', '☀️', '🌋']),
      group('Pairs', P, ['🧦', '🧤', '👢', '🎧'])
    ]),
    puzzle(6, 8, [
      group('Cold', Y, ['❄️', '🧊', '🥶', '🐧']),
      group('Red', G, ['🍓', '🌹', '🍎', '🚒']),
      group('Tools', B, ['🔨', '🪛', '🪚', '⚙️']),
      group('Rides', P, ['🚗', '✈️', '🚂', '🚢'])
    ]),
    puzzle(7, 9, [
      group('Stripes', Y, ['🦓', '🐅', '🏁', '🍭']),
      group('Cold', G, ['🐧', '🧊', '🥶', '🍦']),
      group('Sweet', B, ['🍪', '🍫', '🧁', '🍩']),
      group('Kitchen', P, ['🍴', '🥄', '🍳', '🔪'])
    ]),
    puzzle(7, 9, [
      group('Characters', Y, ['🎅', '🤶', '🧝', '⛄']),
      group('White', G, ['🥛', '🥚', '☁️', '🧻']),
      group('It dings', B, ['🔔', '📞', '⏰', '🛎️']),
      group('Hats', P, ['🎩', '👑', '🧢', '⛑️'])
    ]),
    puzzle(8, 10, [
      group('Moves air', Y, ['💨', '🌀', '🍃', '🪶']),
      group('Measures', G, ['🌡️', '⏱️', '📏', '⚖️']),
      group('Fastens', B, ['🔩', '📎', '🧲', '📌']),
      group('Snow sports', P, ['🎿', '🛷', '⛸️', '🏒'])
    ]),
    puzzle(8, 10, [
      group('Workshop', Y, ['🔧', '🧰', '🪛', '⚙️']),
      group('Snow gear', G, ['⛄', '🎿', '🛷', '❄️']),
      group('Party', B, ['🎉', '🎊', '🎈', '🥳']),
      group('Red and round', P, ['🍎', '🍒', '🍅', '🎯'])
    ]),
    puzzle(9, 10, [
      group('Stripes', Y, ['🦓', '🐅', '🏁', '🍭']),
      group('Sweet', G, ['🍪', '🍫', '🧁', '🍩']),
      group('Workshop', B, ['🔧', '🌡️', '🪛', '🧰']),
      group('Cold', P, ['🐧', '🧊', '🥶', '🍦'])
    ])
  ];

  function pick(level) {
    var pool = PUZZLES.filter(function (item) {
      return level >= item.min && level <= item.max;
    });
    if (!pool.length) pool = PUZZLES.filter(function (item) { return item.size === (level <= 2 ? 3 : 4); });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  Tudi.games.register({
    id: 'picture-groups',
    title: 'Picture Groups',
    tag: 'brain',
    description: 'Group the pictures that belong together.',
    icon: '🖼️',
    iconSvg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="12" height="12" rx="2" fill="#F5C518"/><rect x="17" y="3" width="12" height="12" rx="2" fill="#3ee0a2"/><rect x="3" y="17" width="12" height="12" rx="2" fill="#6fd4ff"/><rect x="17" y="17" width="12" height="12" rx="2" fill="#c9a0ff"/></svg>',
    accent: '#3768A0',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var params = ctx.params || {};
      var spec = pick(level);
      var size = spec.size;
      var mistakes = 0;
      var maxMistakes = params.mistakes || (level <= 2 ? 3 : 4);
      var found = [];
      var selected = [];
      var dead = false;
      var toastTimer = 0;
      var tiles = [];
      spec.groups.forEach(function (item, index) {
        item.tiles.forEach(function (tile) {
          tiles.push({
            emoji: tile.emoji,
            group: index,
            name: item.name,
            color: item.color
          });
        });
      });
      tiles = Tudi.ui.shuffle(tiles);

      var timer = ctx.countUp ? ctx.countUp(params.seconds || 70) : null;
      var root = Tudi.ui.el('div', { class: 'stack fit-game pg-game' });
      var lives = Tudi.ui.el('p', { class: 'fine pg-lives' });
      var toast = Tudi.ui.el('p', { class: 'pg-toast', 'aria-live': 'polite' });
      var solvedRow = Tudi.ui.el('div', { class: 'pg-solved' });
      var grid = Tudi.ui.el('div', { class: 'pg-grid ' + (size === 3 ? 'pg-small' : 'pg-big') });
      root.appendChild(Tudi.ui.el('p', { class: 'prompt', text: size === 3 ? 'Find 2 groups of 3.' : 'Find 4 groups of 4.' }));
      root.appendChild(lives);
      root.appendChild(toast);
      root.appendChild(solvedRow);
      root.appendChild(grid);
      container.appendChild(root);

      function finish(won, solvedCount) {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var solved = solvedCount == null ? found.length : solvedCount;
        var acc = won ? Math.max(0, 700 - mistakes * 100) : Math.round(700 * (solved / spec.groups.length) * 0.5);
        var speed = won && timer ? Math.round(300 * timer.fractionLeft()) : 0;
        var pack = Tudi.score.pack(acc, speed);
        if (won && timer) pack.timeMs = timer.elapsed();
        Tudi.audio.play(won ? 'ok' : 'bad');
        setTimeout(function () { if (ctx.onFinish) ctx.onFinish(pack); }, won ? 500 : 1100);
      }

      function showToast(text) {
        toast.textContent = text;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          if (toast.textContent === text) toast.textContent = '';
        }, 1400);
      }

      function paintLives() {
        var dots = '';
        for (var i = 0; i < maxMistakes; i++) dots += i < mistakes ? '● ' : '○ ';
        lives.textContent = 'Mistakes ' + mistakes + ' / ' + maxMistakes + '  ' + dots.trim();
      }

      function render() {
        paintLives();
        solvedRow.innerHTML = '';
        found.forEach(function (index) {
          var item = spec.groups[index];
          var faces = item.tiles.map(function (tile) { return tile.emoji; }).join(' ');
          var banner = Tudi.ui.el('div', { class: 'pg-banner pg-' + item.color });
          banner.appendChild(Tudi.ui.el('span', { class: 'pg-banner-name', text: item.name }));
          banner.appendChild(Tudi.ui.el('span', { class: 'pg-banner-faces', text: faces }));
          solvedRow.appendChild(banner);
        });
        grid.innerHTML = '';
        var left = tiles.filter(function (tile) { return found.indexOf(tile.group) === -1; });
        var cols = size === 3 ? 3 : (left.length <= 4 ? Math.max(left.length, 1) : 4);
        grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
        left.forEach(function (tile) {
          var on = selected.indexOf(tile) !== -1;
          var button = Tudi.ui.el('button', {
            type: 'button',
            class: 'pg-tile' + (on ? ' is-on' : ''),
            'aria-label': tile.emoji,
            'aria-pressed': on ? 'true' : 'false',
            text: tile.emoji
          });
          button.addEventListener('click', function () { choose(tile); });
          grid.appendChild(button);
        });
      }

      function choose(tile) {
        if (dead || found.indexOf(tile.group) !== -1) return;
        var at = selected.indexOf(tile);
        if (at >= 0) {
          selected.splice(at, 1);
          Tudi.audio.play('tap');
          render();
          return;
        }
        if (selected.length >= size) return;
        selected.push(tile);
        Tudi.audio.play('tap');
        if (selected.length < size) {
          render();
          return;
        }
        judge();
      }

      function judge() {
        var groupId = selected[0].group;
        var same = selected.every(function (tile) { return tile.group === groupId; });
        if (same) {
          found.push(groupId);
          selected = [];
          toast.textContent = spec.groups[groupId].name;
          Tudi.audio.play('ok');
          render();
          if (found.length === spec.groups.length) finish(true);
          return;
        }
        var counts = {};
        selected.forEach(function (tile) { counts[tile.group] = (counts[tile.group] || 0) + 1; });
        var away = Object.keys(counts).some(function (key) { return counts[key] === size - 1; });
        mistakes += 1;
        if (away) showToast('One away!');
        else showToast('Not a group.');
        Tudi.audio.play('bad');
        if (!away) selected = [];
        var solvedBefore = found.length;
        var failed = mistakes >= maxMistakes;
        if (failed) {
          spec.groups.forEach(function (item, index) {
            if (found.indexOf(index) === -1) found.push(index);
          });
          selected = [];
        }
        render();
        grid.classList.add('is-shake');
        setTimeout(function () { grid.classList.remove('is-shake'); }, 360);
        if (failed) {
          showToast('Out of mistakes.');
          finish(false, solvedBefore);
        }
      }

      render();
      return function () {
        dead = true;
        clearTimeout(toastTimer);
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
