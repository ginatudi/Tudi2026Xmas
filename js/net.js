(function (Tudi) {
  'use strict';

  /**
   * Optional shared play through a Firebase Realtime Database (plain REST, no SDK).
   * With no DATABASE_URL in js/config.js, every call is a quiet no-op.
   * Photos never leave the device: only the illustrated avatar is shared.
   */
  var cfg = window.TudiConfig || {};
  var base = String(cfg.DATABASE_URL || '').replace(/\/+$/, '');
  var root = base ? base + '/' + encodeURIComponent(cfg.EVENT || 'party') : '';
  var remotePlayers = {};
  var online = false;
  var pollTimer = 0;
  var listeners = [];

  function url(path) { return root + path + '.json'; }

  function req(method, path, body) {
    if (!root) return Promise.resolve(null);
    var opts = { method: method, cache: 'no-store' };
    if (body !== undefined) {
      opts.body = JSON.stringify(body);
      opts.headers = { 'Content-Type': 'application/json' };
    }
    return fetch(url(path), opts).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      online = true;
      return res.json();
    }).catch(function () {
      online = false;
      return null;
    });
  }

  function cleanAvatar(avatar) {
    if (!avatar) return avatar;
    var copy = JSON.parse(JSON.stringify(avatar));
    delete copy.photo;
    return copy;
  }

  function summary(player) {
    var scores = {};
    Object.keys(player.scores || {}).forEach(function (id) {
      scores[id] = { best: player.scores[id].best || 0, plays: player.scores[id].plays || 0 };
    });
    return {
      id: player.id,
      name: player.name,
      age: player.age,
      ageGroup: player.ageGroup,
      avatar: cleanAvatar(player.avatar),
      scores: scores,
      duelWins: player.duelWins || 0,
      bestRun: player.bestRun || 0,
      runPlays: player.runPlays || 0,
      updatedAt: player.updatedAt || Date.now()
    };
  }

  function pushPlayer(id) {
    if (!root) return;
    var player = Tudi.storage.getPlayer(id);
    if (player) req('PUT', '/players/' + encodeURIComponent(id), summary(player));
  }

  // Full profile (scores, levels, look) so a player can sign in from any device with name + code.
  function pushProfile(id) {
    if (!root) return;
    var player = Tudi.storage.getPlayer(id);
    if (!player || !player.pin) return;
    var record = JSON.parse(JSON.stringify(player));
    if (record.avatar) delete record.avatar.photo;
    req('PUT', '/profiles/' + Tudi.storage.nameKey(player.name), { pin: player.pin, record: record });
  }

  function notify() { listeners.forEach(function (fn) { try { fn(); } catch (err) { /* ignore */ } }); }

  function awardLocal(candy) {
    var ranked = candy.guesses.map(function (guess) {
      return { id: guess.playerId, score: Tudi.storage.candyPoints(guess.value, candy.actual), off: Math.abs(guess.value - candy.actual) };
    }).sort(function (a, b) { return b.score - a.score || a.off - b.off; });
    var badges = ['jar-champion', 'jar-runner', 'jar-third'];
    ranked.forEach(function (row, index) {
      if (!Tudi.storage.getPlayer(row.id)) return;
      Tudi.storage.recordScore(row.id, 'candy-jar', row.score);
      if (index < 3) Tudi.storage.awardBadge(row.id, badges[index]);
    });
  }

  function poll() {
    if (!root) return;
    req('GET', '/players').then(function (players) {
      if (players && typeof players === 'object') remotePlayers = players;
    }).then(function () {
      return req('GET', '/candy');
    }).then(function (candy) {
      if (!candy || typeof candy !== 'object') return;
      var before = Tudi.storage.candy.get();
      var changed = Tudi.storage.candy.adopt(candy);
      if (changed) {
        var after = Tudi.storage.candy.get();
        if (after.revealed && !before.revealed) awardLocal(after);
      }
    }).then(notify);
  }

  var net = Tudi.net = {
    enabled: !!root,
    isOnline: function () { return online; },
    onUpdate: function (fn) { listeners.push(fn); },
    remotePlayers: function () { return remotePlayers; },
    get: function (path) { return req('GET', path); },
    put: function (path, value) { return req('PUT', path, value); },
    patch: function (path, value) { return req('PATCH', path, value); },
    remove: function (path) { return req('DELETE', path); },
    pushPlayer: pushPlayer,
    nameTaken: function (name) {
      if (!root) return Promise.resolve(false);
      return req('GET', '/profiles/' + Tudi.storage.nameKey(name)).then(function (p) { return !!(p && p.record); });
    },
    // Resolves to { player } or { error }.
    login: function (name, pin) {
      var local = Tudi.storage.findByLogin(name, pin);
      if (local && local.error) return Promise.resolve(local);
      var key = Tudi.storage.nameKey(name);
      if (!key) return Promise.resolve({ error: 'Type your name.' });
      if (!root) return Promise.resolve(local || { error: 'We could not find that name on this device.' });
      return req('GET', '/profiles/' + key).then(function (profile) {
        if (!profile || !profile.record) {
          return local || { error: online ? 'We could not find that name. Check the spelling, or make a new player.' : 'No connection to the party server. Try again, or pick your name from this device.' };
        }
        if (String(profile.pin) !== String(pin)) return { error: 'That code does not match.' };
        var player = Tudi.storage.importPlayer(profile.record);
        if (!player) return { error: 'Could not save your profile on this device.' };
        return { player: player };
      });
    },
    // Host: every profile on the party server, so players on other phones can be managed too.
    listProfiles: function () {
      if (!root) return Promise.resolve([]);
      return req('GET', '/profiles').then(function (all) {
        var out = [];
        Object.keys(all || {}).forEach(function (key) {
          var rec = all[key] && all[key].record;
          if (rec) out.push({ id: rec.id, name: rec.name, age: rec.age, key: key });
        });
        return out;
      });
    },
    hostRemove: function (entry) {
      if (!root) return Promise.resolve();
      return Promise.all([req('DELETE', '/profiles/' + entry.key), req('DELETE', '/players/' + encodeURIComponent(entry.id))]);
    },
    hostResetPin: function (entry, pin) {
      if (!root) return Promise.resolve();
      return req('PATCH', '/profiles/' + entry.key, { pin: String(pin) });
    },
    start: function () {
      if (!root || pollTimer) return;
      poll();
      pollTimer = setInterval(poll, 5000);
    },
    // Host: pull every device's guesses into this device before revealing.
    mergeGuesses: function () {
      if (!root) return Promise.resolve();
      return req('GET', '/candy/guesses').then(function (guesses) {
        if (guesses) Tudi.storage.candy.mergeGuesses(guesses);
      });
    }
  };

  if (!root) return;

  function wrap(name, after) {
    var original = Tudi.storage[name];
    Tudi.storage[name] = function () {
      var result = original.apply(this, arguments);
      try { after.apply(null, [result].concat([].slice.call(arguments))); } catch (err) { /* sync is best effort */ }
      return result;
    };
  }

  wrap('recordScore', function (result, playerId) { if (result) { pushPlayer(playerId); pushProfile(playerId); } });
  wrap('recordRun', function (result, playerId) { pushPlayer(playerId); pushProfile(playerId); });
  wrap('updateProfile', function (result, id) { pushPlayer(id); pushProfile(id); });
  wrap('createPlayer', function (result) { if (result && result.player) { pushPlayer(result.player.id); pushProfile(result.player.id); } });
  wrap('recordDuelWin', function (result, id) { pushPlayer(id); pushProfile(id); });
  wrap('awardBadge', function (result, id) { pushProfile(id); });
  wrap('resetPin', function (result, id) { if (result && result.ok) pushProfile(id); });
  var removeLocal = Tudi.storage.removePlayer;
  Tudi.storage.removePlayer = function (id) {
    var before = Tudi.storage.getPlayer(id);
    var result = removeLocal.apply(this, arguments);
    req('DELETE', '/players/' + encodeURIComponent(id));
    if (before) req('DELETE', '/profiles/' + Tudi.storage.nameKey(before.name));
    return result;
  };

  var candyApi = Tudi.storage.candy;
  var submit = candyApi.submit;
  candyApi.submit = function (player, value) {
    var result = submit.apply(candyApi, arguments);
    if (result && !result.error) {
      req('PUT', '/candy/guesses/' + encodeURIComponent(player.id), {
        playerId: player.id, name: player.name, avatar: cleanAvatar(player.avatar), value: result.value, at: Date.now()
      });
    }
    return result;
  };
  var reveal = candyApi.reveal;
  candyApi.reveal = function () {
    var result = reveal.apply(candyApi, arguments);
    if (result && !result.error) {
      var guesses = {};
      result.candy.guesses.forEach(function (g) {
        guesses[g.playerId] = { playerId: g.playerId, name: g.name, avatar: cleanAvatar(g.avatar), value: g.value, at: g.at };
      });
      req('PATCH', '/candy', { actual: result.candy.actual, revealed: true, jar: result.candy.id, guesses: guesses });
    }
    return result;
  };
  var reset = candyApi.reset;
  candyApi.reset = function () {
    var next = reset.apply(candyApi, arguments);
    if (next) req('PUT', '/candy', { jar: next.id, pin: next.pin, revealed: false });
    return next;
  };
  var setPin = candyApi.setPin;
  candyApi.setPin = function (pin) {
    var result = setPin.apply(candyApi, arguments);
    if (result && !result.error) req('PATCH', '/candy', { pin: pin });
    return result;
  };

  // Shared leaderboard: add players seen on other devices.
  var leaderboard = Tudi.storage.leaderboard;
  Tudi.storage.leaderboard = function (gameId) {
    var rows = leaderboard.apply(Tudi.storage, arguments);
    var have = {};
    rows.forEach(function (row) { have[row.player.id] = true; });
    Object.keys(remotePlayers).forEach(function (id) {
      var p = remotePlayers[id];
      if (have[id] || !p || !p.name) return;
      var score = 0;
      var plays = 0;
      if (gameId === 'run') { score = p.bestRun || 0; plays = p.runPlays || 0; }
      else if (!gameId) {
        Object.keys(p.scores || {}).forEach(function (g) {
          score += (p.scores[g].best || 0) * Tudi.levels.weight(g);
          plays += p.scores[g].plays || 0;
        });
        score = Math.round(score + (p.duelWins || 0) * 150);
        plays += p.duelWins || 0;
      } else if (p.scores && p.scores[gameId]) { score = p.scores[gameId].best || 0; plays = p.scores[gameId].plays || 0; }
      if (plays > 0) rows.push({ player: p, score: score, plays: plays, level: 0 });
    });
    rows.sort(function (a, b) { return b.score !== a.score ? b.score - a.score : String(a.player.name).localeCompare(b.player.name); });
    return rows;
  };

  // Push everyone already on this device once, then start listening.
  Tudi.storage.listPlayers().forEach(function (p) { pushPlayer(p.id); pushProfile(p.id); });
  net.start();
})(window.Tudi = window.Tudi || {});
