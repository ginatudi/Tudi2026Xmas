(function (Tudi) {
  'use strict';

  /** Host tools for the night: winners announcement, event summary, clear waiting duels. */
  var ui = Tudi.ui;

  function face(avatar, cls) {
    var d = document.createElement('div');
    d.className = cls || 'pt-face';
    try { d.innerHTML = Tudi.avatar.render(avatar); } catch (e) { /* ignore */ }
    return d;
  }

  function board() {
    var rows = Tudi.storage.leaderboard();
    return rows.map(function (r) { return { name: r.player.name, avatar: r.player.avatar, score: r.score, plays: r.plays }; });
  }

  function duelRows() {
    return Tudi.net.get('/duelwins').then(function (w) {
      return Object.keys(w || {}).map(function (id) { return w[id]; }).filter(Boolean).sort(function (a, b) { return (b.wins || 0) - (a.wins || 0); });
    });
  }

  function jarRows() {
    return Tudi.net.get('/candy').then(function (c) {
      if (!c || !c.revealed || !c.guesses) return [];
      return Object.keys(c.guesses).map(function (k) { return c.guesses[k]; }).map(function (g) {
        return { name: g.name, avatar: g.avatar, value: g.value, off: Math.abs(g.value - c.actual), actual: c.actual };
      }).sort(function (a, b) { return a.off - b.off; });
    });
  }

  function confetti(host) {
    var colors = ['#ff4f6d', '#f5c518', '#3ee0a2', '#7fc4ff', '#c58bff'];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.className = 'pt-conf';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 2.5 + 's';
      p.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
      host.appendChild(p);
    }
  }

  function announce() {
    var top = board().slice(0, 3);
    Promise.all([duelRows(), jarRows()]).then(function (res) {
      var duels = res[0], jar = res[1];
      var root = ui.el('div', { class: 'pt-announce' });
      var steps = [];
      function podium(title, list, fmt) {
        var wrap = ui.el('div', { class: 'pt-step' }, [ui.el('h2', { class: 'pt-title', text: title })]);
        var row = ui.el('div', { class: 'pt-podium' });
        var order = [1, 0, 2];
        order.forEach(function (idx) {
          var p = list[idx];
          if (!p) return;
          var col = ui.el('div', { class: 'pt-col pt-p' + (idx + 1) }, [
            face(p.avatar),
            ui.el('b', { class: 'pt-name', text: p.name }),
            ui.el('span', { class: 'pt-score', text: fmt(p) }),
            ui.el('div', { class: 'pt-block', text: ['1st', '2nd', '3rd'][idx] })
          ]);
          row.appendChild(col);
        });
        if (!list.length) row.appendChild(ui.el('p', { class: 'fine', text: 'No results yet.' }));
        wrap.appendChild(row);
        return wrap;
      }
      steps.push(podium('Overall champions', top, function (p) { return ui.formatScore(p.score) + ' pts'; }));
      if (duels.length) steps.push(podium('Duel champions', duels.slice(0, 3).map(function (d) { return { name: d.name, avatar: null, wins: d.wins }; }), function (p) { return p.wins + (p.wins === 1 ? ' win' : ' wins'); }));
      if (jar.length) steps.push(podium('Candy jar: closest to ' + jar[0].actual, jar.slice(0, 3), function (p) { return 'guessed ' + p.value; }));
      var idx = 0;
      var stage = ui.el('div', { class: 'pt-stage' });
      var next = ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: steps.length > 1 ? 'Next ▶' : 'Close' });
      var close = ui.el('button', { type: 'button', class: 'btn btn-ghost pt-close', text: 'Close', onClick: function () { root.remove(); } });
      function show() {
        stage.innerHTML = '';
        stage.appendChild(steps[idx]);
        confetti(stage);
        next.textContent = idx < steps.length - 1 ? 'Next ▶' : 'Close';
        if (Tudi.audio) Tudi.audio.play('win');
      }
      next.addEventListener('click', function () { if (idx < steps.length - 1) { idx += 1; show(); } else root.remove(); });
      root.appendChild(close); root.appendChild(stage); root.appendChild(next);
      document.body.appendChild(root);
      show();
    });
  }

  function summary() {
    return Tudi.net.get('/players').then(function (players) {
      players = players || {};
      var ids = Object.keys(players), plays = 0, wins = 0;
      ids.forEach(function (id) {
        var p = players[id] || {};
        wins += p.duelWins || 0;
        Object.keys(p.scores || {}).forEach(function (g) { plays += p.scores[g].plays || 0; });
      });
      return { players: ids.length, plays: plays, duels: wins };
    });
  }

  Tudi.party = {
    announce: announce,
    summary: summary,
    clearDuels: function () { return Tudi.net.remove('/duels'); },
    tvUrl: function () { return new URL('tv.html', location.href).href; }
  };
})(window.Tudi = window.Tudi || {});
