(function (Tudi) {
  'use strict';

  /**
   * Player storage.
   *
   * Today this is localStorage on the device. Later, replace this file with a
   * client for a shared leaderboard and keep the same functions:
   *   listPlayers(), getPlayer(id), createPlayer({ name, age, avatar }),
   *   updateAvatar(id, avatar), removePlayer(id),
   *   recordScore(playerId, gameId, score), leaderboard(gameId),
   *   recordRun(playerId, score, rounds), ghosts(length, exceptId),
   *   awardBadge(playerId, badgeId)
   *
   * Ghost opponents use this shape so a future backend can feed live rivals:
   *   { id, name, avatar, rounds: number[], total }
   * rounds[i] is the cumulative run score after game i, including combo.
   * Callers already treat the return values as plain data, so an async
   * backend can be wrapped here without changing the games.
   */
  var KEY = 'tudi.players.v1';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { players: [] };
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.players)) throw new Error('bad save');
      return data;
    } catch (err) {
      try {
        var broken = localStorage.getItem(KEY);
        if (broken) localStorage.setItem(KEY + '.bak', broken);
      } catch (ignore) { /* ignore */ }
      return { players: [] };
    }
  }

  Tudi.storage = Tudi.storage || {};
  Tudi.storage.lastError = '';

  function write(data) {
    Tudi.storage.lastError = '';
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) {
      Tudi.storage.lastError = 'This device’s storage is full. Your photo stays unsaved. The illustrated look is still here.';
      throw err;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function cleanName(name) {
    return String(name || '').replace(/[\u0000-\u001F]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
  }

  function nameKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function totalOf(player) {
    var sum = 0;
    var scores = player.scores || {};
    Object.keys(scores).forEach(function (id) {
      var w = Tudi.levels && Tudi.levels.weight ? Tudi.levels.weight(id) : 1;
      sum += (scores[id].best || 0) * w;
    });
    sum += (player.duelWins || 0) * 150;
    return Math.round(sum);
  }

  function sortPlayers(list) {
    return list.slice().sort(function (a, b) {
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }

  Tudi.storage = {
    nameKey: nameKey,

    // Sign in on this device by name and secret code. Players made before codes existed have none.
    findByLogin: function (name, pin) {
      var key = nameKey(name);
      var players = read().players;
      for (var i = 0; i < players.length; i++) {
        if (nameKey(players[i].name) === key) {
          if (players[i].pin && players[i].pin !== String(pin)) return { error: 'That code does not match.' };
          return { player: clone(players[i]) };
        }
      }
      return null;
    },

    // Bring a profile from another device onto this one (newer copy wins).
    importPlayer: function (record) {
      if (!record || !record.id || !record.name) return null;
      var data = read();
      var index = -1;
      data.players.forEach(function (p, n) { if (p.id === record.id) index = n; });
      var copy = clone(record);
      copy.avatar = Tudi.avatar.normalize(copy.avatar);
      if (index >= 0) {
        if ((data.players[index].updatedAt || 0) >= (copy.updatedAt || 0)) return clone(data.players[index]);
        copy.avatar.photo = data.players[index].avatar && data.players[index].avatar.photo || '';
        data.players[index] = copy;
      } else {
        data.players.push(copy);
      }
      try { write(data); } catch (err) { return null; }
      return clone(copy);
    },

    listPlayers: function () {
      return sortPlayers(read().players).map(clone);
    },

    getPlayer: function (id) {
      var players = read().players;
      for (var i = 0; i < players.length; i++) {
        if (players[i].id === id) return clone(players[i]);
      }
      return null;
    },

    createPlayer: function (input) {
      var name = cleanName(input && input.name);
      var age = Math.round(Number(input && input.age));
      if (!name) return { error: 'Please enter a name.' };
      if (!(age >= 3 && age <= 99)) return { error: 'Please choose an age.' };
      var pin = String((input && input.pin) || '');
      if (input && input.pin != null && !/^\d{4}$/.test(pin)) return { error: 'Your secret code is 4 numbers.' };
      var taken = read().players.some(function (other) { return nameKey(other.name) === nameKey(name); });
      if (taken) return { error: 'That name is already on this device. Add your last initial, or tap "I\u2019ve played before".' };
      var now = Date.now();
      var player = {
        id: uid(),
        name: name,
        age: age,
        ageGroup: Tudi.ages.band(age).id,
        avatar: Tudi.avatar.normalize(input.avatar),
        pin: pin || '',
        createdAt: now,
        updatedAt: now,
        scores: {},
        levels: {},
        history: {},
        stars: {},
        badges: {},
        ghosts: {},
        sound: false,
        readAloud: false,
        difficultyMode: 'auto'
      };
      var data = read();
      data.players.push(player);
      try { write(data); }
      catch (err) {
        return { error: Tudi.storage.lastError || 'Could not save on this browser.' };
      }
      return { player: clone(player) };
    },

    updateAvatar: function (id, avatar) {
      return this.updateProfile(id, { avatar: avatar });
    },

    updateProfile: function (id, patch) {
      var data = read();
      var found = null;
      data.players.forEach(function (player) {
        if (player.id !== id) return;
        if (patch && patch.name != null) {
          var name = cleanName(patch.name);
          if (name) player.name = name;
        }
        if (patch && patch.avatar) player.avatar = Tudi.avatar.normalize(patch.avatar);
        if (patch && patch.difficultyMode && (patch.difficultyMode === 'auto' || patch.difficultyMode === 'easy' || patch.difficultyMode === 'normal' || patch.difficultyMode === 'hard' || patch.difficultyMode === 'expert')) {
          player.difficultyMode = patch.difficultyMode;
        }
        if (patch && patch.age != null) {
          var age = Math.round(Number(patch.age));
          if (age >= 3 && age <= 99) {
            var previous = Math.round(Number(player.age));
            var ageChanged = !(previous >= 3 && previous <= 99) || previous !== age;
            player.age = age;
            player.ageGroup = Tudi.ages.band(age).id;
            if (ageChanged) {
              player.levels = {};
              player.history = {};
              player.difficultyMode = 'auto';
            }
          }
        }
        if (patch && patch.sound != null) player.sound = !!patch.sound;
        if (patch && patch.readAloud != null) player.readAloud = !!patch.readAloud;
        player.updatedAt = Date.now();
        found = player;
      });
      if (!found) return null;
      try { write(data); }
      catch (err) { return null; }
      return clone(found);
    },

    recordRun: function (playerId, score, rounds) {
      score = Math.max(0, Math.round(Number(score) || 0));
      rounds = Array.isArray(rounds) ? rounds.map(function (n) { return Math.round(Number(n) || 0); }) : [];
      var data = read();
      var player = null;
      for (var i = 0; i < data.players.length; i++) {
        if (data.players[i].id === playerId) player = data.players[i];
      }
      if (!player) return null;
      var previous = player.bestRun || 0;
      player.runPlays = (player.runPlays || 0) + 1;
      player.lastRun = score;
      if (score > previous) player.bestRun = score;
      if (rounds.length) {
        if (!player.ghosts) player.ghosts = {};
        var key = String(rounds.length);
        var prior = player.ghosts[key];
        if (!prior || score >= (prior.total || 0)) {
          player.ghosts[key] = { rounds: rounds, total: score, at: Date.now() };
        }
      }
      player.updatedAt = Date.now();
      try { write(data); }
      catch (err) { return null; }
      return {
        player: clone(player),
        score: score,
        best: player.bestRun,
        isBest: score > previous && score > 0
      };
    },

    ghosts: function (length, exceptId) {
      var rows = [];
      read().players.forEach(function (player) {
        if (player.id === exceptId) return;
        var saved = player.ghosts && player.ghosts[String(length)];
        if (!saved || !saved.rounds || !saved.rounds.length) return;
        rows.push({
          id: player.id,
          name: player.name,
          avatar: clone(player.avatar),
          rounds: saved.rounds.slice(),
          total: saved.total || 0
        });
      });
      return rows;
    },

    // A duel win is worth 150 points on the overall board. 3 wins earns the Duel Champ badge.
    recordDuelWin: function (playerId) {
      var data = read();
      var player = null;
      for (var i = 0; i < data.players.length; i++) if (data.players[i].id === playerId) player = data.players[i];
      if (!player) return null;
      player.duelWins = (player.duelWins || 0) + 1;
      if (!player.badges) player.badges = {};
      if (player.duelWins >= 1 && !player.badges['duel-1']) player.badges['duel-1'] = Date.now();
      if (player.duelWins >= 3 && !player.badges['duel-3']) player.badges['duel-3'] = Date.now();
      player.updatedAt = Date.now();
      try { write(data); } catch (err) { return null; }
      return clone(player);
    },

    awardBadge: function (playerId, badgeId) {
      var data = read();
      var player = null;
      for (var i = 0; i < data.players.length; i++) {
        if (data.players[i].id === playerId) player = data.players[i];
      }
      if (!player) return null;
      if (!player.badges) player.badges = {};
      if (player.badges[badgeId]) return { player: clone(player), fresh: false };
      player.badges[badgeId] = Date.now();
      player.updatedAt = Date.now();
      try { write(data); }
      catch (err) { return null; }
      return { player: clone(player), fresh: true };
    },

    // Host tool: give a player a new 4-number secret code.
    resetPin: function (id, pin) {
      pin = String(pin || '');
      if (!/^\d{4}$/.test(pin)) return { error: 'Use 4 numbers.' };
      var data = read();
      var found = null;
      data.players.forEach(function (p) { if (p.id === id) { p.pin = pin; p.updatedAt = Date.now(); found = p; } });
      if (!found) return { error: 'That player is not on this device.' };
      try { write(data); } catch (err) { return { error: 'Could not save.' }; }
      return { ok: true };
    },

    removePlayer: function (id) {
      var data = read();
      data.players = data.players.filter(function (player) { return player.id !== id; });
      try { write(data); }
      catch (err) { return false; }
      return true;
    },

    recordScore: function (playerId, gameId, score, timeMs) {
      score = Math.max(0, Math.round(Number(score) || 0));
      var data = read();
      var player = null;
      for (var i = 0; i < data.players.length; i++) {
        if (data.players[i].id === playerId) player = data.players[i];
      }
      if (!player) return null;
      if (!player.scores) player.scores = {};
      var prev = player.scores[gameId] || { best: 0, last: 0, plays: 0 };
      var previousBest = prev.best || 0;
      // One-try games: the first score is the score. Later plays are practice.
      var limit = Tudi.levels.scoredTries ? Tudi.levels.scoredTries(gameId) : 1;
      var scoredSoFar = prev.scored != null ? prev.scored : Math.min(prev.plays || 0, limit);
      var practice = scoredSoFar >= limit;
      if (!practice) prev.scored = scoredSoFar + 1;
      else prev.scored = scoredSoFar;
      prev.plays += 1;
      prev.last = score;
      if (!practice && score > previousBest) prev.best = score;
      if (timeMs > 0) {
        prev.lastTime = Math.round(timeMs);
        if (!prev.bestTime || timeMs < prev.bestTime) prev.bestTime = Math.round(timeMs);
      }
      player.scores[gameId] = prev;
      if (!player.levels) player.levels = {};
      if (!player.history) player.history = {};
      if (!player.stars) player.stars = {};
      var before = player.levels[gameId];
      if (before == null) before = Tudi.levels.startForAge(player.age >= 3 ? player.age : player.ageGroup);
      before = Math.max(1, Math.min(10, before));
      var hist = (player.history[gameId] || []).slice();
      hist.push(score);
      if (hist.length > 3) hist = hist.slice(-3);
      player.history[gameId] = hist;
      var delta = Tudi.levels.adaptDelta(hist);
      var floor = Tudi.levels.startForAge(player.age >= 3 ? player.age : player.ageGroup);
      var nextLevel = Math.max(floor, Math.min(10, before + delta));
      player.levels[gameId] = nextLevel;
      var stars = Tudi.score.stars(score);
      if ((player.stars[gameId] || 0) < stars) player.stars[gameId] = stars;
      player.updatedAt = Date.now();
      try { write(data); }
      catch (err) { return null; }
      return {
        player: clone(player),
        score: score,
        best: prev.best,
        previousBest: previousBest,
        isBest: !practice && score > previousBest && score > 0,
        practice: practice,
        total: totalOf(player),
        stars: stars,
        level: before,
        nextLevel: nextLevel
      };
    },

    leaderboard: function (gameId) {
      var rows = [];
      read().players.forEach(function (player) {
        var score = 0;
        var plays = 0;
        if (gameId === 'run') {
          score = player.bestRun || 0;
          plays = player.runPlays || 0;
        } else if (!gameId) {
          score = totalOf(player);
          Object.keys(player.scores || {}).forEach(function (id) {
            plays += player.scores[id].plays || 0;
          });
          plays += player.duelWins || 0;
        } else if (player.scores && player.scores[gameId]) {
          score = player.scores[gameId].best || 0;
          plays = player.scores[gameId].plays || 0;
        }
        if (plays > 0) {
          var level = gameId && player.levels ? player.levels[gameId] : 0;
          rows.push({ player: clone(player), score: score, plays: plays, level: level || 0 });
        }
      });
      rows.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.player.name.localeCompare(b.player.name);
      });
      return rows;
    },

    total: totalOf
  };

  /**
   * Candy-jar event. Stored apart from players so a future backend can
   * collect the same record from many devices. Today every guess on this
   * browser shares one jar; other devices are not merged.
   * Shape: { id, pin, actual, revealed, guesses: [{ playerId, name, avatar, value, at }] }
   */
  var CANDY_KEY = 'tudi.candy.v1';

  function freshCandy(pin) {
    return {
      id: 'jar_' + Date.now().toString(36),
      pin: pin || '2026',
      actual: null,
      revealed: false,
      guesses: []
    };
  }

  function readCandy() {
    try {
      var raw = localStorage.getItem(CANDY_KEY);
      if (!raw) return freshCandy('2026');
      var data = JSON.parse(raw);
      if (!data || !data.id) return freshCandy('2026');
      if (!/^\d{4}$/.test(data.pin || '')) data.pin = '2026';
      if (!Array.isArray(data.guesses)) data.guesses = [];
      return data;
    } catch (err) {
      return freshCandy('2026');
    }
  }

  function writeCandy(data) {
    localStorage.setItem(CANDY_KEY, JSON.stringify(data));
  }

  function rememberCandyGuess(playerId, value) {
    var data = read();
    var found = false;
    data.players.forEach(function (player) {
      if (player.id !== playerId) return;
      player.candyGuess = value;
      player.updatedAt = Date.now();
      found = true;
    });
    if (!found) return;
    try { write(data); } catch (err) { /* the jar guess is already stored */ }
  }

  function clearCandyGuesses() {
    var data = read();
    var changed = false;
    data.players.forEach(function (player) {
      if (player.candyGuess == null) return;
      delete player.candyGuess;
      player.updatedAt = Date.now();
      changed = true;
    });
    if (!changed) return;
    try { write(data); } catch (err) { /* jar reset still stands */ }
  }

  Tudi.storage.candyPoints = function (guess, actual) {
    guess = Math.round(Number(guess));
    actual = Math.round(Number(actual));
    if (!isFinite(guess) || !isFinite(actual)) return 0;
    if (actual === 0) return guess === 0 ? 1000 : 0;
    var err = Math.abs(guess - actual);
    return Math.max(0, Math.round(1000 * (1 - (err / actual) * 2)));
  };

  Tudi.storage.candy = {
    get: function () { return clone(readCandy()); },
    submit: function (player, value) {
      var n = Number(value);
      if (!isFinite(n) || Math.round(n) !== n || n < 0 || n > 9999) {
        return { error: 'Enter a whole number.' };
      }
      var data = readCandy();
      if (data.revealed) return { error: 'This jar is already open.' };
      var existing = null;
      data.guesses.forEach(function (guess) {
        if (guess.playerId === player.id) existing = guess;
      });
      var updated = false;
      if (existing) {
        existing.value = n;
        existing.name = player.name;
        existing.avatar = clone(player.avatar);
        existing.at = Date.now();
        updated = true;
      } else {
        data.guesses.push({
          playerId: player.id,
          name: player.name,
          avatar: clone(player.avatar),
          value: n,
          at: Date.now()
        });
      }
      try { writeCandy(data); }
      catch (err) { return { error: 'Could not save the guess on this device.' }; }
      rememberCandyGuess(player.id, n);
      return { candy: clone(data), value: n, updated: updated };
    },
    reveal: function (actual) {
      var n = Number(actual);
      if (!isFinite(n) || Math.round(n) !== n || n < 0) return { error: 'Enter the real count as a whole number.' };
      var data = readCandy();
      data.actual = n;
      data.revealed = true;
      var ranked = data.guesses.map(function (guess) {
        return {
          playerId: guess.playerId,
          name: guess.name,
          avatar: guess.avatar,
          value: guess.value,
          score: Tudi.storage.candyPoints(guess.value, n),
          off: Math.abs(guess.value - n)
        };
      }).sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.off - b.off;
      });
      try { writeCandy(data); }
      catch (err) { return { error: 'Could not save the reveal.' }; }
      return { candy: clone(data), ranked: ranked };
    },
    reset: function () {
      var pin = readCandy().pin;
      var next = freshCandy(pin);
      try { writeCandy(next); }
      catch (err) { return null; }
      clearCandyGuesses();
      return clone(next);
    },
    // Shared-play helpers (used by js/net.js).
    mergeGuesses: function (map) {
      var data = readCandy();
      Object.keys(map || {}).forEach(function (id) {
        var g = map[id];
        if (!g || !isFinite(Number(g.value))) return;
        var found = null;
        data.guesses.forEach(function (x) { if (x.playerId === g.playerId) found = x; });
        if (!found) data.guesses.push(g);
        else if ((g.at || 0) > (found.at || 0)) { found.value = g.value; found.at = g.at; }
      });
      try { writeCandy(data); } catch (err) { /* ignore */ }
    },
    adopt: function (remote) {
      var data = readCandy();
      var changed = false;
      if (remote.pin && /^\d{4}$/.test(String(remote.pin)) && data.pin !== String(remote.pin)) {
        data.pin = String(remote.pin);
        changed = true;
      }
      if (remote.jar && remote.jar !== data.id) {
        var fresh = freshCandy(data.pin);
        fresh.id = remote.jar;
        data = fresh;
        clearCandyGuesses();
        changed = true;
      }
      if (remote.revealed && !data.revealed && remote.actual != null) {
        data.actual = Number(remote.actual);
        data.revealed = true;
        data.guesses = Object.keys(remote.guesses || {}).map(function (id) { return remote.guesses[id]; });
        changed = true;
      }
      if (changed) { try { writeCandy(data); } catch (err) { return false; } }
      return changed;
    },
    setPin: function (pin) {
      pin = String(pin || '');
      if (!/^\d{4}$/.test(pin)) return { error: 'Use 4 digits.' };
      var data = readCandy();
      data.pin = pin;
      try { writeCandy(data); }
      catch (err) { return { error: 'Could not save the PIN.' }; }
      return { candy: clone(data) };
    }
  };
})(window.Tudi = window.Tudi || {});
