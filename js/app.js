(function (Tudi) {
  'use strict';

  var ui = Tudi.ui;
  Tudi.currentPlayer = function () { return state && state.player; };
  Tudi.refreshPlayer = function (p) { if (state && state.player && p && state.player.id === p.id) state.player = p; };
  var state = {
    player: null,
    view: 'welcome',
    game: null,
    result: null,
    cleanup: null
  };
  var finishing = false;
  var booted = false;

  function avatarFrame(avatar, size) {
    var frame = ui.el('button', { type: 'button', class: 'avatar-frame avatar-tap ' + (size || ''), 'aria-label': 'View character' });
    if (Tudi.cast) Tudi.cast.mount(frame, avatar, 'idle', { self: false });
    else Tudi.avatar.mount(frame, avatar);
    frame.addEventListener('click', function () {
      if (Tudi.cast && Tudi.cast.openStage) Tudi.cast.openStage(avatar);
    });
    return frame;
  }

  function ageById(id) {
    if (Tudi.ages && Tudi.ages.bandById(id)) {
      var band = Tudi.ages.bandById(id);
      return { id: band.id, short: band.short, label: band.label };
    }
    return Tudi.difficulty.forAge(id);
  }

  var COUNT_UP = {
    'duct-maze': true,
    'wire-up': true,
    memory: true,
    'sketch-reveal': true,
    'truck-jam': true,
    'spot-difference': true,
    'square-up': true,
    'picture-groups': true,
    whodunit: true,
    'filter-swap': true,
    'avatar-dash': true,
    'cane-snake': true
  };

  function formatClock(ms) {
    var total = Math.max(0, Math.round(Number(ms) / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function candyGuessOf(player) {
    if (!player || !Tudi.storage.candy) return null;
    var value = null;
    var candy = Tudi.storage.candy.get();
    candy.guesses.forEach(function (guess) {
      if (guess.playerId === player.id) value = guess.value;
    });
    return value;
  }

  function candyBanner(player) {
    var game = Tudi.games.get('candy-jar');
    if (!game || game.listed === false) return null;
    var guess = candyGuessOf(player);
    var badge = guess == null ? 'Tap to guess' : '✓ Your guess: ' + guess;
    var copy = [
      ui.el('span', { class: 'candy-banner-kicker', text: 'Party Bonus Challenge · Candy Jar Guess' }),
      ui.el('span', { class: 'candy-banner-badge' + (guess == null ? '' : ' is-saved'), text: badge })
    ];
    if (guess != null) copy.push(ui.el('span', { class: 'candy-banner-status', text: '✓ Guess: ' + guess }));
    var button = ui.el('button', { type: 'button', class: 'candy-banner' }, [
      (function () { var i = ui.el('span', { class: 'candy-banner-icon', 'aria-hidden': 'true' }); i.innerHTML = Tudi.art.icon('jar'); return i; })(),
      ui.el('span', { class: 'candy-banner-copy' }, copy)
    ]);
    button.addEventListener('click', function () { openGame(game); });
    return button;
  }

  function listedGames() {
    return Tudi.games.all().filter(function (game) {
      return game.listed !== false && game.id !== 'candy-jar';
    });
  }

  // "#2 of 14" for this player on one game (null before they play it).
  function rankText(gameId) {
    if (!state.player) return '';
    var rows = Tudi.storage.leaderboard(gameId);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].player.id === state.player.id) return '#' + (i + 1) + ' of ' + rows.length;
    }
    return '';
  }

  // One-try games lock after the first score so nobody learns the answers.
  function isLocked(game) {
    return !!(Tudi.levels.oneTry(game.id) && state.player && scoreEntry(game));
  }

  function triesLeft(game) {
    var entry = state.player && state.player.scores && state.player.scores[game.id];
    var used = entry ? (entry.scored != null ? entry.scored : Math.min(entry.plays || 0, Tudi.levels.scoredTries(game.id))) : 0;
    return Math.max(0, Tudi.levels.scoredTries(game.id) - used);
  }

  function gameTile(player, game) {
    var entry = player && player.scores && player.scores[game.id];
    var done = entry && entry.plays > 0;
    var meta = 'Not played';
    var rank = '';
    if (done) {
      meta = 'Best ' + ui.formatScore(entry.best);
      if (COUNT_UP[game.id] && entry.bestTime) meta += ' · ' + formatClock(entry.bestTime);
      rank = rankText(game.id);
    }
    var icon = ui.el('span', { class: 'game-icon', 'aria-hidden': 'true' });
    var artName = Tudi.art && Tudi.art.forGame(game.id);
    if (artName) {
      icon.innerHTML = Tudi.art.icon(artName);
      icon.classList.add('is-art');
      icon.style.background = Tudi.art.tileStyle(artName);
    } else {
      if (game.iconSvg) icon.innerHTML = game.iconSvg;
      else icon.textContent = game.icon || '🎮';
      icon.style.background = game.accent || 'var(--tudi-red)';
    }
    var card = ui.el('button', { type: 'button', class: 'tile-card' }, [
      done ? ui.el('span', { class: 'tile-done', text: '✓ Done' }) : (Tudi.levels.scoredTries(game.id) === 1 ? ui.el('span', { class: 'tile-one', text: '1 try' }) : null),
      icon,
      ui.el('span', { class: 'tile-title', text: game.title }),
      ui.el('span', { class: 'tile-meta', text: meta }),
      rank ? ui.el('span', { class: 'tile-rank', text: rank }) : null,
      (function () {
        var left = triesLeft(game);
        var one = Tudi.levels.scoredTries(game.id) === 1;
        var text = left > 0 ? left + (left === 1 ? ' try left' : ' tries left') : (one ? 'Locked in' : 'Just for fun');
        return ui.el('span', { class: 'tile-tries' + (left > 0 ? '' : one ? ' is-locked' : ' is-fun'), text: text });
      })()
    ]);
    card.addEventListener('click', function () { openGame(game); });
    return card;
  }

  function ageLine(player) {
    if (!Tudi.ages || Tudi.ages.needsAge(player)) return 'Add age';
    var age = Math.round(Number(player.age));
    if (age >= 18) return 'Adult';
    return 'Age ' + age;
  }

  function ageStepper(start) {
    var age = Tudi.ages.clamp(start || 7);
    var value = ui.el('p', { class: 'age-value', text: String(age) });
    var note = ui.el('p', { class: 'fine age-band' });
    function paint() {
      value.textContent = String(age);
      var info = Tudi.ages.band(age);
      note.textContent = info.label + ' · starts at level ' + info.start;
    }
    function setAge(next) {
      age = Tudi.ages.clamp(next);
      paint();
    }
    var minus = ui.el('button', { type: 'button', class: 'btn btn-ghost age-step', text: '−', 'aria-label': 'Younger' });
    var plus = ui.el('button', { type: 'button', class: 'btn btn-ghost age-step', text: '+', 'aria-label': 'Older' });
    minus.addEventListener('click', function () { setAge(age - 1); });
    plus.addEventListener('click', function () { setAge(age + 1); });
    var adult = ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Adult' });
    adult.addEventListener('click', function () { setAge(18); });
    paint();
    return {
      el: ui.el('div', { class: 'age-picker' }, [
        ui.el('div', { class: 'age-stepper' }, [minus, value, plus]),
        adult,
        note
      ]),
      get: function () { return age; }
    };
  }

  function renderAge() {
    var player = state.player;
    var picker = ageStepper(Tudi.ages.suggest(player));
    var error = ui.el('p', { class: 'error-text', 'aria-live': 'polite' });
    var form = ui.el('form', { class: 'stack panel' }, [
      ui.el('h1', { text: 'How old is ' + player.name + '?' }),
      ui.el('p', { class: 'lede', text: Tudi.ages.needsAge(player)
        ? 'This profile saved an age group. Pick the age so the games start in the right place.'
        : 'Games start at a level that fits your age and only get harder as you play.' }),
      picker.el,
      error,
      ui.el('button', { type: 'submit', class: 'btn btn-primary', text: 'Save age' })
    ]);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var saved = Tudi.storage.updateProfile(player.id, { age: picker.get() });
      if (!saved) {
        error.textContent = 'That age could not be saved.';
        return;
      }
      state.player = saved;
      Tudi.audio.play('ok');
      var back = state.ageReturn === 'me' ? 'me' : 'hub';
      state.ageReturn = '';
      go(back);
    });
    return form;
  }

  function clearGame() {
    clearInterval(state.introBeat);
    state.introBeat = null;
    if (state.cleanup) {
      var fn = state.cleanup;
      state.cleanup = null;
      fn();
    }
  }

  function starLine(player, gameId) {
    var n = player.stars && player.stars[gameId];
    if (!n) return '';
    return Tudi.score.starText(n);
  }

  function badgeRow(player) {
    var row = ui.el('div', { class: 'badge-row' });
    Tudi.levels.badges.forEach(function (badge) {
      var on = player.badges && player.badges[badge.id];
      row.appendChild(ui.el('span', {
        class: 'badge' + (on ? ' is-on' : ''),
        title: badge.hint,
        text: badge.name
      }));
    });
    return row;
  }

  function ordinal(n) {
    var mod = n % 100;
    if (mod >= 11 && mod <= 13) return n + 'th';
    var tail = n % 10;
    if (tail === 1) return n + 'st';
    if (tail === 2) return n + 'nd';
    if (tail === 3) return n + 'rd';
    return n + 'th';
  }

  function go(view) {
    clearGame();
    clearRunTimer();
    if (state.player) {
      var fresh = Tudi.storage.getPlayer(state.player.id);
      if (fresh) state.player = fresh;
      else state.player = null;
    }
    if (state.player && Tudi.ages && Tudi.ages.needsAge(state.player) && view !== 'age' && view !== 'welcome') {
      view = 'age';
    }
    state.view = view;
    if (state.player) Tudi.audio.bind(state.player);
    else Tudi.audio.bind(null);
    syncSound();
    renderScreen();
  }

  function renderScreen() {
    var screen = document.getElementById('screen');
    var keepScroll = renderScreen.lastView === state.view ? screen.scrollTop : 0;
    renderScreen.lastView = state.view;
    screen.innerHTML = '';
    screen.scrollTop = 0;
    var view;
    if (!state.player && state.view !== 'welcome') state.view = 'welcome';
    if (state.view === 'hub') view = renderHub();
    else if (state.view === 'games') view = renderGames();
    else if (state.view === 'me') view = renderMe();
    else if (state.view === 'leaderboard') view = renderLeaderboard();
    else if (state.view === 'host') view = renderHost();
    else if (state.view === 'play') view = renderPlay();
    else if (state.view === 'results') view = renderResults();
    else if (state.view === 'intro') view = renderIntro();
    else if (state.view === 'splash') view = renderSplash();
    else if (state.view === 'finale') view = renderFinale();
    else if (state.view === 'age') view = renderAge();
    else view = renderWelcome();
    view.classList.add('screen-in');
    screen.appendChild(view);
    document.body.classList.toggle('age-xl', !!(state.player && state.player.age >= 3 && state.player.age <= 6));
    syncTabs();
    if (screen.focus) screen.focus({ preventScroll: true });
    screen.scrollTop = keepScroll;
    window.scrollTo(0, 0);
  }

  function bootSequence() {
    if (booted || ui.prefersReducedMotion()) {
      booted = true;
      return;
    }
    booted = true;
    var overlay = ui.el('div', { class: 'boot', role: 'status', 'aria-live': 'polite' }, [
      ui.el('div', { class: 'boot-panel' }, [
        ui.el('p', { class: 'boot-kicker', text: 'Tudi holiday games' }),
        ui.el('p', { class: 'boot-line', text: 'Warming up the games…' }),
        ui.el('p', { class: 'boot-line', text: 'Hanging the lights…' }),
        ui.el('p', { class: 'boot-line', text: 'Ready when you are' })
      ])
    ]);
    function dismiss() {
      overlay.classList.add('is-done');
      setTimeout(function () {
        if (overlay.parentNode) overlay.remove();
      }, 420);
    }
    overlay.addEventListener('click', dismiss);
    document.body.appendChild(overlay);
    setTimeout(dismiss, 1700);
  }

  function askCode(player) {
    var input = ui.el('input', {
      class: 'text-input', type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off',
      placeholder: '4-number code', 'aria-label': 'Secret code'
    });
    var body = ui.el('div', { class: 'stack' }, [ui.el('p', { text: 'Type your secret code, ' + player.name + '.' }), input]);
    return ui.modal({ title: 'Secret code', body: body, confirmLabel: 'Go', cancelLabel: 'Cancel' }).then(function (ok) {
      return ok ? String(input.value) : null;
    });
  }

  function enterAs(player) {
    state.player = player;
    Tudi.audio.play('ok');
    state.ageReturn = 'welcome';
    go(Tudi.ages && Tudi.ages.needsAge(player) ? 'age' : 'hub');
  }

  function renderWelcome() {
    var mode = state.welcomeMode || 'new';
    var wrap = ui.el('div', { class: 'welcome' });

    function switcher() {
      return ui.el('div', { class: 'seg' }, [
        ui.el('button', { type: 'button', class: 'seg-btn' + (mode === 'new' ? ' is-on' : ''), text: 'New player',
          onClick: function () { state.welcomeMode = 'new'; renderScreen(); } }),
        ui.el('button', { type: 'button', class: 'seg-btn' + (mode === 'back' ? ' is-on' : ''), text: 'I’ve played before',
          onClick: function () { state.welcomeMode = 'back'; renderScreen(); } })
      ]);
    }

    var panel;
    if (mode === 'new') {
      var nameInput = ui.el('input', {
        class: 'text-input', type: 'text', name: 'player-name', maxlength: '18', autocomplete: 'off',
        placeholder: 'First name + last initial', 'aria-label': 'Your name', required: true
      });
      var codeInput = ui.el('input', {
        class: 'text-input', type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off',
        placeholder: '4 numbers', 'aria-label': 'Secret code', required: true
      });
      var error = ui.el('p', { class: 'error-text', 'aria-live': 'polite' });
      var avatar = Tudi.avatar.normalize(null);
      var mount = ui.el('div');
      Tudi.avatar.mountPicker(mount, avatar, function (next) { avatar = next; });
      var picker = ageStepper(7);
      var submit = ui.el('button', { type: 'submit', class: 'btn btn-primary', text: 'Let’s play' });
      var form = ui.el('form', { class: 'stack' }, [
        mount,
        ui.el('label', { class: 'field', text: 'Your name' }, [nameInput]),
        ui.el('label', { class: 'field', text: 'Secret code (so you can play on any phone or iPad)' }, [codeInput]),
        ui.el('p', { class: 'fine', text: 'Pick 4 numbers you will remember. Two kids with the same name? Add your last initial.' }),
        ui.el('div', {}, [ui.el('p', { class: 'opt-label', text: 'Age' }), picker.el]),
        error,
        submit
      ]);
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        error.textContent = '';
        submit.disabled = true;
        Tudi.net.nameTaken(nameInput.value).then(function (taken) {
          if (taken) {
            error.textContent = 'Someone already has that name. Add your last initial, or tap "I’ve played before".';
            submit.disabled = false;
            return;
          }
          var result = Tudi.storage.createPlayer({ name: nameInput.value, age: picker.get(), avatar: avatar, pin: codeInput.value });
          if (result.error) {
            error.textContent = result.error;
            submit.disabled = false;
            return;
          }
          enterAs(result.player);
        });
      });
      panel = ui.el('section', { class: 'panel' }, [ui.el('h2', { text: 'New player' }), form]);
    } else {
      var n2 = ui.el('input', {
        class: 'text-input', type: 'text', maxlength: '18', autocomplete: 'off',
        placeholder: 'Your name', 'aria-label': 'Your name', required: true
      });
      var c2 = ui.el('input', {
        class: 'text-input', type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off',
        placeholder: '4 numbers', 'aria-label': 'Secret code', required: true
      });
      var e2 = ui.el('p', { class: 'error-text', 'aria-live': 'polite' });
      var go2 = ui.el('button', { type: 'submit', class: 'btn btn-primary', text: 'Sign in' });
      var f2 = ui.el('form', { class: 'stack' }, [
        ui.el('p', { class: 'lede', text: 'Type the name and secret code you picked. Your scores and look come with you to this device.' }),
        ui.el('label', { class: 'field', text: 'Name' }, [n2]),
        ui.el('label', { class: 'field', text: 'Secret code' }, [c2]),
        e2,
        go2
      ]);
      f2.addEventListener('submit', function (event) {
        event.preventDefault();
        e2.textContent = '';
        go2.disabled = true;
        Tudi.net.login(n2.value, c2.value).then(function (result) {
          go2.disabled = false;
          if (result.error) { e2.textContent = result.error; return; }
          enterAs(result.player);
        });
      });

      var list = ui.el('div', { class: 'player-list' });
      var listWrap = ui.el('div', { class: 'stack' }, [ui.el('p', { class: 'opt-label', text: 'Or tap your name' }), list]);
      function pickName(name) {
        n2.value = name;
        e2.textContent = 'Now type the 4 secret numbers for ' + name + '.';
        c2.value = '';
        c2.focus();
      }
      function paintList(remote) {
        list.innerHTML = '';
        var here = Tudi.storage.listPlayers();
        var seen = {};
        var entries = [];
        here.forEach(function (player) { seen[Tudi.storage.nameKey(player.name)] = true; entries.push({ player: player, local: true }); });
        Object.keys(remote || {}).forEach(function (id) {
          var r = remote[id];
          if (!r || !r.name) return;
          var key = Tudi.storage.nameKey(r.name);
          if (seen[key]) return;
          seen[key] = true;
          entries.push({ player: r, local: false });
        });
        entries.sort(function (x, y) { return String(x.player.name).toLowerCase() < String(y.player.name).toLowerCase() ? -1 : 1; });
        listWrap.hidden = !entries.length;
        entries.forEach(function (entry) {
          var player = entry.player;
          var total = entry.local ? Tudi.storage.total(player) : (function () { var t = 0; Object.keys(player.scores || {}).forEach(function (g) { t += (player.scores[g] && player.scores[g].best) || 0; }); return t; })();
          var main = ui.el('button', { type: 'button', class: 'player-main' }, [
            avatarFrame(player.avatar, 'avatar-frame-sm'),
            ui.el('span', { class: 'player-meta' }, [
              ui.el('span', { class: 'player-name', text: player.name }),
              ui.el('span', { class: 'fine', text: ageLine(player) + ' \u00b7 ' + ui.formatScore(total) + ' pts' })
            ])
          ]);
          main.addEventListener('click', function () {
            if (!entry.local) { pickName(player.name); return; }
            if (!player.pin) { enterAs(player); return; }
            askCode(player).then(function (code) {
              if (code == null) return;
              if (code === player.pin) enterAs(player);
              else ui.modal({ title: 'Not quite', body: 'That code does not match.', confirmLabel: 'OK', cancelLabel: null });
            });
          });
          list.appendChild(ui.el('div', { class: 'player-row' }, [main]));
        });
      }
      paintList(Tudi.net && Tudi.net.remotePlayers ? Tudi.net.remotePlayers() : {});
      if (Tudi.net && Tudi.net.get) {
        Tudi.net.get('/players').then(function (remote) {
          if (remote && typeof remote === 'object' && document.body.contains(list)) paintList(remote);
        });
      }
      panel = ui.el('section', { class: 'panel' }, [
        ui.el('h2', { text: 'Welcome back' }),
        f2,
        listWrap
      ]);
    }

    wrap.appendChild(ui.el('header', { class: 'hero' }, [
      ui.el('p', { class: 'eyebrow', text: 'Holiday games' }),
      ui.el('h1', { text: 'Tudi Games' }),
      ui.el('p', { class: 'lede', text: 'Pick a character and play.' })
    ]));
    wrap.appendChild(switcher());
    wrap.appendChild(ui.el('div', { class: 'welcome-grid' }, [panel]));
    bootSequence();
    return wrap;
  }

  function clearRunTimer() {
    if (state.runTimer) {
      clearTimeout(state.runTimer);
      state.runTimer = null;
    }
  }

  function editAvatar(player, after) {
    var current = Tudi.avatar.normalize(player.avatar);
    var nameInput = ui.el('input', {
      class: 'text-input',
      value: player.name,
      maxlength: '18',
      'aria-label': 'Name'
    });
    var mount = ui.el('div');
    Tudi.avatar.mountPicker(mount, current, function (next) { current = next; });
    var body = ui.el('div', { class: 'stack' }, [
      ui.el('label', { class: 'field', text: 'Name' }, [nameInput]),
      mount
    ]);
    ui.modal({
      title: 'Edit profile',
      body: body,
      confirmLabel: 'Save',
      cancelLabel: 'Cancel',
      wide: true
    }).then(function (ok) {
      if (!ok) return;
      var saved = Tudi.storage.updateProfile(player.id, {
        name: nameInput.value,
        avatar: current
      });
      if (!saved) {
        ui.modal({
          title: 'Could not save',
          body: Tudi.storage.lastError || 'Could not save on this device.',
          confirmLabel: 'OK',
          cancelLabel: null
        });
        return;
      }
      if (state.player && state.player.id === saved.id) state.player = saved;
      if (after) after();
      else renderScreen();
    });
  }

  function eligibleRunGames() {
    return listedGames().filter(function (game) { return !isLocked(game); });
  }

  function scoreEntry(game) {
    var scores = state.player && state.player.scores;
    var entry = scores && game && scores[game.id];
    if (!entry || (!(entry.plays > 0) && !entry.best)) return null;
    return entry;
  }

  function byPractice(a, b) {
    var ea = scoreEntry(a) || { best: 0, plays: 0 };
    var eb = scoreEntry(b) || { best: 0, plays: 0 };
    return (ea.best || 0) - (eb.best || 0)
      || (ea.plays || 0) - (eb.plays || 0)
      || String(a.id).localeCompare(String(b.id));
  }

  function mixByTag(list, shuffle) {
    var by = { quick: [], brain: [], action: [] };
    var rest = [];
    list.forEach(function (game) {
      var tag = Tudi.levels.tag(game.id);
      if (by[tag]) by[tag].push(game);
      else rest.push(game);
    });
    Object.keys(by).forEach(function (key) {
      by[key] = shuffle ? Tudi.ui.shuffle(by[key]) : by[key].slice().sort(byPractice);
    });
    if (!shuffle) rest.sort(byPractice);
    var cursor = { quick: 0, brain: 0, action: 0 };
    var used = {};
    function take(tag) {
      var bucket = by[tag];
      if (!bucket || !bucket.length) return null;
      for (var n = 0; n < bucket.length; n++) {
        var game = bucket[(cursor[tag] + n) % bucket.length];
        if (!used[game.id]) {
          cursor[tag] = (cursor[tag] + n + 1) % bucket.length;
          used[game.id] = true;
          return game;
        }
      }
      return null;
    }
    var out = [];
    var guard = 0;
    var turn = 0;
    var order = ['quick', 'brain', 'action'];
    while (out.length < list.length && guard < list.length * 4 + 8) {
      guard += 1;
      var game = null;
      for (var hop = 0; hop < 3 && !game; hop++) game = take(order[(turn + hop) % 3]);
      if (!game) break;
      turn += 1;
      out.push(game);
    }
    rest.forEach(function (game) {
      if (!used[game.id]) out.push(game);
    });
    return out;
  }

  // Unplayed games first, each once. After every regular game has a score,
  // the queue is the full list, lowest scores first.
  function practiceQueue() {
    var fresh = [];
    var played = [];
    eligibleRunGames().forEach(function (game) {
      if (scoreEntry(game)) played.push(game);
      else fresh.push(game);
    });
    if (!fresh.length) return mixByTag(played, false);
    return mixByTag(fresh, true).concat(mixByTag(played, false));
  }

  function buildRun(length) {
    var queue = practiceQueue();
    if (length && length > 0 && length < queue.length) return queue.slice(0, length);
    return queue;
  }

  function pickNextGame(exceptId) {
    var games = eligibleRunGames();
    if (!games.length) return null;
    var fresh = [];
    games.forEach(function (game) {
      if (!scoreEntry(game) && game.id !== exceptId) fresh.push(game);
    });
    if (fresh.length) return mixByTag(fresh, true)[0];
    var ranked = mixByTag(games, false);
    if (!ranked.length) return null;
    if (!exceptId || ranked.length === 1) return ranked[0];
    var idx = -1;
    for (var i = 0; i < ranked.length; i++) {
      if (ranked[i].id === exceptId) { idx = i; break; }
    }
    if (idx < 0) return ranked[0];
    return ranked[(idx + 1) % ranked.length];
  }

  function playNextGame() {
    var current = state.result && state.result.game;
    var next = pickNextGame(current && current.id);
    if (!next) {
      go('hub');
      return;
    }
    openGame(next);
  }

  function startRun(length) {
    clearGame();
    clearRunTimer();
    finishing = false;
    state.single = null;
    state.run = {
      games: buildRun(length),
      index: 0,
      total: 0,
      streak: 0,
      bestStreak: 0,
      gamesDone: 0,
      marks: [],
      passNote: ''
    };
    showIntro();
  }

  function showIntro() {
    clearGame();
    clearRunTimer();
    var game = state.run ? state.run.games[state.run.index] : state.single;
    if (state.run) state.run.gamesDone = state.run.index;
    state.view = 'intro';
    renderScreen();
  }

  function beginRound() {
    clearRunTimer();
    state.practiceRun = false;
    var game = activeGame();
    if (!game) return;
    startGame(game);
  }

  function advanceRun() {
    clearRunTimer();
    if (!state.run) return;
    var games = state.run.games;
    var next = state.run.index + 1;
    var freshAt = -1;
    for (var n = next; n < games.length; n++) {
      if (!scoreEntry(games[n])) { freshAt = n; break; }
    }
    if (freshAt >= 0) next = freshAt;
    if (next >= games.length) {
      // Circle back: keep going until every game has been played at least once.
      var inRun = {};
      games.forEach(function (g) { inRun[g.id] = true; });
      var left = eligibleRunGames().filter(function (g) { return !scoreEntry(g) && !inRun[g.id]; });
      if (left.length) {
        mixByTag(left, true).forEach(function (g) { games.push(g); });
      }
    }
    state.run.index = next;
    if (state.run.index >= games.length) showFinale();
    else showIntro();
  }

  function showFinale() {
    clearGame();
    clearRunTimer();
    var saved = Tudi.storage.recordRun(state.player.id, state.run.total, state.run.marks || []);
    if (saved) state.player = saved.player;
    Tudi.storage.awardBadge(state.player.id, 'first-run');
    var fresh = Tudi.storage.getPlayer(state.player.id);
    if (fresh) state.player = fresh;
    state.finale = saved;
    state.view = 'finale';
    Tudi.audio.play('finale');
    renderScreen();
    if (Tudi.cast) Tudi.cast.pose('dance');
  }

  function exitRun() {
    clearGame();
    clearRunTimer();
    state.run = null;
    go('hub');
  }

  function renderHub() {
    var player = state.player;
    var groupLabel = ageLine(player);
    var games = listedGames();
    var grid = ui.el('div', { class: 'hub-grid icon-tiles home-tiles' });
    games.forEach(function (game) { grid.appendChild(gameTile(player, game)); });

    return ui.el('div', { class: 'stack hub home-hero' }, [
      ui.el('div', { class: 'home-hello' }, [
        avatarFrame(player.avatar, 'avatar-frame-lg'),
        ui.el('h1', { class: 'player-name', text: 'Hi, ' + player.name }),
        ui.el('p', { class: 'fine', text: groupLabel + ' · ' + ui.formatScore(Tudi.storage.total(player)) + ' pts' })
      ]),
      ui.el('button', { type: 'button', class: 'btn btn-primary btn-giant', text: 'Play', onClick: function () { startRun(0); } }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Quick run · 4', onClick: function () { startRun(4); } }),
      (Tudi.duels && Tudi.duels.enabled()) ? ui.el('button', { type: 'button', class: 'btn btn-duel', onClick: function () { Tudi.duels.open(); } }, [
        ui.el('span', { text: '⚔️ Duel a friend' }), ui.el('small', { text: 'Play live on two phones' })
      ]) : null,
      grid
    ]);
  }

  function renderGames() {
    var player = state.player;
    var games = listedGames();
    var grid = ui.el('div', { class: 'hub-grid icon-tiles' });
    games.forEach(function (game) { grid.appendChild(gameTile(player, game)); });
    return ui.el('div', { class: 'stack' }, [
      ui.el('h1', { text: 'Games' }),
      grid
    ]);
  }

  function renderMe() {
    var player = state.player;
    return ui.el('div', { class: 'stack' }, [
      ui.el('h1', { text: 'Me' }),
      avatarFrame(player.avatar, 'avatar-frame-lg'),
      ui.el('p', { class: 'player-name', text: player.name }),
      ui.el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        text: ageLine(player),
        onClick: function () {
          state.ageReturn = 'me';
          go('age');
        }
      }),
      badgeRow(player),
      ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Edit look', onClick: function () { editAvatar(player); } }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Host tools', onClick: function () { state.hostUnlocked = false; go('host'); } }),
      ui.el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        text: 'Switch player',
        onClick: function () {
          state.player = null;
          state.run = null;
          go('welcome');
        }
      })
    ]);
  }

  function renderHost() {
    var candy = Tudi.storage.candy.get();
    if (!state.hostUnlocked) {
      var pinInput = ui.el('input', {
        class: 'text-input',
        inputmode: 'numeric',
        maxlength: '4',
        'aria-label': 'Host PIN',
        autocomplete: 'off'
      });
      var pinError = ui.el('p', { class: 'error-text', 'aria-live': 'polite' });
      var pinForm = ui.el('form', { class: 'stack' }, [
        ui.el('p', { class: 'lede', text: 'Enter the 4-digit host PIN.' }),
        pinInput,
        pinError,
        ui.el('button', { type: 'submit', class: 'btn btn-primary', text: 'Unlock' })
      ]);
      pinForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (pinInput.value === candy.pin) {
          state.hostUnlocked = true;
          renderScreen();
          return;
        }
        pinError.textContent = 'That PIN does not match.';
      });
      return ui.el('div', { class: 'stack' }, [
        ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Back', onClick: function () { go('hub'); } }),
        ui.el('h1', { text: 'Host' }),
        pinForm
      ]);
    }

    var count = ui.el('p', { class: 'timer-readout', text: candy.guesses.length + ' guesses locked' });
    var actual = ui.el('input', {
      class: 'text-input',
      type: 'number',
      min: '0',
      step: '1',
      inputmode: 'numeric',
      'aria-label': 'Actual candy count',
      value: candy.actual == null ? '' : String(candy.actual)
    });
    var message = ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
    var stage = ui.el('div', { class: 'host-stage' });
    var pinChange = ui.el('input', {
      class: 'text-input',
      inputmode: 'numeric',
      maxlength: '4',
      value: candy.pin,
      'aria-label': 'New host PIN'
    });

    function podium(ranked) {
      stage.innerHTML = '';
      stage.classList.remove('is-drum');
      var top = ranked.slice(0, 3);
      var visual = [];
      if (top[1]) visual.push({ row: top[1], place: 2 });
      if (top[0]) visual.push({ row: top[0], place: 1 });
      if (top[2]) visual.push({ row: top[2], place: 3 });
      var board = ui.el('div', { class: 'podium' });
      visual.forEach(function (slot) {
        var figure = ui.el('div', { class: 'podium-slot podium-' + slot.place });
        if (Tudi.cast) Tudi.cast.mount(figure, slot.row.avatar, 'dance', { self: false });
        figure.appendChild(ui.el('p', { class: 'podium-place', text: ordinal(slot.place) }));
        figure.appendChild(ui.el('p', { class: 'podium-name', text: slot.row.name }));
        figure.appendChild(ui.el('p', { class: 'fine', text: slot.row.value + ' · ' + ui.formatScore(slot.row.score) }));
        board.appendChild(figure);
      });
      stage.appendChild(board);
      ranked.forEach(function (row, index) {
        stage.appendChild(ui.el('p', { class: 'fine', text: (index + 1) + '. ' + row.name + ' guessed ' + row.value + ' · ' + ui.formatScore(row.score) }));
      });
      if (Tudi.cast) Tudi.cast.pose('dance');
    }

    function award(ranked) {
      var badges = ['jar-champion', 'jar-runner', 'jar-third'];
      ranked.forEach(function (row, index) {
        Tudi.storage.recordScore(row.playerId, 'candy-jar', row.score);
        if (index < 3) Tudi.storage.awardBadge(row.playerId, badges[index]);
      });
      var fresh = Tudi.storage.getPlayer(state.player.id);
      if (fresh) state.player = fresh;
    }

    if (candy.revealed) {
      var rankedNow = candy.guesses.map(function (guess) {
        return {
          name: guess.name,
          avatar: guess.avatar,
          value: guess.value,
          score: Tudi.storage.candyPoints(guess.value, candy.actual),
          off: Math.abs(guess.value - candy.actual)
        };
      }).sort(function (a, b) { return b.score - a.score || a.off - b.off; });
      podium(rankedNow);
    }

    var revealBtn = ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Reveal' });
    revealBtn.addEventListener('click', function () {
      if (candy.revealed) {
        message.textContent = 'This jar is already open. Reset for a new jar.';
        return;
      }
      stage.classList.add('is-drum');
      stage.innerHTML = '<p class="prompt">Drumroll…</p>';
      Tudi.audio.play('countdown');
      setTimeout(function () {
        Tudi.net.mergeGuesses().then(function () { doReveal(); });
      }, 1400);
      function doReveal() {
        var result = Tudi.storage.candy.reveal(actual.value);
        if (result.error) {
          stage.classList.remove('is-drum');
          message.textContent = result.error;
          return;
        }
        candy = result.candy;
        award(result.ranked);
        count.textContent = candy.guesses.length + ' guesses locked';
        Tudi.audio.play('finale');
        podium(result.ranked);
      }
    });

    var checkBtn = ui.el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      text: Tudi.net.enabled ? 'Count guesses from all phones' : 'Shared play is off (no database set)',
      onClick: function () {
        if (!Tudi.net.enabled) return;
        Tudi.net.mergeGuesses().then(function () {
          var fresh = Tudi.storage.candy.get();
          count.textContent = fresh.guesses.length + ' guesses locked';
        });
      }
    });

    var resetBtn = ui.el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      text: 'New jar',
      onClick: function () {
        var next = Tudi.storage.candy.reset();
        if (!next) return;
        candy = next;
        count.textContent = '0 guesses locked';
        actual.value = '';
        stage.innerHTML = '';
        message.textContent = 'A new jar is ready. Old guesses are cleared.';
      }
    });

    var pinBtn = ui.el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      text: 'Save PIN',
      onClick: function () {
        var saved = Tudi.storage.candy.setPin(pinChange.value);
        message.textContent = saved.error || 'PIN saved on this device.';
      }
    });

    return ui.el('div', { class: 'stack' }, [
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Back', onClick: function () { go('hub'); } }),
      ui.el('h1', { text: 'Host' }),
      partyPanel(),
      ui.el('h2', { class: 'host-sub', text: 'Host PIN' }),
      ui.el('label', { class: 'field', text: 'Host PIN' }, [pinChange]),
      message,
      pinBtn,
      playersPanel()
    ]);
  }

  function partyPanel() {
    var stats = ui.el('p', { class: 'host-stats', text: 'Loading the party…' });
    function load() {
      Tudi.party.summary().then(function (x) { stats.textContent = x.players + ' players · ' + x.plays + ' games played · ' + x.duels + ' duel wins'; });
    }
    load();
    var msg = ui.el('p', { class: 'fine', 'aria-live': 'polite' });
    return ui.el('div', { class: 'host-party stack' }, [
      ui.el('h2', { class: 'host-sub', text: 'Party control' }),
      stats,
      ui.el('button', { type: 'button', class: 'btn btn-primary', text: '📺 Open the TV leaderboard', onClick: function () { window.open(Tudi.party.tvUrl(), '_blank'); } }),
      ui.el('p', { class: 'fine', text: 'TV page address: ' + Tudi.party.tvUrl() }),
      ui.el('button', { type: 'button', class: 'btn btn-primary', text: '🏆 Announce the winners', onClick: function () { Tudi.party.announce(); } }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost', text: '🧹 Clear waiting duels', onClick: function () { Tudi.party.clearDuels().then(function () { msg.textContent = 'Waiting duels cleared.'; }); } }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Refresh numbers', onClick: load }),
      msg
    ]);
  }

  // Host tool: list everyone, reset a secret code, or remove a player.
  function playersPanel() {
    var box = ui.el('div', { class: 'stack host-players' });
    var list = ui.el('div', { class: 'stack' });
    var note = ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
    box.appendChild(ui.el('h2', { text: 'Players' }));
    box.appendChild(ui.el('p', { class: 'fine', text: 'Reset a forgotten secret code, or remove someone. Removing clears their scores for good.' }));
    box.appendChild(note);
    box.appendChild(list);

    function rows(remote) {
      var byKey = {};
      Tudi.storage.listPlayers().forEach(function (p) {
        byKey[Tudi.storage.nameKey(p.name)] = { id: p.id, name: p.name, age: p.age, key: Tudi.storage.nameKey(p.name), local: true };
      });
      (remote || []).forEach(function (r) { if (!byKey[r.key]) byKey[r.key] = r; });
      return Object.keys(byKey).map(function (k) { return byKey[k]; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    function paint(remote) {
      list.innerHTML = '';
      var all = rows(remote);
      if (!all.length) list.appendChild(ui.el('p', { class: 'fine', text: 'No players yet.' }));
      all.forEach(function (entry) {
        var resetBtn = ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Reset code' });
        var removeBtn = ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Remove' });
        list.appendChild(ui.el('div', { class: 'host-player-row' }, [
          ui.el('span', { class: 'host-player-name', text: entry.name + (entry.age ? ' · ' + entry.age : '') }),
          resetBtn,
          removeBtn
        ]));
        resetBtn.addEventListener('click', function () {
          var input = ui.el('input', { class: 'text-input', inputmode: 'numeric', maxlength: '4', placeholder: '4 numbers', 'aria-label': 'New code', autocomplete: 'off' });
          ui.modal({
            title: 'New code for ' + entry.name,
            body: ui.el('div', { class: 'stack' }, [ui.el('p', { text: 'Type a new 4-number code and tell them.' }), input]),
            confirmLabel: 'Save code',
            cancelLabel: 'Cancel'
          }).then(function (ok) {
            if (!ok) return;
            var pin = input.value.replace(/\D/g, '');
            if (!/^\d{4}$/.test(pin)) { note.textContent = 'The code must be 4 numbers. Nothing changed.'; return; }
            if (entry.local) Tudi.storage.resetPin(entry.id, pin);
            Tudi.net.hostResetPin(entry, pin).then(function () {
              note.textContent = entry.name + ' can now sign in with the new code.';
            });
          });
        });
        removeBtn.addEventListener('click', function () {
          ui.modal({
            title: 'Remove ' + entry.name + '?',
            body: 'This deletes their profile and scores. It cannot be undone.',
            confirmLabel: 'Remove',
            cancelLabel: 'Keep'
          }).then(function (ok) {
            if (!ok) return;
            if (entry.local) Tudi.storage.removePlayer(entry.id);
            Tudi.net.hostRemove(entry).then(function () {
              note.textContent = entry.name + ' was removed.';
              Tudi.net.listProfiles().then(paint);
            });
            paint([]);
          });
        });
      });
    }
    paint([]);
    Tudi.net.listProfiles().then(paint);
    return box;
  }

  function renderLeaderboard() {
    var games = Tudi.games.all().filter(function (game) { return game.listed !== false; });
    var mode = 'overall';
    var gameId = games[0] ? games[0].id : '';
    var tabRow = ui.el('div', { class: 'lb-tabs' });
    var picker = ui.el('select', { class: 'text-input', 'aria-label': 'Game' });
    games.forEach(function (game) {
      picker.appendChild(ui.el('option', { value: game.id, text: game.title }));
    });
    var board = ui.el('div', { class: 'lb-board' });

    function rowsFor() {
      if (mode === 'game') return Tudi.storage.leaderboard(gameId);
      var rows = Tudi.storage.leaderboard(null);
      return rows;
    }

    function paint() {
      tabRow.innerHTML = '';
      [['overall', 'Overall'], ['game', 'Per game']].forEach(function (pair) {
        tabRow.appendChild(ui.el('button', {
          type: 'button',
          class: 'chip' + (mode === pair[0] ? ' is-on' : ''),
          text: pair[1],
          onClick: function () { mode = pair[0]; paint(); }
        }));
      });
      picker.hidden = mode !== 'game';
      board.innerHTML = '';
      var rows = rowsFor();
      var key = mode + ':' + (mode === 'game' ? gameId : '');
      var prev = {};
      try { prev = JSON.parse(localStorage.getItem('tudi.lb.snapshot') || '{}')[key] || {}; } catch (err) { prev = {}; }
      var nextSnap = {};
      if (!rows.length) {
        board.appendChild(ui.el('p', { class: 'empty', text: 'Nobody has played yet. Be the first name on the board.' }));
        return;
      }
      var podium = ui.el('div', { class: 'podium lb-podium' });
      var order = [];
      if (rows[1]) order.push({ row: rows[1], place: 2 });
      if (rows[0]) order.push({ row: rows[0], place: 1 });
      if (rows[2]) order.push({ row: rows[2], place: 3 });
      order.forEach(function (slot) {
        var figure = ui.el('button', { type: 'button', class: 'podium-slot podium-' + slot.place, 'aria-label': 'View ' + slot.row.player.name });
        if (Tudi.cast) Tudi.cast.mount(figure, slot.row.player.avatar, 'jig', { self: false });
        figure.addEventListener('click', function () {
          if (Tudi.cast && Tudi.cast.openStage) Tudi.cast.openStage(slot.row.player.avatar);
        });
        figure.appendChild(ui.el('div', { class: 'podium-step' }, [
          ui.el('p', { class: 'podium-name', text: slot.row.player.name }),
          ui.el('p', { class: 'fine', text: ui.formatScore(slot.row.score) })
        ]));
        podium.appendChild(figure);
      });
      board.appendChild(podium);
      rows.forEach(function (row, index) {
        nextSnap[row.player.id] = index;
        var mine = state.player && row.player.id === state.player.id;
        var arrow = '';
        if (prev[row.player.id] != null) {
          if (prev[row.player.id] > index) arrow = ' ↑';
          else if (prev[row.player.id] < index) arrow = ' ↓';
        }
        var detail = ageLine(row.player);
        if (mode === 'game') detail += ' · Lv ' + Tudi.levels.playLevel(row.player, gameId);
        board.appendChild(ui.el('div', { class: 'lb-row' + (mine ? ' is-me' : '') }, [
          ui.el('span', { class: 'rank', text: String(index + 1) + arrow }),
          avatarFrame(row.player.avatar, 'avatar-frame-sm'),
          ui.el('span', { class: 'player-meta' }, [
            ui.el('span', { class: 'player-name', text: row.player.name + (mine ? ' · You' : '') }),
            ui.el('span', { class: 'age-badge', text: detail })
          ]),
          ui.el('span', { class: 'lb-score', text: ui.formatScore(row.score) })
        ]));
      });
      try {
        var all = JSON.parse(localStorage.getItem('tudi.lb.snapshot') || '{}');
        all[key] = nextSnap;
        localStorage.setItem('tudi.lb.snapshot', JSON.stringify(all));
      } catch (err) {}
    }
    picker.addEventListener('change', function () { gameId = picker.value; paint(); });
    paint();
    return ui.el('div', { class: 'stack dashboard' }, [
      ui.el('h1', { text: 'Leaderboard' }),
      tabRow,
      picker,
      board
    ]);
  }

  function renderPlay() {
    var game = state.game;
    var level = Tudi.levels.playLevel(state.player, game.id);
    var mascot = ui.el('div', { class: 'mascot-dock', id: 'mascot-dock' });
    if (Tudi.cast) Tudi.cast.mount(mascot, state.player.avatar, 'idle');
    return ui.el('div', { class: 'stack play' }, [
      raceLane(),
      ui.el('div', { class: 'play-bar' }, [
        ui.el('button', { type: 'button', class: 'btn btn-ghost', text: state.run ? 'Exit run' : 'Back', onClick: leaveGame }),
        ui.el('div', { class: 'play-heading' }, [
          ui.el('h1', { class: 'play-title', text: game.title }),
          ui.el('p', { class: 'diff-pill', text: 'Lv ' + level })
        ]),
        ui.el('span', { class: 'timer-readout', id: 'round-timer-read', text: '' }),
        mascot
      ]),
      ui.el('div', { class: 'timer round-timer is-idle', id: 'round-timer', 'aria-hidden': 'true' }, [
        ui.el('div', { class: 'timer-fill', id: 'round-timer-fill' })
      ]),
      ui.el('div', { id: 'game-root', class: 'game-root' })
    ]);
  }

  function burst(parent) {
    if (ui.prefersReducedMotion()) return;
    var layer = ui.el('div', { class: 'confetti', 'aria-hidden': 'true' });
    var colors = ['#E82429', '#A41935', '#3768A0', '#F5C518', '#1F9D7A'];
    for (var i = 0; i < 26; i++) {
      var bit = ui.el('i');
      bit.style.left = Math.random() * 100 + '%';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (Math.random() * 0.35) + 's';
      layer.appendChild(bit);
    }
    parent.appendChild(layer);
  }

  function breakdownList(result) {
    var pack = result.pack || { accuracy: 0, speed: 0 };
    return ui.el('ul', { class: 'score-break' }, [
      ui.el('li', {}, [
        ui.el('span', { text: 'Accuracy' }),
        ui.el('span', { text: ui.formatScore(pack.accuracy) })
      ]),
      ui.el('li', {}, [
        ui.el('span', { text: 'Speed' }),
        ui.el('span', { text: ui.formatScore(pack.speed) })
      ])
    ]);
  }

  function renderResults() {
    var result = state.result;
    var saved = result.saved;
    var detail;
    if (saved.practice) detail = 'That was for fun. Your scored tries on this game are used up.';
    else if (saved.isBest) detail = 'New best on ' + result.game.title + '.';
    else if (result.score > 0) detail = 'Your best is ' + ui.formatScore(saved.best) + '.';
    else detail = 'Another try is ready when you are.';
    var levelNote = saved.nextLevel !== saved.level ? 'Next time: Lv ' + saved.nextLevel : '';
    var wrap = ui.el('section', { class: 'results stack' }, [
      avatarFrame(state.player.avatar, 'avatar-frame-lg'),
      ui.el('p', { class: 'level-badge', text: 'Lv ' + (result.playedLevel || saved.level) }),
      ui.el('p', { class: 'star-line', text: Tudi.score.starText(saved.stars) }),
      ui.el('p', { class: 'eyebrow', text: state.player.name }),
      ui.el('p', { class: 'score-num', text: ui.formatScore(result.score) }),
      breakdownList(result),
      ui.el('p', { class: 'lede', text: detail }),
      levelNote ? ui.el('p', { class: 'fine', text: levelNote }) : null,
      result.badgeName ? ui.el('p', { class: 'fine', text: 'Badge: ' + result.badgeName }) : null,
      rankText(result.game.id) ? ui.el('p', { class: 'rank-line', text: 'You are ' + rankText(result.game.id).replace(' of ', ' of ') + ' on ' + result.game.title }) : null,
      ui.el('p', { class: 'fine', text: 'Total best ' + ui.formatScore(saved.total) }),
      ui.el('div', { class: 'lock-row result-actions' }, [
        ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Next game', onClick: playNextGame }),
        isLocked(result.game) ? null : ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Play again', onClick: function () { openGame(result.game); } }),
        ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'All games', onClick: function () { go('hub'); } }),
        ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Leaderboard', onClick: function () { go('leaderboard'); } })
      ])
    ]);
    if (saved.isBest) burst(wrap);
    return wrap;
  }

  function openGame(game) {
    if (isLocked(game)) {
      var entry = scoreEntry(game);
      ui.modal({
        title: 'Already played',
        body: game.title + ' only gets one try so the answers stay a surprise for everyone. You scored ' + ui.formatScore(entry.best) + (rankText(game.id) ? ' (' + rankText(game.id) + ')' : '') + '.',
        confirmLabel: 'OK',
        cancelLabel: null
      });
      return;
    }
    clearGame();
    clearRunTimer();
    state.run = null;
    state.single = game;
    showIntro();
  }

  function activeGame() {
    if (state.run) return state.run.games[state.run.index];
    return state.single;
  }

  function armTimer(seconds, onDone) {
    var fills = [];
    var bar = document.getElementById('round-timer');
    if (bar) bar.classList.remove('is-idle');
    var header = document.getElementById('round-timer-fill');
    if (header) fills.push(header);
    var root = document.getElementById('game-root');
    if (root) {
      var extra = root.querySelectorAll('.timer-fill');
      for (var i = 0; i < extra.length; i++) fills.push(extra[i]);
    }
    var read = document.getElementById('round-timer-read');
    var lastBeep = 99;
    var handle = Tudi.ui.startTimer(null, seconds * 1000, function () {
      if (onDone) onDone();
    });
    var iv = setInterval(function () {
      var left = Math.ceil(handle.fractionLeft() * seconds);
      fills.forEach(function (fill) { fill.style.transform = 'scaleX(' + handle.fractionLeft() + ')'; });
      if (read) read.textContent = left + 's';
      if (left > 0 && left <= 3 && left < lastBeep) {
        lastBeep = left;
        Tudi.audio.play('countdown');
      }
    }, 200);
    return {
      stop: function () {
        handle.stop();
        clearInterval(iv);
      },
      fractionLeft: function () { return handle.fractionLeft(); },
      elapsed: function () { return Math.round((1 - handle.fractionLeft()) * seconds * 1000); }
    };
  }

  function countUpTimer(parSeconds) {
    var read = document.getElementById('round-timer-read');
    var bar = document.getElementById('round-timer');
    if (bar) bar.classList.remove('is-idle');
    var handle = Tudi.ui.startCountUp(function (elapsed) {
      if (read) read.textContent = formatClock(elapsed);
    });
    return {
      stop: function () { handle.stop(); },
      elapsed: function () { return handle.elapsed(); },
      fractionLeft: function () {
        return handle.fractionLeft((parSeconds || 45) * 1000);
      }
    };
  }

  function startGame(game) {
    clearGame();
    finishing = false;
    state.game = game;
    state.view = 'play';
    renderScreen();
    var level = state.practiceRun ? 1 : Tudi.levels.playLevel(state.player, game.id);
    state.playedLevel = level;
    var params = Tudi.levels.tune(state.player, game.id, level, Tudi.levels.params(game.id, level));
    var root = document.getElementById('game-root');
    var handles = [];
    if (!state.practiceRun && Tudi.levels.scoredTries(game.id) === 1) {
      root.parentNode.insertBefore(ui.el('p', { class: 'one-try-banner', text: 'ONE TRY ONLY. Your first answer is final.' }), root);
    }
    var cleanup = game.start(root, {
      player: state.player,
      level: level,
      params: params,
      difficulty: Tudi.levels.legacy(state.player.ageGroup, level, params),
      arm: function (seconds, onDone) {
        var handle = armTimer(seconds, onDone);
        handles.push(handle);
        return handle;
      },
      countUp: function (parSeconds) {
        var handle = countUpTimer(parSeconds);
        handles.push(handle);
        return handle;
      },
      onFinish: function (score) { finishGame(game, score); }
    });
    var inner = typeof cleanup === 'function' ? cleanup : function () {};
    state.cleanup = function () {
      handles.forEach(function (handle) { handle.stop(); });
      inner();
    };
  }

  function awardFor(game, pack) {
    var name = '';
    if (game.id === 'wire-up' && pack.accuracy >= 700) {
      var wire = Tudi.storage.awardBadge(state.player.id, 'perfect-wire');
      if (wire && wire.fresh) name = 'Perfect Wire';
      if (wire && wire.player) state.player = wire.player;
    }
    if (game.id === 'guess-santa' && pack.accuracy >= 700) {
      var santa = Tudi.storage.awardBadge(state.player.id, 'santa-spotter');
      if (santa && santa.fresh) name = 'Santa Spotter';
      if (santa && santa.player) state.player = santa.player;
    }
    return name;
  }

  function ghostScore(ghost, done) {
    if (!ghost || done <= 0 || !ghost.rounds) return 0;
    return ghost.rounds[Math.min(done, ghost.rounds.length) - 1] || 0;
  }

  function notePass(beforeTotal, gamesDone) {
    if (!state.run) return;
    var ghosts = Tudi.storage.ghosts(state.run.games.length, state.player.id);
    var prevBest = beforeTotal;
    var nowBest = state.run.total;
    ghosts.forEach(function (ghost) {
      prevBest = Math.max(prevBest, ghostScore(ghost, gamesDone - 1));
      nowBest = Math.max(nowBest, ghostScore(ghost, gamesDone));
    });
    var beforeScale = Math.max(prevBest, 1);
    var nowScale = Math.max(nowBest, 1);
    var before = beforeTotal / beforeScale;
    var now = state.run.total / nowScale;
    var note = '';
    ghosts.forEach(function (ghost) {
      var prev = ghostScore(ghost, gamesDone - 1) / beforeScale;
      var current = ghostScore(ghost, gamesDone) / nowScale;
      if (before <= prev && now > current) note = 'is-cheer';
      else if (before >= prev && now < current) note = 'is-taunt';
    });
    state.run.passNote = note;
  }

  function raceLane() {
    if (!state.run || !Tudi.cast) return null;
    var run = state.run;
    var ghosts = Tudi.storage.ghosts(run.games.length, state.player.id);
    var done = run.gamesDone || 0;
    var mine = run.total || 0;
    var scale = mine;
    ghosts.forEach(function (ghost) { scale = Math.max(scale, ghostScore(ghost, done)); });
    scale = Math.max(scale, 1);
    var track = ui.el('div', { class: 'race-track' });
    track.appendChild(ui.el('div', { class: 'race-flag', 'aria-hidden': 'true' }, [
      ui.el('i'),
      ui.el('span', { class: 'race-banner' })
    ]));
    var field = [{ avatar: state.player.avatar, name: 'You', score: mine, self: true, note: run.passNote }];
    ghosts.forEach(function (ghost) {
      field.push({ avatar: ghost.avatar, name: ghost.name, score: ghostScore(ghost, done), self: false, note: '' });
    });
    field.sort(function (a, b) { return b.score - a.score; });
    var used = [];
    field.forEach(function (entry) {
      var pct = mine === 0 && done === 0
        ? [22, 48, 74][used.length] || 22
        : Math.max(14, Math.min(76, (entry.score / scale) * 62 + 14));
      var guard = 0;
      while (used.some(function (spot) { return Math.abs(spot - pct) < 14; }) && guard < 5) {
        pct = Math.max(12, pct - 14);
        guard += 1;
      }
      used.push(pct);
      var runner = ui.el('div', { class: 'race-runner' + (entry.self ? ' is-self' : '') + (entry.note ? ' ' + entry.note : '') });
      runner.style.left = pct + '%';
      Tudi.cast.mount(runner, entry.avatar, 'idle', { self: entry.self });
      runner.insertBefore(ui.el('span', { class: 'race-name', text: entry.name }), runner.firstChild);
      track.appendChild(runner);
    });
    return ui.el('div', { class: 'race-lane' }, [
      ui.el('p', { class: 'fine race-label', text: ghosts.length ? 'Race' : 'Race · friends on this device show up here' }),
      track
    ]);
  }

  function finishGame(game, raw) {
    if (finishing) return;
    finishing = true;
    clearGame();
    var pack = Tudi.score.normalize(raw);
    if (raw && raw.timeMs) pack.timeMs = raw.timeMs;
    if (state.practiceRun) {
      state.practiceRun = false;
      finishing = false;
      ui.modal({
        title: 'Practice done',
        body: 'That was a practice round at the easiest level, so it does not count. The real game starts at your level.',
        confirmLabel: 'Start for real',
        cancelLabel: 'Back'
      }).then(function (ok) { if (ok) beginRound(); else showIntro(); });
      return;
    }
    var saved = Tudi.storage.recordScore(state.player.id, game.id, pack.score, pack.timeMs);
    if (!saved) {
      state.run = null;
      state.view = 'hub';
      renderScreen();
      return;
    }
    state.player = saved.player;
    var badgeName = awardFor(game, pack);
    state.result = {
      game: game,
      score: pack.score,
      pack: pack,
      saved: saved,
      combo: 0,
      badgeName: badgeName,
      playedLevel: state.playedLevel || saved.level
    };
    if (state.run) {
      var bonus = 0; // combo bonus removed
      var before = state.run.total;
      state.run.lastBonus = bonus;
      state.run.total += pack.score + bonus;
      state.run.gamesDone = state.run.index + 1;
      state.run.marks.push(state.run.total);
      state.result.combo = bonus;
      notePass(before, state.run.gamesDone);
      state.view = 'splash';
      Tudi.audio.play(bonus ? 'combo' : (pack.score > 0 ? 'ok' : 'bad'));
      renderScreen();
      if (bonus && Tudi.cast) Tudi.cast.pose('combo');
      return;
    }
    state.view = 'results';
    Tudi.audio.play(pack.score > 0 ? 'win' : 'bad');
    renderScreen();
  }

  function scoredBefore(gameId) {
    var fresh = state.player && Tudi.storage.getPlayer(state.player.id);
    return !!(fresh && fresh.scores && fresh.scores[gameId] && fresh.scores[gameId].plays >= 1);
  }

  function renderIntro() {
    var game = activeGame();
    var run = state.run;
    var info = Tudi.levels.howTo(game.id);
    var level = Tudi.levels.playLevel(state.player, game.id);
    var hero = ui.el('div', { class: 'intro-cast' });
    if (Tudi.cast) Tudi.cast.mount(hero, state.player.avatar, 'hop');
    var beats = ['hop', 'jig', 'floss', 'cheer'];
    var beat = 0;
    clearInterval(state.introBeat);
    state.introBeat = setInterval(function () {
      beat = (beat + 1) % beats.length;
      if (Tudi.cast) Tudi.cast.pose(beats[beat]);
    }, 1500);
    var demo = ui.el('div', { class: 'intro-demo' });
    demo.innerHTML = Tudi.levels.howtoSvg(info.kind, game.id);
    var stage = ui.el('div', { class: 'intro-stage' }, [hero, demo]);
    return ui.el('section', { class: 'intro-card stack' }, [
      run ? ui.el('p', { class: 'eyebrow', text: 'Game ' + (run.index + 1) + ' of ' + run.games.length }) : null,
      ui.el('h1', { class: 'play-title', text: game.title }),
      ui.el('p', { class: 'level-badge', text: 'Lv ' + level }),
      stage,
      ui.el('p', { class: 'intro-goal', text: info.say }),
      ui.el('p', { class: 'fine one-try-note', text: Tudi.levels.oneTry(game.id)
        ? 'ONE try only. Your first score is the one that counts, and then this game locks.'
        : (triesLeft(game) > 0
          ? 'Scored tries left: ' + triesLeft(game) + ' of ' + Tudi.levels.scoredTries(game.id) + '. After that you can still play for fun.'
          : 'Your scored tries are used up. This round is just for fun.') }),
      ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Got it, START', onClick: beginRound }),
      Tudi.levels.oneTry(game.id) ? null : ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Try a practice round first', onClick: function () { clearRunTimer(); state.practiceRun = true; startGame(game); } }),
      ui.el('div', { class: 'intro-links' }, [
        ui.el('button', { type: 'button', class: 'text-link', text: run ? 'Skip this game' : 'Skip', onClick: function () { if (run) advanceRun(); else go('hub'); } }),
        ui.el('button', {
          type: 'button',
          class: 'text-link',
          text: 'Home',
          onClick: function () { if (run) exitRun(); else go('hub'); }
        })
      ])
    ]);
  }

  function renderSplash() {
    var run = state.run;
    var result = state.result;
    var hero = ui.el('div', { class: 'splash-cast' });
    if (Tudi.cast) Tudi.cast.mount(hero, state.player.avatar, result.combo ? 'combo' : 'cheer');
    var levelNote = result.saved.nextLevel !== result.saved.level ? 'Next time: Lv ' + result.saved.nextLevel : '';
    return ui.el('section', { class: 'run-splash stack' }, [
      raceLane(),
      hero,
      ui.el('p', { class: 'level-badge', text: 'Lv ' + (result.playedLevel || result.saved.level) }),
      ui.el('p', { class: 'star-line', text: Tudi.score.starText(result.saved.stars) }),
      ui.el('p', { class: 'eyebrow', text: result.game.title }),
      ui.el('p', { class: 'score-num', text: ui.formatScore(result.score) }),
      breakdownList(result),
      ui.el('p', { class: 'lede', text: 'Nice.' }),
      levelNote ? ui.el('p', { class: 'fine', text: levelNote }) : null,
      result.badgeName ? ui.el('p', { class: 'fine', text: 'Badge: ' + result.badgeName }) : null,
      ui.el('p', { class: 'timer-readout', text: 'Run total ' + ui.formatScore(run.total) }),
      ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Next game', onClick: advanceRun }),
      ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Exit to home', onClick: exitRun })
    ]);
  }

  function renderFinale() {
    var run = state.run;
    var ghosts = Tudi.storage.ghosts(run.games.length, state.player.id);
    var field = ghosts.map(function (ghost) {
      return { name: ghost.name, avatar: ghost.avatar, total: ghost.total || 0, self: false };
    });
    field.push({ name: state.player.name, avatar: state.player.avatar, total: run.total, self: true });
    field.sort(function (a, b) { return b.total - a.total || a.name.localeCompare(b.name); });
    var place = 1;
    field.forEach(function (entry, index) { if (entry.self) place = index + 1; });
    var top = field.slice(0, 3);
    var visual = [];
    if (top[1]) visual.push({ entry: top[1], place: 2 });
    if (top[0]) visual.push({ entry: top[0], place: 1 });
    if (top[2]) visual.push({ entry: top[2], place: 3 });
    var podium = ui.el('div', { class: 'podium' });
    visual.forEach(function (slot) {
      var figure = ui.el('div', { class: 'podium-slot podium-' + slot.place });
      if (Tudi.cast) Tudi.cast.mount(figure, slot.entry.avatar, 'dance', { self: slot.entry.self });
      figure.appendChild(ui.el('p', { class: 'podium-place', text: ordinal(slot.place) }));
      figure.appendChild(ui.el('p', { class: 'podium-name', text: slot.entry.name }));
      figure.appendChild(ui.el('p', { class: 'fine', text: ui.formatScore(slot.entry.total) }));
      podium.appendChild(figure);
    });
    var best = state.finale && state.finale.best;
    var wrap = ui.el('section', { class: 'finale results stack' }, [
      ui.el('p', { class: 'eyebrow', text: 'Run complete' }),
      ui.el('h1', { text: 'You finished ' + ordinal(place) }),
      podium,
      ui.el('p', { class: 'score-num', text: ui.formatScore(run.total) }),
            ui.el('p', { class: 'fine', text: 'Best run saved: ' + ui.formatScore(best || run.total) }),
      badgeRow(state.player),
      ui.el('div', { class: 'lock-row' }, [
        ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Home', onClick: function () { state.run = null; go('hub'); } }),
        ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Leaderboard', onClick: function () { state.run = null; go('leaderboard'); } })
      ])
    ]);
    burst(wrap);
    return wrap;
  }

  function leaveGame() {
    ui.modal({
      title: state.run ? 'Exit this run?' : 'Leave this game?',
      body: state.run ? 'The run stops here and is not saved.' : 'Your score will not be saved.',
      confirmLabel: 'Exit',
      cancelLabel: 'Keep playing'
    }).then(function (ok) {
      if (!ok || state.view !== 'play') return;
      if (state.run) exitRun();
      else go('hub');
    });
  }

  var SOUND_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9.5a4 4 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/></svg>';
  var SOUND_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 10l5 5M21 10l-5 5"/></svg>';

  function syncSound() {
    var button = document.getElementById('sound-toggle');
    var on = Tudi.audio.enabled();
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    button.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    button.innerHTML = on ? SOUND_ON : SOUND_OFF;
  }

  document.getElementById('sound-toggle').addEventListener('click', function () {
    var next = !Tudi.audio.enabled();
    Tudi.audio.setEnabled(next);
    if (state.player) {
      var saved = Tudi.storage.updateProfile(state.player.id, { sound: next });
      if (saved) state.player = saved;
    }
    syncSound();
    if (next) Tudi.audio.play('tap');
  });

  document.getElementById('brand-home').addEventListener('click', function () {
    if (state.view === 'play') leaveGame();
    else if (state.player) go('hub');
    else go('welcome');
  });

  function syncTabs() {
    var bar = document.getElementById('tabbar');
    if (!bar) return;
    var show = !!(state.player && ['hub', 'games', 'leaderboard', 'me'].indexOf(state.view) !== -1);
    bar.hidden = !show;
    document.body.classList.toggle('has-tabs', show);
    document.body.setAttribute('data-view', state.view || '');
    var buttons = bar.querySelectorAll('button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle('is-on', buttons[i].getAttribute('data-view') === state.view);
    }
  }

  var tabbar = ui.el('nav', { class: 'tabbar', id: 'tabbar', hidden: true, 'aria-label': 'Sections' });
  [['hub', 'Home'], ['games', 'Games'], ['leaderboard', 'Board'], ['me', 'Me']].forEach(function (pair) {
    tabbar.appendChild(ui.el('button', {
      type: 'button',
      'data-view': pair[0],
      text: pair[1],
      onClick: function () {
        if (!state.player) return;
        if (state.view === 'play' || state.view === 'intro') return;
        state.run = null;
        go(pair[0]);
      }
    }));
  });
  document.querySelector('.app').appendChild(tabbar);

  Tudi.audio.bind(null);
  syncSound();
  renderScreen();
})(window.Tudi = window.Tudi || {});
