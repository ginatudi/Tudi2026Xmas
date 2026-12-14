(function (Tudi) {
  'use strict';

  function icon(shape, color) {
    var ink = 'stroke="#3a2a22" stroke-width="3" stroke-linejoin="round"';
    var body = '';
    if (shape === 'elf') {
      body = '<path d="M32 28 L40 8 L48 28 Z" fill="' + color + '" ' + ink + '/>' +
        '<circle cx="40" cy="36" r="12" fill="#f3c29a" ' + ink + '/>' +
        '<path d="M24 52 h32 l6 28 H18 Z" fill="' + color + '" ' + ink + '/>' +
        '<path d="M22 84 q8 8 14 0 M44 84 q8 8 14 0" fill="none" stroke="' + color + '" stroke-width="4"/>';
    } else if (shape === 'reindeer') {
      body = '<path d="M24 20 q-8 -12 6 0 M34 16 q-2 -14 8 0 M48 16 q8 -14 6 2 M56 20 q10 -10 2 4" fill="none" stroke="#6b3e1f" stroke-width="3"/>' +
        '<ellipse cx="40" cy="40" rx="16" ry="14" fill="' + color + '" ' + ink + '/>' +
        '<circle cx="40" cy="44" r="4" fill="#E82429"/>' +
        '<ellipse cx="40" cy="70" rx="18" ry="14" fill="' + color + '" ' + ink + '/>';
    } else if (shape === 'ornament') {
      body = '<rect x="34" y="10" width="12" height="10" rx="2" fill="#F5C518" ' + ink + '/>' +
        '<circle cx="40" cy="46" r="22" fill="' + color + '" ' + ink + '/>' +
        '<path d="M28 38 q8 6 0 14" fill="none" stroke="#fff" stroke-width="3"/>';
    } else if (shape === 'gingerbread') {
      body = '<circle cx="40" cy="28" r="12" fill="' + color + '" ' + ink + '/>' +
        '<rect x="26" y="40" width="28" height="26" rx="8" fill="' + color + '" ' + ink + '/>' +
        '<path d="M30 48 h20 M32 56 h16" stroke="#fff" stroke-width="3"/>' +
        '<circle cx="22" cy="48" r="6" fill="' + color + '" ' + ink + '/><circle cx="58" cy="48" r="6" fill="' + color + '" ' + ink + '/>';
    } else if (shape === 'snowman') {
      body = '<circle cx="40" cy="28" r="12" fill="#fff" ' + ink + '/>' +
        '<circle cx="40" cy="54" r="16" fill="#fff" ' + ink + '/>' +
        '<circle cx="40" cy="58" r="3" fill="#222"/><circle cx="40" cy="68" r="3" fill="#222"/>' +
        '<path d="M28 40 h24" stroke="' + color + '" stroke-width="4"/>';
    } else if (shape === 'present') {
      body = '<rect x="16" y="28" width="48" height="40" rx="6" fill="' + color + '" ' + ink + '/>' +
        '<rect x="36" y="28" width="8" height="40" fill="#F5C518"/>' +
        '<path d="M40 28 q-12 -16 -4 -8 q8 -8 4 8 q12 -16 4 -8 q-8 -8 -4 8" fill="#F5C518"/>';
    } else if (shape === 'cane') {
      body = '<path d="M28 78 V36 q0 -20 18 -20 q16 0 16 16 v8" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M28 48 h8 M28 60 h8 M36 36 h8" stroke="#fff" stroke-width="3"/>';
    } else if (shape === 'bell') {
      body = '<path d="M22 48 q0 -24 18 -24 q18 0 18 24 v10 H22 z" fill="' + color + '" ' + ink + '/>' +
        '<rect x="18" y="56" width="44" height="8" rx="3" fill="#F5C518" ' + ink + '/>' +
        '<circle cx="40" cy="72" r="6" fill="' + color + '" ' + ink + '/>';
    } else if (shape === 'tree') {
      body = '<path d="M40 8 L58 32 H50 L66 52 H14 L30 32 H22 Z" fill="' + color + '" ' + ink + '/>' +
        '<rect x="34" y="52" width="12" height="14" fill="#6b3e1f"/>' +
        '<circle cx="32" cy="40" r="3" fill="#E82429"/><circle cx="48" cy="46" r="3" fill="#F5C518"/>';
    } else {
      body = '<ellipse cx="40" cy="48" rx="18" ry="26" fill="#1c2430" ' + ink + '/>' +
        '<ellipse cx="40" cy="54" rx="10" ry="16" fill="#fff"/>' +
        '<ellipse cx="28" cy="74" rx="8" ry="4" fill="#f5a524"/><ellipse cx="52" cy="74" rx="8" ry="4" fill="#f5a524"/>';
    }
    return '<svg viewBox="0 0 80 96" aria-hidden="true">' + body + '</svg>';
  }

  var ITEMS = [
    { id: 'elf-green', name: 'Green elf', group: 'elf', shape: 'elf', color: '#1f9d55' },
    { id: 'elf-red', name: 'Red elf', group: 'elf', shape: 'elf', color: '#E82429' },
    { id: 'deer', name: 'Reindeer', group: 'deer', shape: 'reindeer', color: '#c9844a' },
    { id: 'deer-light', name: 'Light reindeer', group: 'deer', shape: 'reindeer', color: '#e2b07a' },
    { id: 'ball-red', name: 'Red ornament', group: 'ball', shape: 'ornament', color: '#E82429' },
    { id: 'ball-gold', name: 'Gold ornament', group: 'ball', shape: 'ornament', color: '#F5C518' },
    { id: 'cookie', name: 'Gingerbread', group: 'cookie', shape: 'gingerbread', color: '#d08a45' },
    { id: 'cookie-dark', name: 'Dark cookie', group: 'cookie', shape: 'gingerbread', color: '#a8642c' },
    { id: 'snow', name: 'Snowman', group: 'snow', shape: 'snowman', color: '#E82429' },
    { id: 'snow-blue', name: 'Blue-scarf snowman', group: 'snow', shape: 'snowman', color: '#3768A0' },
    { id: 'gift-red', name: 'Red present', group: 'gift', shape: 'present', color: '#E82429' },
    { id: 'gift-blue', name: 'Blue present', group: 'gift', shape: 'present', color: '#3768A0' },
    { id: 'cane', name: 'Candy cane', group: 'cane', shape: 'cane', color: '#E82429' },
    { id: 'cane-mint', name: 'Mint cane', group: 'cane', shape: 'cane', color: '#1f9d55' },
    { id: 'bell', name: 'Gold bell', group: 'bell', shape: 'bell', color: '#F5C518' },
    { id: 'bell-red', name: 'Red bell', group: 'bell', shape: 'bell', color: '#E82429' },
    { id: 'tree', name: 'Tree', group: 'tree', shape: 'tree', color: '#1f9d55' },
    { id: 'tree-blue', name: 'Blue tree', group: 'tree', shape: 'tree', color: '#2c629c' },
    { id: 'penguin', name: 'Penguin', group: 'penguin', shape: 'penguin', color: '#1c2430' }
  ];

  function byGroup(group) {
    return ITEMS.filter(function (item) { return item.group === group; });
  }

  Tudi.games.register({
    id: 'whats-missing',
    title: "What's Missing?",
    tag: 'brain',
    description: 'Remember the set, then tap who left.',
    icon: '🎁',
    accent: '#F5C518',
    start: function (container, ctx) {
      var params = ctx.params || { rounds: 3, items: 3, view: 5, choices: 3, lookalike: false, double: false };
      var round = 0;
      var correct = 0;
      var speedSum = 0;
      var done = false;
      var askedAt = 0;
      var scene = Tudi.ui.el('div', { class: 'missing-scene' });
      var tray = Tudi.ui.el('div', { class: 'choice-list choice-pics' });
      var meta = Tudi.ui.el('p', { class: 'fine' });
      var prompt = Tudi.ui.el('p', { class: 'prompt' });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var picked = [];

      function finish() {
        if (done) return;
        done = true;
        var pack = Tudi.score.pack(700 * (correct / params.rounds), speedSum / params.rounds);
        setTimeout(function () { ctx.onFinish(pack); }, 500);
      }

      function deal() {
        var pool = ITEMS.filter(function (item) {
          if (!params.lookalike) {
            return ITEMS.filter(function (other) { return other.group === item.group; })[0].id === item.id;
          }
          return true;
        });
        var sceneItems = [];
        var guard = 0;
        while (sceneItems.length < params.items && guard < 80) {
          guard += 1;
          var next = pool[Math.floor(Math.random() * pool.length)];
          if (sceneItems.some(function (item) { return item.id === next.id; })) continue;
          if (!params.lookalike && sceneItems.some(function (item) { return item.group === next.group; })) continue;
          sceneItems.push(next);
        }
        var missingCount = params.double && Math.random() < 0.4 ? 2 : 1;
        missingCount = Math.min(missingCount, Math.max(1, sceneItems.length - 2));
        var missing = Tudi.ui.shuffle(sceneItems).slice(0, missingCount);
        var shown = sceneItems.filter(function (item) { return missing.indexOf(item) === -1; });
        var fillers = ITEMS.filter(function (item) {
          return sceneItems.every(function (have) { return have.id !== item.id; });
        });
        if (params.lookalike) {
          fillers.sort(function (a, b) {
            var ag = missing.some(function (m) { return m.group === a.group; }) ? 0 : 1;
            var bg = missing.some(function (m) { return m.group === b.group; }) ? 0 : 1;
            return ag - bg;
          });
        } else fillers = Tudi.ui.shuffle(fillers);
        var choices = missing.slice();
        fillers.forEach(function (item) {
          if (choices.length < params.choices) choices.push(item);
        });
        choices = Tudi.ui.shuffle(choices);
        return { sceneItems: sceneItems, missing: missing, shown: Tudi.ui.shuffle(shown), choices: choices };
      }

      function card(item) {
        var node = Tudi.ui.el('div', { class: 'missing-card' });
        node.innerHTML = icon(item.shape, item.color);
        node.title = item.name;
        return node;
      }

      function playRound() {
        if (round >= params.rounds) {
          finish();
          return;
        }
        var pack = deal();
        picked = [];
        meta.textContent = 'Round ' + (round + 1) + ' of ' + params.rounds;
        prompt.textContent = 'Look.';
        tray.innerHTML = '';
        scene.innerHTML = '';
        var count = Tudi.ui.el('p', { class: 'look-count', text: String(Math.ceil(params.view)) });
        var bar = Tudi.ui.el('div', { class: 'look-bar' }, [Tudi.ui.el('i')]);
        scene.appendChild(count);
        scene.appendChild(bar);
        pack.sceneItems.forEach(function (item) { scene.appendChild(card(item)); });
        var started = Tudi.clock.now();
        function waitLook() {
          if (done) return;
          var gone = Tudi.clock.now() - started;
          var left = Math.max(0, params.view - gone / 1000);
          count.textContent = String(Math.max(1, Math.ceil(left)));
          bar.firstChild.style.transform = 'scaleX(' + (left / params.view) + ')';
          if (gone < params.view * 1000) {
            requestAnimationFrame(waitLook);
            return;
          }
          scene.innerHTML = '';
          prompt.textContent = pack.missing.length > 1 ? 'Two left. Tap both.' : 'Who left? Tap them.';
          setTimeout(function () { ask(pack); }, 280);
        }
        requestAnimationFrame(waitLook);
      }

      function ask(pack) {
        scene.innerHTML = '';
        pack.shown.forEach(function (item) { scene.appendChild(card(item)); });
        askedAt = Tudi.clock.now();
        pack.choices.forEach(function (item) {
          var button = Tudi.ui.el('button', { type: 'button', class: 'choice choice-pic', 'aria-label': item.name });
          var showWords = params.labels !== false && params.support !== 'only';
          button.innerHTML = icon(item.shape, item.color) + (showWords ? '<span>' + item.name + '</span>' : '');
          button.addEventListener('click', function () {
            if (done || button.disabled) return;
            button.classList.add('is-selected');
            picked.push(item);
            Tudi.audio.play('tap');
            if (picked.length < pack.missing.length) return;
            var buttons = tray.querySelectorAll('button');
            for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
            var ids = picked.map(function (entry) { return entry.id; }).sort().join(',');
            var need = pack.missing.map(function (entry) { return entry.id; }).sort().join(',');
            var ok = ids === need;
            feedback.classList.remove('is-right', 'is-wrong');
            if (ok) {
              correct += 1;
              var left = Math.max(0, 1 - (Tudi.clock.now() - askedAt) / 8000);
              speedSum += 300 * left;
              Tudi.audio.play('ok');
              button.classList.add('is-correct');
              feedback.classList.add('is-right');
              feedback.textContent = '✓ Right';
              prompt.textContent = 'That one left.';
            } else {
              Tudi.audio.play('bad');
              button.classList.add('is-wrong');
              feedback.classList.add('is-wrong');
              feedback.textContent = '✗ Wrong';
              prompt.textContent = 'Missing: ' + pack.missing.map(function (entry) { return entry.name; }).join(' and ') + '.';
              pack.missing.forEach(function (miss) {
                var reveal = card(miss);
                reveal.classList.add('is-correct');
                scene.appendChild(reveal);
              });
            }
            round += 1;
            setTimeout(playRound, 1500);
          });
          tray.appendChild(button);
        });
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [meta, prompt, scene, tray, feedback]));
      playRound();
      return function () { done = true; };
    }
  });
})(window.Tudi = window.Tudi || {});
