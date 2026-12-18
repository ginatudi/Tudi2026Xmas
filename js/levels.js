(function (Tudi) {
  'use strict';

  // Skill is 1–10 per player per game. Age only picks the starting level.
  // Scores never multiply by level: a strong round is worth the same at L2 and L9.
  var LEGACY_START = { under8: 1, '8-12': 3, teen: 5, adult: 6 };
  var LEGACY_AGE = { under8: 5, '8-12': 10, teen: 15, adult: 30 };
  var AGE_BANDS = [
    { id: '3-4', max: 4, label: 'Ages 3–4', short: '3–4', start: 1, support: 'only' },
    { id: '5-6', max: 6, label: 'Ages 5–6', short: '5–6', start: 2, support: 'words' },
    { id: '7-8', max: 8, label: 'Ages 7–8', short: '7–8', start: 3, support: 'easy' },
    { id: '9-10', max: 10, label: 'Ages 9–10', short: '9–10', start: 4, support: 'full' },
    { id: '11-12', max: 12, label: 'Ages 11–12', short: '11–12', start: 5, support: 'full' },
    { id: '13-17', max: 17, label: 'Ages 13–17', short: '13–17', start: 6, support: 'full' },
    { id: '18+', max: 99, label: 'Adult', short: 'Adult', start: 7, support: 'full' }
  ];
  var BANDS = { easy: [1, 3], normal: [4, 6], hard: [6, 8], expert: [8, 10] };

  var TAGS = {
    'guess-red': 'quick',
    'guess-santa': 'quick',
    thermostat: 'quick',
    memory: 'quick',
    trivia: 'brain',
    'duct-maze': 'brain',
    'wire-up': 'brain',
    'sketch-reveal': 'brain',
    'pin-branches': 'brain',
    'guess-office': 'brain',
    snowflakes: 'action',
    'chiller-hunt': 'action',
    'whats-missing': 'brain',
    'star-artist': 'action',
    'candy-jar': 'event',
    'truck-jam': 'brain',
    'spot-difference': 'brain',
    'square-up': 'brain',
    'picture-groups': 'brain',
    'whodunit': 'quick',
    'avatar-dash': 'action',
    'filter-swap': 'brain',
    'roof-hoist': 'action',
    'whack-gremlin': 'action',
    'cane-snake': 'action',
    'word-scramble': 'brain',
    'connect-four': 'brain'
  };

  var BADGES = [
    { id: 'first-run', name: 'First Run', hint: 'Finish a Play run' },
    { id: 'perfect-wire', name: 'Perfect Wire', hint: 'Match every wire' },
    { id: 'santa-spotter', name: 'Santa Spotter', hint: 'Find the boss Santa' },
    { id: 'duel-1', name: 'First Duel Win', hint: 'Win a live duel' },
    { id: 'duel-3', name: 'Duel Champ', hint: 'Win 3 live duels' },
    { id: 'jar-champion', name: 'Jar Champion', hint: 'Closest candy-jar guess' },
    { id: 'jar-runner', name: 'Jar Runner-up', hint: 'Second closest candy-jar guess' },
    { id: 'jar-third', name: 'Jar Third', hint: 'Third closest candy-jar guess' }
  ];

  function clampLevel(n) {
    n = Math.round(Number(n) || 1);
    if (n < 1) return 1;
    if (n > 10) return 10;
    return n;
  }

  function tOf(level) {
    return (clampLevel(level) - 1) / 9;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function at(list, level) {
    return list[clampLevel(level) - 1];
  }

  function how(say, kind) {
    return { say: say, kind: kind };
  }

  var HOW = {
    'guess-red': how('Tap the Tudi red.', 'tap'),
    'guess-santa': how('Tap the boss in the Santa suit.', 'tap'),
    thermostat: how('Stop the needle on the number.', 'dial'),
    'truck-jam': how('Slide the red truck to the exit.', 'jam'),
    memory: how('Tap two cards that match.', 'memory'),
    trivia: how('Tap the right answer.', 'tap'),
    'duct-maze': how('Turn the ducts so air reaches every room.', 'maze'),
    'wire-up': how('Drag each wire to its color.', 'wire'),
    'sketch-reveal': how('Guess the picture as it draws.', 'sketch'),
    'pin-branches': how('Tap the map on the branch.', 'pin'),
    'guess-office': how('Name the office as the photo opens.', 'tap'),
    snowflakes: how('Catch snow. Dodge coal.', 'snow'),
    'chiller-hunt': how('Walk the room and tap the glowing parts.', 'hunt'),
    'whats-missing': how('Look, then tap the one that left.', 'tap'),
    'star-artist': how('Look at the star, then draw it.', 'sketch'),
    'candy-jar': how('Guess how many candies are in the jar.', 'tap'),
    'spot-difference': how('Tap what changed in the bottom picture.', 'tap'),
    'square-up': how('Drag tiles to rebuild the picture.', 'maze'),
    'picture-groups': how('Tap pictures that belong together.', 'tap'),
    'whodunit': how('Read the clues. Tap who did it.', 'tap'),
    'avatar-dash': how('Tap to jump, tap again to double jump. Land on gremlins!', 'tap'),
    'filter-swap': how('Tap a rack, tap where it goes. Same size only!', 'tap'),
    'roof-hoist': how('Time the claw over the right box and tap. Careful, it can slip!', 'tap'),
    'whack-gremlin': how('Tap the grey gremlins. Leave everything else alone.', 'tap'),
    'cane-snake': how('Swipe to steer. Eat canes, do not crash.', 'tap'),
    'word-scramble': how('Tap the letters in order to spell the word.', 'tap'),
    'connect-four': how('Drop discs. Get four in a row first.', 'tap')
  };

  function params(id, level) {
    level = clampLevel(level);
    var t = tOf(level);
    if (id === 'wire-up') {
      return {
        count: at([3, 3, 5, 6, 7, 8, 9, 10, 11, 12], level),
        seconds: at([70, 60, 32, 28, 26, 24, 22, 20, 18, 16], level),
        similar: level >= 6,
        rotate: level >= 7,
        decoys: level >= 8 ? 2 : 0,
        crossed: level >= 8
      };
    }
    if (id === 'thermostat') {
      return {
        speed: at([70, 100, 130, 170, 210, 260, 310, 360, 400, 460], level),
        tolerance: at([6, 3.5, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3, 0.28, 0.25], level),
        guide: level <= 2,
        reverse: level >= 8,
        surge: level >= 9,
        tries: 3,
        seconds: 45
      };
    }
    if (id === 'duct-maze') {
      return {
        size: at([3, 3, 4, 4, 5, 5, 6, 6, 7, 7], level),
        scramble: at([1, 2, 0, 0, 0, 0, 0, 0, 0, 0], level),
        seconds: at([90, 75, 45, 40, 36, 32, 28, 26, 22, 20], level),
        moveLimit: at([0, 0, 0, 0, 0, 0, 90, 78, 112, 100], level)
      };
    }
    if (id === 'memory') {
      return {
        pairs: at([3, 4, 6, 6, 8, 8, 10, 10, 12, 12], level),
        flipMs: at([1200, 900, 480, 420, 380, 340, 300, 280, 240, 220], level),
        peek: at([0, 0, 0, 0, 1.2, 1, 0.8, 0.5, 0.4, 0.3], level),
        seconds: at([90, 70, 42, 38, 34, 32, 28, 26, 24, 22], level)
      };
    }
    if (id === 'snowflakes') {
      return {
        seconds: at([40, 38, 38, 37, 36, 36, 35, 35, 35, 35], level),
        fall: at([0.32, 0.42, 0.55, 0.62, 0.7, 0.78, 0.9, 1.0, 1.1, 1.2], level),
        coal: at([0, 0.22, 0.32, 0.36, 0.4, 0.44, 0.5, 0.55, 0.6, 0.65], level),
        spawn: at([0.015, 0.02, 0.04, 0.045, 0.05, 0.055, 0.06, 0.07, 0.08, 0.09], level),
        wind: at([0, 0, 0.1, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.36], level)
      };
    }
    if (id === 'trivia') {
      return {
        count: at([3, 3, 5, 5, 5, 6, 6, 6, 6, 6], level),
        bank: level <= 2 ? 'pictures' : level <= 4 ? 'grade' : level <= 6 ? 'mixed' : 'adults',
        labels: level >= 2,
        seconds: at([20, 16, 8, 8, 7, 7, 6, 6, 5.5, 5], level)
      };
    }
    if (id === 'guess-santa') {
      return {
        count: at([3, 4, 6, 8, 8, 10, 0, 0, 0, 0], level),
        seconds: at([40, 30, 16, 14, 12, 11, 9, 8, 7, 6], level)
      };
    }
    if (id === 'pin-branches') {
      return {
        full: at([180, 140, 55, 45, 36, 28, 22, 18, 14, 12], level),
        zero: at([900, 700, 220, 180, 140, 110, 90, 70, 60, 50], level),
        hint: level <= 1 ? 0.42 : level === 2 ? 0.28 : 0,
        hints: level <= 2,
        seconds: at([60, 50, 28, 26, 24, 22, 20, 18, 16, 14], level)
      };
    }
    if (id === 'chiller-hunt') {
      return {
        items: at([3, 3, 5, 5, 5, 5, 5, 5, 5, 5], level),
        seconds: at([120, 100, 50, 45, 40, 36, 32, 28, 24, 22], level),
        tapMove: level <= 2,
        hints: level <= 2,
        glow: level <= 2,
        hit: level <= 2 ? 0.55 : level >= 8 ? 0.26 : 0.34
      };
    }
    if (id === 'guess-red') {
      return {
        choices: at([2, 2, 4, 4, 5, 5, 6, 6, 6, 6], level),
        spread: at([52, 40, 14, 12, 9, 7, 6, 5, 4, 4], level),
        seconds: at([20, 16, 10, 9, 8, 8, 7, 7, 6, 6], level),
        hints: level <= 2
      };
    }
    if (id === 'sketch-reveal') {
      return {
        drawMs: at([3200, 4200, 12000, 14000, 16000, 18000, 20000, 24000, 28000, 32000], level),
        choices: at([3, 3, 5, 5, 5, 5, 6, 6, 6, 6], level),
        pictures: level <= 2,
        labels: level >= 2,
        mislead: level >= 3,
        rich: level >= 7,
        lockMs: 1400
      };
    }
    if (id === 'whats-missing') {
      return {
        rounds: at([2, 3, 4, 4, 4, 5, 5, 5, 5, 5], level),
        items: at([3, 3, 6, 6, 7, 7, 8, 8, 9, 10], level),
        view: at([6, 5, 3.8, 3.2, 2.4, 2, 1.7, 1.5, 1.3, 1.2], level),
        choices: at([3, 3, 4, 4, 5, 5, 5, 6, 6, 6], level),
        lookalike: level >= 7,
        double: level >= 8,
        labels: level >= 2
      };
    }
    if (id === 'star-artist') {
      return {
        points: at([5, 5, 6, 6, 6, 6, 8, 8, 8, 8], level),
        inner: at([0.45, 0.42, 0.38, 0.36, 0.34, 0.34, 0.32, 0.3, 0.28, 0.26], level),
        view: at([5, 4, 2.2, 2, 1.8, 1.6, 1.4, 1.2, 1, 0.9], level),
        guide: level <= 2 ? 'stay' : level <= 6 ? 'flash' : 'none',
        seconds: at([0, 0, 22, 20, 18, 16, 14, 12, 10, 8], level)
      };
    }
    if (id === 'spot-difference') {
      return {
        count: at([4, 4, 5, 5, 6, 7, 8, 8, 9, 9], level),
        subtle: level >= 5,
        seconds: at([32, 30, 36, 34, 34, 44, 42, 40, 38, 36], level)
      };
    }
    if (id === 'square-up') {
      return {
        guide: level <= 2 ? 'ghost' : level <= 5 ? 'light' : 'none',
        seconds: at([40, 45, 55, 65, 60, 85, 95, 120, 110, 100], level)
      };
    }
    if (id === 'picture-groups') {
      return {
        mistakes: level <= 2 ? 3 : 4,
        seconds: at([40, 45, 70, 75, 80, 90, 95, 100, 90, 80], level)
      };
    }
    if (id === 'whodunit') {
      return {
        seconds: at([35, 40, 50, 55, 60, 70, 75, 80, 75, 70], level)
      };
    }
    if (id === 'avatar-dash') {
      return {
        speed: at([115, 135, 160, 180, 200, 250, 270, 290, 310, 330], level),
        gap: at([360, 320, 280, 250, 230, 250, 240, 230, 220, 220], level),
        lives: at([3, 3, 3, 3, 3, 3, 3, 2, 2, 2], level),
        seconds: at([40, 39, 38, 37, 36, 36, 35, 35, 35, 35], level),
        canes: at([5, 5, 6, 6, 7, 8, 8, 9, 9, 10], level),
        doubleJump: level >= 4,
        flyers: level >= 6,
        duck: level >= 7
      };
    }
    if (id === 'roof-hoist') {
      return {
        seconds: at([50, 50, 50, 50, 50, 50, 50, 50, 50, 50], level),
        goal: at([6, 7, 8, 9, 10, 11, 12, 13, 14, 15], level),
        sizes: at([2, 3, 3, 4, 4, 5, 5, 6, 6, 6], level),
        belt: at([55, 65, 75, 90, 105, 120, 135, 150, 165, 180], level),
        sway: at([0.35, 0.45, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3], level),
        slip: at([0.05, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4], level)
      };
    }
    if (id === 'filter-swap') {
      return {
        seconds: at([50, 55, 70, 75, 80, 90, 100, 110, 100, 90], level),
        peek: at([8, 7, 7, 6, 6, 5, 5, 4, 4, 3.5], level)
      };
    }
    if (id === 'candy-jar') return { event: true };
    if (id === 'guess-office') {
      return {
        choices: at([2, 2, 4, 4, 4, 4, 4, 4, 4, 4], level),
        timeScale: Math.round(lerp(1.7, 0.75, t) * 100) / 100,
        hints: level <= 4,
        seconds: Math.round(lerp(18, 8, t))
      };
    }
    return { seconds: Math.round(lerp(20, 8, t)), hints: level <= 4 };
  }

  function legacy(age, level, p) {
    var base = Tudi.difficulty.forAge(age);
    base.level = clampLevel(level);
    base.hints = !!p.hints;
    base.timeScale = p.timeScale || 1;
    base.choiceCount = p.choices || p.count || base.choiceCount;
    base.itemCount = p.items || base.itemCount;
    base.santaCount = p.count != null && p.full == null ? p.count : base.santaCount;
    base.santaSeconds = p.seconds || base.santaSeconds;
    base.pinFull = p.full != null ? p.full : base.pinFull;
    base.pinZero = p.zero != null ? p.zero : base.pinZero;
    base.pinHint = p.hint != null ? p.hint : base.pinHint;
    base.colorSpread = p.spread != null ? p.spread : base.colorSpread;
    return base;
  }

  function clampAge(n) {
    n = Math.round(Number(n));
    if (n < 3) return 3;
    if (n > 99) return 99;
    return n;
  }

  function bandForAge(age) {
    age = clampAge(age);
    for (var i = 0; i < AGE_BANDS.length; i++) {
      if (age <= AGE_BANDS[i].max) return AGE_BANDS[i];
    }
    return AGE_BANDS[AGE_BANDS.length - 1];
  }

  function bandById(id) {
    for (var i = 0; i < AGE_BANDS.length; i++) {
      if (AGE_BANDS[i].id === id) return AGE_BANDS[i];
    }
    return null;
  }

  function playerAge(player) {
    var age = player && Number(player.age);
    if (age >= 3 && age <= 99) return Math.round(age);
    return 0;
  }

  function startLevel(playerOrAge) {
    if (typeof playerOrAge === 'number' || (typeof playerOrAge === 'string' && /^[0-9]+$/.test(playerOrAge))) {
      return bandForAge(playerOrAge).start;
    }
    if (playerOrAge && playerAge(playerOrAge)) return bandForAge(playerAge(playerOrAge)).start;
    var group = typeof playerOrAge === 'string' ? playerOrAge : (playerOrAge && playerOrAge.ageGroup);
    if (bandById(group)) return bandById(group).start;
    return LEGACY_START[group] || 5;
  }

  function supportRank(id) {
    if (id === 'only') return 0;
    if (id === 'words') return 1;
    if (id === 'easy') return 2;
    return 3;
  }

  function supportFor(player, level) {
    var fromLevel = level <= 1 ? 'only' : level === 2 ? 'words' : level <= 4 ? 'easy' : 'full';
    var age = playerAge(player);
    var fromAge = age ? bandForAge(age).support : 'full';
    return supportRank(fromAge) <= supportRank(fromLevel) ? fromAge : fromLevel;
  }

  function tune(player, gameId, level, raw) {
    var params = {};
    Object.keys(raw || {}).forEach(function (key) { params[key] = raw[key]; });
    var support = supportFor(player, level);
    var age = playerAge(player);
    params.support = support;
    params.labels = support !== 'only';
    if (support === 'only' || support === 'words') params.pictures = true;
    if (gameId === 'trivia' && (support === 'only' || support === 'words')) params.bank = 'pictures';
    if (gameId === 'trivia' && support === 'easy' && (params.bank === 'adults' || params.bank === 'mixed')) params.bank = 'grade';
    if (gameId === 'sketch-reveal' && (support === 'only' || support === 'words')) {
      params.pictures = true;
      params.rich = false;
      params.mislead = false;
    }
    if (gameId === 'whats-missing' && (level <= 2 || (age && age <= 6))) {
      params.items = Math.min(params.items || 3, (age && age <= 4) || level <= 2 ? 3 : 4);
      params.lookalike = false;
      params.double = false;
    }
    if (gameId === 'thermostat' && (level <= 2 || (age && age <= 6))) params.guide = true;
    if (age && age <= 4) {
      if (params.seconds) params.seconds = Math.round(params.seconds * 1.35);
      if (params.items) params.items = Math.min(params.items, 3);
      if (params.choices) params.choices = Math.min(params.choices, 3);
      if (params.pairs) params.pairs = Math.min(params.pairs, 4);
      if (params.count > 0) params.count = Math.min(params.count, 4);
    } else if (age && age <= 6) {
      if (params.items) params.items = Math.min(params.items, 4);
      if (params.choices) params.choices = Math.min(params.choices, 4);
      if (params.pairs) params.pairs = Math.min(params.pairs, 6);
      if (params.count > 0) params.count = Math.min(params.count, 6);
    }
    return params;
  }

  function playLevel(player, gameId) {
    var start = startLevel(player);
    var stored = player && player.levels && player.levels[gameId];
    if (stored == null) stored = start;
    stored = clampLevel(stored);
    // Difficulty follows age and only goes up: never below the age's starting level.
    return Math.max(start, stored);
  }

  function adaptDelta(history) {
    if (!history || history.length < 3) return 0;
    var avg = (history[0] + history[1] + history[2]) / 3;
    if (avg >= 800) return 1;
    if (avg < 500) return -1;
    return 0;
  }

  Tudi.score = {
    pack: function (accuracy, speed) {
      accuracy = Math.max(0, Math.min(700, Math.round(Number(accuracy) || 0)));
      speed = Math.max(0, Math.min(300, Math.round(Number(speed) || 0)));
      return { accuracy: accuracy, speed: speed, score: accuracy + speed };
    },
    fromRatio: function (ratio, timeLeft) {
      ratio = Math.max(0, Math.min(1, Number(ratio) || 0));
      timeLeft = Math.max(0, Math.min(1, Number(timeLeft) || 0));
      return this.pack(700 * ratio, 300 * ratio * timeLeft);
    },
    stars: function (score) {
      score = Number(score) || 0;
      if (score >= 800) return 3;
      if (score >= 500) return 2;
      return 1;
    },
    starText: function (n) {
      n = Math.max(0, Math.min(3, n || 0));
      return '★★★'.slice(0, n) + '☆☆☆'.slice(n);
    },
    normalize: function (raw) {
      var packed;
      if (raw && typeof raw === 'object') packed = this.pack(raw.accuracy, raw.speed);
      else {
        var score = Math.max(0, Math.min(1000, Math.round(Number(raw) || 0)));
        var accuracy = Math.min(700, Math.round(score * 0.7));
        packed = this.pack(accuracy, score - accuracy);
      }
      if (raw && Number(raw.timeMs) > 0) packed.timeMs = Math.round(Number(raw.timeMs));
      return packed;
    }
  };

  Tudi.ages = {
    clamp: clampAge,
    band: bandForAge,
    bandById: bandById,
    needsAge: function (player) { return !playerAge(player); },
    suggest: function (player) {
      if (playerAge(player)) return playerAge(player);
      var group = player && player.ageGroup;
      if (LEGACY_AGE[group]) return LEGACY_AGE[group];
      if (group === '18+') return 30;
      return 8;
    },
    label: function (player) {
      var age = playerAge(player);
      if (!age) return 'Add age';
      return 'Age ' + age;
    }
  };

  // Skill games count in full. Games with a lot of luck or that can be memorised
  // count half, and score only on the first try (later tries are practice).
  var ONE_TRY = {
    'guess-santa': true, whodunit: true, trivia: true, 'pin-branches': true,
    'whats-missing': true, 'candy-jar': true
  };
  var WEIGHTS = {
    'guess-santa': 0.5, whodunit: 0.5, trivia: 0.5, 'pin-branches': 0.5,
    'sketch-reveal': 1, 'whats-missing': 0.5, 'candy-jar': 0
  };

  Tudi.levels = {
    badges: BADGES,
    weight: function (id) { return WEIGHTS[id] != null ? WEIGHTS[id] : 1; },
    oneTry: function (id) { return !!ONE_TRY[id]; },
    // How many plays count for score. After that, play is just for fun.
    scoredTries: function (id) { return ONE_TRY[id] ? 1 : (id === 'picture-groups' ? 2 : 3); },
    startForAge: function (age) { return startLevel(age); },
    tune: tune,
    tag: function (id) { return TAGS[id] || 'brain'; },
    params: params,
    legacy: legacy,
    playLevel: playLevel,
    adaptDelta: adaptDelta,
    howTo: function (id) {
      return HOW[id] || how('Tap start, then play.', 'tap');
    },
    howtoSvg: function (kind, id) {
      function finger(x1, y1, x2, y2) {
        return '<g><animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" keyTimes="0;0.35;0.72;1" values="' +
          x1 + ' ' + y1 + ';' + x2 + ' ' + y2 + ';' + x2 + ' ' + y2 + ';' + x1 + ' ' + y1 + '"/>' +
          '<circle r="8" fill="#fff" stroke="#3a2a22" stroke-width="2"/><circle r="3" fill="#A21C37"/></g>';
      }
      var scenes = {
        'guess-red': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<rect class="demo-swatch" x="18" y="28" width="52" height="64" rx="10" fill="#3768A0"/>' +
          '<rect class="demo-swatch demo-pick" x="90" y="28" width="52" height="64" rx="10" fill="#A21C37"/>' + finger(44, 100, 116, 70),
        'guess-santa': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<rect x="16" y="22" width="28" height="36" rx="6" fill="#f3d2b0"/><rect x="48" y="22" width="28" height="36" rx="6" fill="#f3d2b0"/>' +
          '<rect class="demo-pick" x="84" y="22" width="28" height="36" rx="6" fill="#A21C37"/><rect x="116" y="22" width="28" height="36" rx="6" fill="#f3d2b0"/>' +
          '<circle cx="30" cy="34" r="4" fill="#3a2a22"/><circle cx="62" cy="34" r="4" fill="#3a2a22"/>' +
          '<circle cx="98" cy="34" r="4" fill="#fff"/><circle cx="130" cy="34" r="4" fill="#3a2a22"/>' + finger(30, 80, 98, 48),
        thermostat: '<rect width="160" height="120" rx="16" fill="#162033"/>' +
          '<text x="80" y="18" text-anchor="middle" fill="#f4f7fb" font-size="11">Stop on 72°F</text>' +
          '<circle cx="80" cy="68" r="36" fill="none" stroke="#3a4a66" stroke-width="6"/>' +
          '<path d="M80 36 A32 32 0 0 1 108 80" fill="none" stroke="#3ddc84" stroke-width="8" stroke-linecap="round"/>' +
          '<g><animateTransform attributeName="transform" type="rotate" dur="4s" repeatCount="indefinite" from="0 80 68" to="360 80 68"/>' +
          '<line x1="80" y1="68" x2="80" y2="40" stroke="#A21C37" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="80" cy="68" r="4" fill="#fff"/></g>',
        memory: '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<g class="demo-card"><rect x="28" y="22" width="40" height="52" rx="8" fill="#fff" stroke="#A21C37" stroke-width="3"/>' +
          '<path d="M48 34 L58 52 H38 Z" fill="#1f9d55"/></g>' +
          '<g class="demo-card demo-card-b"><rect x="92" y="22" width="40" height="52" rx="8" fill="#fff" stroke="#A21C37" stroke-width="3"/>' +
          '<path d="M112 34 L122 52 H102 Z" fill="#1f9d55"/></g>' + finger(48, 90, 112, 60),
        trivia: '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<rect x="24" y="18" width="112" height="22" rx="8" fill="#ffe4e6"/>' +
          '<rect x="24" y="48" width="50" height="22" rx="8" fill="#fff" stroke="#c9a3a8"/>' +
          '<rect class="demo-pick" x="86" y="48" width="50" height="22" rx="8" fill="#A21C37"/>' +
          '<rect x="24" y="78" width="50" height="22" rx="8" fill="#fff" stroke="#c9a3a8"/>' +
          '<rect x="86" y="78" width="50" height="22" rx="8" fill="#fff" stroke="#c9a3a8"/>' + finger(50, 100, 111, 59),
        'duct-maze': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<rect x="36" y="16" width="36" height="36" rx="4" fill="#102033"/>' +
          '<g><animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite" values="0 106 34;90 106 34;90 106 34;0 106 34" keyTimes="0;0.4;0.75;1"/>' +
          '<rect x="88" y="16" width="36" height="36" rx="4" fill="#102033"/>' +
          '<path d="M106 20 V48 M90 34 H124" stroke="#6fd4ff" stroke-width="6"/></g>' +
          '<rect x="36" y="64" width="36" height="36" rx="4" fill="#102033"/>' +
          '<rect x="88" y="64" width="36" height="36" rx="4" fill="#A21C37"/>' +
          '<path d="M54 20 V48 M40 34 H68" stroke="#6fd4ff" stroke-width="6"/>',
        'wire-up': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<circle cx="28" cy="36" r="10" fill="#A21C37"/><circle cx="28" cy="84" r="10" fill="#2f6f86"/>' +
          '<circle cx="132" cy="36" r="10" fill="none" stroke="#2f6f86" stroke-width="4"/>' +
          '<circle cx="132" cy="84" r="10" fill="none" stroke="#A21C37" stroke-width="4"/>' +
          '<path d="M38 84 C70 84 90 36 122 36" fill="none" stroke="#2f6f86" stroke-width="5" stroke-linecap="round" stroke-dasharray="140" stroke-dashoffset="140">' +
          '<animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="140;0;0;140" keyTimes="0;0.45;0.75;1"/></path>' +
          '<path d="M38 36 C70 36 90 84 122 84" fill="none" stroke="#A21C37" stroke-width="5" stroke-linecap="round" stroke-dasharray="140" stroke-dashoffset="140">' +
          '<animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="140;140;0;0" keyTimes="0;0.35;0.7;1"/></path>',
        'sketch-reveal': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<path d="M40 90 L80 28 L120 90 M58 68 H102" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-dasharray="280" stroke-dashoffset="280">' +
          '<animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="280;0;0;280" keyTimes="0;0.55;0.8;1"/></path>',
        'pin-branches': '<rect width="160" height="120" rx="16" fill="#d7f2ff"/>' +
          '<path d="M20 90 C40 40 70 30 100 50 C120 60 140 40 150 70 L150 100 L20 100 Z" fill="#b7e4c7"/>' +
          '<g><animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" values="0 -50;0 0;0 0;0 -50" keyTimes="0;0.4;0.75;1"/>' +
          '<path d="M96 18 C96 18 78 42 78 52 a18 18 0 0 0 36 0 C114 42 96 18 96 18z" fill="#A21C37"/>' +
          '<circle cx="96" cy="50" r="5" fill="#fff"/></g>',
        'guess-office': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<rect x="36" y="16" width="88" height="52" rx="8" fill="#d7e6f5"/>' +
          '<rect x="70" y="40" width="20" height="28" fill="#A21C37"/>' +
          '<rect class="demo-pick" x="28" y="80" width="44" height="22" rx="8" fill="#A21C37"/>' +
          '<rect x="88" y="80" width="44" height="22" rx="8" fill="#fff" stroke="#c9a3a8"/>' + finger(110, 110, 50, 91),
        snowflakes: '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<g><animateTransform attributeName="transform" type="translate" dur="3s" repeatCount="indefinite" values="0 8;0 88" keyTimes="0;1"/>' +
          '<path d="M30 8 V24 M22 16 H38 M24 12 L36 20 M36 12 L24 20" stroke="#fff" stroke-width="2"/></g>' +
          '<g><animateTransform attributeName="transform" type="translate" dur="3.4s" repeatCount="indefinite" values="0 0;0 80" keyTimes="0;1"/>' +
          '<path d="M70 10 V26 M62 18 H78 M66 14 L74 22 M74 14 L66 22" stroke="#fff" stroke-width="2"/></g>' +
          '<g><animateTransform attributeName="transform" type="translate" dur="2.6s" repeatCount="indefinite" values="20 0; -10 70" keyTimes="0;1"/>' +
          '<path d="M110 12 l8 6 -3 8 -10 -2 -4 -7 z" fill="#2a211c"/><circle cx="112" cy="16" r="2" fill="#fff" opacity="0.5"/></g>' +
          '<rect x="48" y="96" width="40" height="12" rx="3" fill="#A21C37"/>',
        'chiller-hunt': '<rect width="160" height="120" rx="16" fill="#e8f2f8"/>' +
          '<rect x="36" y="36" width="88" height="48" rx="8" fill="#2c629c"/>' +
          '<circle cx="80" cy="28" r="10" fill="#F5C518"><animate attributeName="opacity" dur="1.2s" repeatCount="indefinite" values="1;0.35;1"/></circle>' + finger(120, 80, 80, 36),
        'whats-missing': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<circle cx="36" cy="48" r="14" fill="#A21C37"/>' +
          '<g><animate attributeName="opacity" dur="6s" repeatCount="indefinite" values="1;1;0;0;1" keyTimes="0;0.25;0.4;0.75;1"/>' +
          '<rect x="68" y="34" width="28" height="28" rx="6" fill="#F5C518"/></g>' +
          '<path d="M122 34 L136 62 H108 Z" fill="#1f9d55"/>' + finger(36, 80, 82, 48),
        'star-artist': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<path d="M80 22 L92 58 H130 L100 78 L112 114 L80 94 L48 114 L60 78 L30 58 H68 Z" fill="none" stroke="#F5C518" stroke-width="3" stroke-dasharray="360" stroke-dashoffset="360">' +
          '<animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="360;0;0;360" keyTimes="0;0.55;0.8;1"/></path>',
        'square-up': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="48" y="18" width="84" height="84" fill="none" stroke="#A21C37" stroke-width="4"/>' +
          '<path d="M18 96 L40 48 L62 96 Z" fill="#F5C518"/>' +
          '<path d="M70 28 L110 28 L90 68 Z" fill="none" stroke="#9fd4ff" stroke-width="3" stroke-dasharray="80" stroke-dashoffset="80">' +
          '<animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="80;0;0;80" keyTimes="0;0.45;0.75;1"/></path>' +
          finger(36, 110, 90, 48),
        'picture-groups': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect class="demo-pick" x="18" y="22" width="28" height="28" rx="6" fill="#F5C518"/>' +
          '<rect x="52" y="22" width="28" height="28" rx="6" fill="#3ee0a2"/>' +
          '<rect x="86" y="22" width="28" height="28" rx="6" fill="#3768A0"/>' +
          '<rect x="120" y="22" width="28" height="28" rx="6" fill="#6d4ea8"/>' +
          '<rect x="18" y="58" width="28" height="28" rx="6" fill="#F5C518"/>' +
          '<rect x="52" y="58" width="28" height="28" rx="6" fill="#3ee0a2"/>' +
          '<rect x="86" y="58" width="28" height="28" rx="6" fill="#3768A0"/>' +
          '<rect x="120" y="58" width="28" height="28" rx="6" fill="#6d4ea8"/>' +
          finger(30, 110, 32, 36),
        'whodunit': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<circle cx="36" cy="48" r="16" fill="#1c2940" stroke="#fff" stroke-width="2"/>' +
          '<circle class="demo-pick" cx="80" cy="48" r="16" fill="#A21C37"/>' +
          '<circle cx="124" cy="48" r="16" fill="#1c2940" stroke="#fff" stroke-width="2"/>' +
          '<rect x="22" y="82" width="50" height="22" rx="6" fill="#162033" stroke="#9fd4ff"/>' +
          '<rect x="88" y="82" width="50" height="22" rx="6" fill="#162033" stroke="#9fd4ff"/>' +
          finger(36, 110, 80, 48),
        'candy-jar': '<rect width="160" height="120" rx="16" fill="#fff7f4"/>' +
          '<path d="M58 28 h44 l8 16 v48 a22 22 0 0 1 -44 0 V44 Z" fill="none" stroke="#2f6f86" stroke-width="3"/>' +
          '<rect class="demo-pick" x="48" y="86" width="64" height="20" rx="8" fill="#A21C37"/>' + finger(120, 40, 80, 96),
        'truck-jam': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="22" y="28" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="44" y="28" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="66" y="28" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="88" y="28" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="22" y="50" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="44" y="50" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="66" y="50" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="88" y="50" width="22" height="22" fill="#1c2940" stroke="#3a4a66"/>' +
          '<rect x="24" y="52" width="40" height="18" rx="4" fill="#A21C37"/>' +
          '<circle cx="34" cy="61" r="3" fill="#fff"/>' +
          '<rect x="70" y="30" width="18" height="40" rx="4" fill="#2f6f86"/>' +
          '<text x="122" y="64" fill="#7dffa8" font-size="11" font-weight="700">EXIT</text>' +
          '<g><animateTransform attributeName="transform" type="translate" dur="3s" repeatCount="indefinite" values="0 0;22 0;22 0;0 0" keyTimes="0;0.45;0.75;1"/>' +
          '<rect x="24" y="52" width="40" height="18" rx="4" fill="#A21C37" opacity="0.35"/></g>',
        'spot-difference': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="18" y="14" width="124" height="40" rx="6" fill="#243656"/>' +
          '<circle cx="42" cy="34" r="8" fill="#F5C518"/>' +
          '<rect x="78" y="24" width="18" height="18" rx="3" fill="#A21C37"/>' +
          '<rect x="18" y="64" width="124" height="40" rx="6" fill="#243656"/>' +
          '<circle cx="42" cy="84" r="8" fill="#F5C518"/>' +
          '<circle cx="87" cy="84" r="14" fill="none" stroke="#1f9d55" stroke-width="3">' +
          '<animate attributeName="opacity" dur="4s" repeatCount="indefinite" values="0;0;1;1" keyTimes="0;0.45;0.6;1"/></circle>' +
          finger(120, 110, 87, 84),
        'avatar-dash': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<path d="M0 98 H160" stroke="#d5e8f5" stroke-width="10"/>' +
          '<circle cx="48" cy="62" r="8" fill="#fff"/><path d="M40 70 h16 l4 16 h-10 z" fill="#A21C37"/>' +
          '<path d="M108 70 l12 22 h-24 z" fill="#f5a524"/>' +
          '<path d="M132 48 v28" stroke="#fff" stroke-width="3"/><path d="M132 50 l18 8 -18 8 z" fill="#A21C37"/>' +
          finger(20, 30, 48, 64),
        'whack-gremlin': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          [20,62,104].map(function (x, i) { return '<rect x="' + x + '" y="' + (i === 1 ? 38 : 76) + '" width="36" height="30" rx="8" fill="#1c2940"/><rect x="' + (x + 3) + '" y="' + (i === 1 ? 62 : 100) + '" width="30" height="7" rx="3" fill="#6f7f93"/>'; }).join('') +
          '<g><animateTransform attributeName="transform" type="translate" dur="3s" repeatCount="indefinite" values="0 14;0 0;0 0;0 14" keyTimes="0;0.2;0.7;1"/><circle cx="80" cy="52" r="15" fill="#1f242d"/><circle cx="75" cy="50" r="4" fill="#fff"/><circle cx="86" cy="50" r="4" fill="#fff"/><circle cx="76" cy="51" r="2" fill="#12203a"/><circle cx="85" cy="51" r="2" fill="#12203a"/></g>' +
          '<text x="80" y="22" text-anchor="middle" fill="#F5C518" font-size="9" font-weight="700">TAP THE GREMLIN</text>' + finger(120, 104, 82, 56),
        'word-scramble': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="34" y="18" width="20" height="26" rx="4" fill="#f5c518"/><rect x="58" y="18" width="20" height="26" rx="4" fill="none" stroke="#f5c518" stroke-dasharray="3 2"/><rect x="82" y="18" width="20" height="26" rx="4" fill="none" stroke="#f5c518" stroke-dasharray="3 2"/><rect x="106" y="18" width="20" height="26" rx="4" fill="none" stroke="#f5c518" stroke-dasharray="3 2"/>' +
          '<text x="44" y="37" text-anchor="middle" font-size="16" font-weight="800" fill="#5a3a00">S</text>' +
          ['N','W','O'].map(function (c, i) { return '<rect x="' + (28 + i * 34) + '" y="66" width="28" height="32" rx="6" fill="#3a74d8"/><text x="' + (42 + i * 34) + '" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">' + c + '</text>'; }).join('') +
          '<text x="80" y="112" text-anchor="middle" fill="#9fb4cc" font-size="8">Tap letters in order to spell it</text>' + finger(140, 104, 62, 80),
        'cane-snake': '<rect width="160" height="120" rx="16" fill="#0c2238"/>' +
          '<path d="M30 80 H80 V40 H112" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M30 80 H80 V40 H112" fill="none" stroke="#d6203a" stroke-width="10" stroke-linecap="round" stroke-dasharray="6 6"/>' +
          '<circle cx="114" cy="40" r="7" fill="#d6203a"/><circle cx="116" cy="38" r="1.6" fill="#fff"/>' +
          '<path d="M128 74 v-14 a6 6 0 1 1 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M128 74 v-14 a6 6 0 1 1 12 0" fill="none" stroke="#d6203a" stroke-width="4" stroke-dasharray="3 3"/>' +
          '<text x="80" y="108" text-anchor="middle" fill="#F5C518" font-size="9" font-weight="700">SWIPE TO STEER · EAT CANES</text>' + finger(70, 62, 112, 62),
        'connect-four': '<rect width="160" height="120" rx="16" fill="#102033"/><rect x="26" y="14" width="108" height="92" rx="10" fill="#2c68c9"/>' +
          [0,1,2,3,4,5].map(function (c) { return [0,1,2,3].map(function (r) { var f = '#0d2742'; if (r === 3 && c < 4) f = c % 2 ? '#f5c518' : '#d6203a'; if (r === 2 && c === 1) f = '#d6203a'; return '<circle cx="' + (42 + c * 15) + '" cy="' + (30 + r * 20) + '" r="6" fill="' + f + '"/>'; }).join(''); }).join('') +
          '<text x="80" y="117" text-anchor="middle" fill="#F5C518" font-size="8" font-weight="700">GET 4 IN A ROW</text>' + finger(130, 96, 87, 24),
        'roof-hoist': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="0" y="26" width="160" height="6" fill="#e9f4ff"/>' +
          '<rect x="110" y="6" width="40" height="22" rx="4" fill="#c9d3dd"/>' +
          '<path d="M60 30 V62" stroke="#d8c9a0" stroke-width="2"/><path d="M54 66 q6 8 12 0" stroke="#F5C518" stroke-width="3" fill="none"/>' +
          '<rect x="14" y="84" width="40" height="28" rx="4" fill="#c4965a"/><rect x="62" y="84" width="40" height="28" rx="4" fill="#c4965a"/>' +
          '<rect x="18" y="88" width="32" height="7" fill="#4C8DFF"/><rect x="66" y="88" width="32" height="7" fill="#e0405a"/>' +
          finger(78, 52, 60, 64),
        'filter-swap': '<rect width="160" height="120" rx="16" fill="#102033"/>' +
          '<rect x="18" y="28" width="28" height="70" rx="4" fill="#c4965a"/>' +
          '<rect x="52" y="28" width="28" height="70" rx="4" fill="#c4965a"/>' +
          '<rect x="86" y="28" width="28" height="70" rx="4" fill="#c4965a"/>' +
          '<rect x="22" y="34" width="20" height="12" rx="2" fill="#4C8DFF"/>' +
          '<rect x="56" y="34" width="20" height="12" rx="2" fill="#f08a3c"/>' +
          '<rect x="90" y="48" width="20" height="12" rx="2" fill="#A21C37"/>' +
          '<rect x="120" y="78" width="28" height="20" rx="6" fill="#162033" stroke="#F5C518"/>' +
          '<text x="134" y="92" text-anchor="middle" fill="#F5C518" font-size="8">RTU</text>'
      };
      function em(ch, x, y, size) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (size || 22) + '">' + ch + '</text>'; }
      function lab(t, x, y, c, sz) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + (c || '#F5C518') + '" font-size="' + (sz || 8) + '" font-weight="700">' + t + '</text>'; }
      var dark = '<rect width="160" height="120" rx="16" fill="#102033"/>';
      var cream = '<rect width="160" height="120" rx="16" fill="#fff7f4"/>';
      var pics = {
        whodunit: dark +
          '<rect x="14" y="10" width="132" height="38" rx="8" fill="#fff7e0"/>' + em('🔍', 30, 36, 20) + em('👢', 128, 36, 20) +
          lab('Clue: muddy boots', 82, 33, '#5a3a00', 8) +
          '<rect class="demo-pick" x="60" y="58" width="40" height="44" rx="10" fill="#3a1d2a" stroke="#F5C518" stroke-width="2"/>' +
          '<rect x="14" y="58" width="40" height="44" rx="10" fill="#1c2940"/><rect x="106" y="58" width="40" height="44" rx="10" fill="#1c2940"/>' +
          em('🧝', 34, 88, 24) + em('🎅', 80, 88, 24) + em('⛄', 126, 88, 24) + finger(34, 112, 80, 84),
        'candy-jar': cream + '<path d="M54 24 h52 l8 14 v54 a24 24 0 0 1 -24 24 h-20 a24 24 0 0 1 -24 -24 V38 Z" fill="#eaf6fb" stroke="#2f6f86" stroke-width="3"/>' +
          ['#d6203a:66:90','#fff:84:92','#2e9d55:100:88','#f5c518:72:76','#d6203a:92:74','#fff:60:70','#2e9d55:78:62','#f5c518:100:64','#d6203a:70:52','#2e9d55:90:50'].map(function (c) { var a = c.split(':'); return '<circle cx="' + a[1] + '" cy="' + a[2] + '" r="7" fill="' + a[0] + '" stroke="#b7c7d0"/>'; }).join('') +
          lab('HOW MANY?', 80, 14, '#A21C37', 10) + finger(130, 40, 80, 100),
        'picture-groups': dark + [['🎄',24],['⛄',58],['🎁',92],['🔔',126]].map(function (a, i) { return '<rect x="' + (a[1] - 14) + '" y="22" width="28" height="28" rx="6" fill="#1c2940"' + (i === 0 ? ' stroke="#3ee0a2" stroke-width="2"' : '') + '/>' + em(a[0], a[1], 43, 18); }).join('') +
          [['🎁',24],['🎄',58],['🔔',92],['⛄',126]].map(function (a) { return '<rect x="' + (a[1] - 14) + '" y="58" width="28" height="28" rx="6" fill="#1c2940"/>' + em(a[0], a[1], 79, 18); }).join('') +
          lab('TAP THE ONES THAT MATCH', 80, 106, '#9fd4ff', 8) + finger(24, 110, 58, 74),
        memory: cream + [[24,0],[62,1],[100,2]].map(function (a) { var up = a[1] !== 1; return '<rect x="' + a[0] + '" y="22" width="36" height="46" rx="8" fill="' + (up ? '#fff' : '#A21C37') + '" stroke="#A21C37" stroke-width="3"/>' + (up ? em(a[1] === 0 ? '🎁' : '🎁', a[0] + 18, 52, 22) : lab('?', a[0] + 18, 52, '#fff', 20)); }).join('') +
          lab('FIND THE MATCHING PAIR', 80, 90, '#A21C37', 9) + finger(80, 108, 118, 56),
        trivia: cream + '<rect x="16" y="12" width="128" height="30" rx="8" fill="#ffe4e6"/>' + lab('What does a heater make?', 80, 31, '#5a1a28', 8.5) +
          [['Warm air',16,48],['Ice cubes',84,48],['Rainbows',16,78],['Bubbles',84,78]].map(function (a, i) { return '<rect x="' + a[1] + '" y="' + a[2] + '" width="60" height="24" rx="8" fill="' + (i === 0 ? '#A21C37' : '#fff') + '" stroke="#c9a3a8"/>' + lab(a[0], a[1] + 30, a[2] + 16, i === 0 ? '#fff' : '#5a1a28', 8.5); }).join('') + finger(130, 108, 46, 60),
        'whats-missing': cream + em('🎁', 34, 52, 26) + em('🔔', 80, 52, 26) + em('⭐', 126, 52, 26) +
          '<g><animate attributeName="opacity" dur="6s" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.4;0.5;0.8;1"/>' + lab('?', 80, 56, '#A21C37', 30) + '</g>' +
          lab('WHICH ONE LEFT?', 80, 94, '#A21C37', 9) + finger(30, 112, 80, 56),
        snowflakes: dark + em('❄️', 30, 34, 18) + em('❄️', 78, 20, 16) + em('🪨', 118, 44, 18) + em('❄️', 128, 78, 14) +
          '<g><animateTransform attributeName="transform" type="translate" dur="4s" repeatCount="indefinite" values="-24 0;30 0;-24 0" keyTimes="0;0.5;1"/>' + '<path d="M52 98 h40 l-6 14 h-28 z" fill="#A21C37"/></g>' + lab('CATCH SNOW · DODGE COAL', 80, 12, '#9fd4ff', 8),
        'chiller-hunt': '<rect width="160" height="120" rx="16" fill="#cfe4f1"/><rect x="20" y="42" width="120" height="58" rx="8" fill="#6f8aa0"/><rect x="28" y="50" width="104" height="42" rx="6" fill="#2c629c"/>' +
          '<circle cx="58" cy="72" r="14" fill="#1b4676"/><path d="M58 60 v24 M46 72 h24" stroke="#9fd4ff" stroke-width="3"/>' +
          [[100,58],[116,80],[44,52]].map(function (a) { return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="7" fill="#F5C518"><animate attributeName="opacity" dur="1.2s" repeatCount="indefinite" values="1;0.3;1"/></circle>'; }).join('') +
          lab('TAP THE GLOWING PARTS', 80, 22, '#1b4676', 9) + finger(130, 108, 100, 60),
        'spot-difference': dark + '<rect x="14" y="10" width="132" height="44" rx="6" fill="#243656"/>' + em('🏠', 40, 40, 24) + em('🎄', 80, 40, 24) + em('⛄', 120, 40, 24) +
          '<rect x="14" y="62" width="132" height="44" rx="6" fill="#243656"/>' + em('🏠', 40, 92, 24) + em('🎄', 80, 92, 24) + em('🎅', 120, 92, 24) +
          '<circle cx="120" cy="86" r="18" fill="none" stroke="#3ee0a2" stroke-width="3"><animate attributeName="opacity" dur="4s" repeatCount="indefinite" values="0;0;1;1" keyTimes="0;0.45;0.6;1"/></circle>' + finger(30, 114, 120, 86),
        'avatar-dash': '<rect width="160" height="120" rx="16" fill="#1d3a5f"/><rect y="92" width="160" height="28" fill="#e9f4ff"/><rect y="92" width="160" height="4" fill="#bcd3e6"/>' +
          em('🏃', 40, 88, 30) + em('👺', 100, 88, 24) + em('🍬', 132, 60, 16) + lab('TAP TO JUMP', 80, 16, '#F5C518', 9) + finger(20, 40, 40, 70),
        'guess-santa': dark + [['🧝',28],['🧝',60],['🎅',92],['🧝',124]].map(function (a, i) { return '<rect x="' + (a[1] - 15) + '" y="28" width="30" height="36" rx="6" fill="#1c2940"' + (i === 2 ? ' stroke="#F5C518" stroke-width="2"' : '') + '/>' + em(a[0], a[1], 54, 20); }).join('') + lab('FIND THE REAL SANTA', 80, 18, '#F5C518', 9) + finger(30, 100, 92, 50),
        'sketch-reveal': cream + '<circle cx="80" cy="82" r="20" fill="none" stroke="#2f6f86" stroke-width="4"/><circle cx="80" cy="50" r="14" fill="none" stroke="#2f6f86" stroke-width="4" stroke-dasharray="90" stroke-dashoffset="90"><animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="90;0;0;90" keyTimes="0;0.5;0.8;1"/></circle>' + lab('WHAT IS IT?', 80, 18, '#A21C37', 10) +
          '<rect x="22" y="104" width="116" height="10" rx="5" fill="#ffe4e6"/>'
      };
      pics['guess-red'] = scenes['guess-red'] + lab('TAP THE TUDI RED', 80, 16, '#A21C37', 10);
      pics['duct-maze'] = scenes['duct-maze'] + em('❄️', 20, 24, 12) + em('🏢', 142, 90, 14) + lab('TURN THE DUCTS · MOVE THE AIR', 80, 112, '#A21C37', 7.5);
      pics['pin-branches'] = scenes['pin-branches'] + em('🗺️', 26, 26, 18) + lab('TAP THE MAP ON THE BRANCH', 80, 112, '#1b4676', 8);
      pics['guess-office'] = '<rect width="160" height="120" rx="16" fill="#fff7f4"/><rect x="30" y="14" width="100" height="58" rx="8" fill="#d7e6f5"/>' + em('🏢', 80, 56, 34) + lab('WHICH OFFICE IS THIS?', 80, 12, '#A21C37', 8) +
        '<rect class="demo-pick" x="28" y="82" width="50" height="22" rx="8" fill="#A21C37"/>' + lab('Tampa', 53, 97, '#fff', 9) + '<rect x="84" y="82" width="50" height="22" rx="8" fill="#fff" stroke="#c9a3a8"/>' + lab('Pittsburgh', 109, 97, '#5a1a28', 8) + finger(120, 112, 53, 92);
      pics['star-artist'] = scenes['star-artist'] + em('⭐', 80, 66, 30) + lab('DRAW THE STAR', 80, 14, '#F5C518', 9);
      pics['square-up'] = scenes['square-up'] + lab('DRAG TILES TO REBUILD', 80, 114, '#9fd4ff', 7.5);
      var body = pics[id] || scenes[id] || scenes[kind] || scenes['guess-red'];
      return '<svg class="howto-svg demo-' + (id || kind || 'tap') + '" viewBox="0 0 160 120" aria-hidden="true">' + body + '</svg>';
    }
  };
})(window.Tudi = window.Tudi || {});
