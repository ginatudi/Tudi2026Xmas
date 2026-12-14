(function (Tudi) {
  'use strict';

  /**
   * Roof Hoist. A filter-box conveyor runs along the ground. The ticket says
   * which filter size the rooftop unit needs. Tap to drop the hook, grab the
   * right box, and the hoist pulls it up to the roof. Wrong box = strike.
   */
  var COLORS = {
    '16×20': '#4C8DFF',
    '16×25': '#3ee0a2',
    '20×25': '#e0405a',
    '20×30': '#d4a017',
    '14×25': '#c9a0ff',
    '20×20': '#f08a3c',
    GOLD: '#ffd24a'
  };
  var ALL_SIZES = ['16×20', '16×25', '20×25', '20×30', '14×25', '20×20'];

  function roundRect(c, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function play(container, ctx, race) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var p = ctx.params || {};
      var seconds = p.seconds || 45;
      var goal = p.goal || 5;
      var sizes = ALL_SIZES.slice(0, Math.max(2, Math.min(ALL_SIZES.length, p.sizes || 3)));
      var beltSpeed = p.belt || 70;
      var sway = p.sway || 0.35;
      var slip = p.slip || 0.05;
      var slipAt = 0;

      var rivalEl = ui.el('span', { class: 'hoist-rival' });
      var hud = ui.el('div', { class: 'dash-hud' });
      var ticketEl = ui.el('span', { class: 'hoist-ticket' });
      var countEl = ui.el('span', { class: 'dash-canes' });
      var strikeEl = ui.el('span', { class: 'dash-hearts' });
      hud.appendChild(strikeEl);
      hud.appendChild(ticketEl);
      hud.appendChild(countEl);
      if (race) hud.appendChild(rivalEl);
      var canvas = ui.el('canvas', { class: 'dash-canvas', 'aria-label': 'Roof Hoist. Tap or press Space to drop the hook.' });
      var stage = ui.el('div', { class: 'dash-stage' }, [canvas]);
      var wrap = ui.el('div', { class: 'stack dash-game' }, [hud, stage]);
      container.appendChild(wrap);
      var g = canvas.getContext('2d');

      var viewW = 0, viewH = 0, boxW = 64, boxH = 48, roofY = 0, beltTop = 0;
      var boxes = [];
      var need = sizes[0];
      var delivered = 0;
      var wrong = 0;
      var streak = 0;
      var bestStreak = 0;
      var queue = [];
      var misses = 0;
      var alive = true;
      var raf = 0;
      var last = performance.now();
      var clock = 0;
      var flash = null;
      var hook = { state: 'idle', x: 0, y: 0, carry: null, vy: 0 };
      var timer = null;
      var snow = [];
      for (var s = 0; s < 26; s++) snow.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 1.6, v: 10 + Math.random() * 14 });

      function pickNeed() {
        function fresh(prev) {
          var next = prev, guard = 0;
          while (next === prev && guard++ < 12) next = sizes[Math.floor(Math.random() * sizes.length)];
          return next;
        }
        var lastSize = queue.length ? queue[queue.length - 1] : need;
        while (queue.length < 3) { lastSize = fresh(lastSize); queue.push(lastSize); }
        need = queue.shift();
        queue.push(fresh(queue[queue.length - 1]));
        ticketEl.innerHTML = '<b>Need ' + need + '</b> <small>then ' + queue.slice(0, 2).join(' · ') + '</small>';
        ticketEl.style.color = COLORS[need];
      }

      function paintHud() {
        var hearts = '';
        for (var i = 0; i < 3; i++) hearts += i < 3 - wrong ? '♥' : '♡';
        strikeEl.textContent = hearts;
        countEl.textContent = delivered + '/' + goal;
        if (race) race.progress(delivered, wrong);
      }

      function spawnBox(x) {
        var onBelt = boxes.some(function (b) { return b.size === need && b.x > -boxW && b.x < viewW; });
        var size = (!onBelt || Math.random() < 0.34) ? need : sizes[Math.floor(Math.random() * sizes.length)];
        if (Math.random() < 0.08) size = 'GOLD';
        boxes.push({ size: size, x: x, bob: Math.random() * 6 });
      }

      function fillBelt() {
        var rightmost = boxes.reduce(function (m, b) { return Math.max(m, b.x); }, -boxW);
        while (rightmost < viewW + boxW) {
          rightmost += boxW + 26 + Math.random() * 40;
          spawnBox(rightmost);
        }
      }

      function resize() {
        var rect = canvas.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewW = Math.max(1, Math.round(rect.width));
        viewH = Math.max(1, Math.round(rect.height));
        var bw = Math.round(viewW * dpr);
        var bh = Math.round(viewH * dpr);
        if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        boxW = Math.max(60, Math.min(88, Math.round(viewW * 0.2)));
        boxH = Math.round(boxW * 0.74);
        roofY = Math.round(viewH * 0.2);
        beltTop = viewH - boxH - 22;
        if (hook.state === 'idle') hook.y = roofY + 18;
      }

      function drop() {
        if (!alive || hook.state !== 'idle') return;
        hook.state = 'down';
        hook.vy = 0;
        Tudi.audio.play('tap');
      }

      function onKey(event) {
        if (event.code === 'Space') { event.preventDefault(); if (!event.repeat) drop(); }
      }
      canvas.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.preventDefault();
        drop();
      });
      window.addEventListener('keydown', onKey);
      window.addEventListener('resize', resize);

      function finish(reached) {
        if (!alive) return;
        alive = false;
        if (timer) timer.stop();
        var good = Math.max(0, delivered - wrong * 0.5);
        var accuracy = 700 * Math.min(1, good / goal);
        var left = timer ? timer.fractionLeft() : 0;
        var speed = reached && wrong < 3 ? Math.min(300, 240 * left + Math.min(60, bestStreak * 12)) : 0;
        var pack = Tudi.score.pack(accuracy, speed);
        if (race) race.finish(pack, function () { ctx.onFinish(pack); });
        else ctx.onFinish(pack);
      }

      function resolveDelivery(box) {
        if (box.size === need || box.size === 'GOLD') {
          var gold = box.size === 'GOLD';
          delivered += gold ? 2 : 1;
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
          flash = { text: gold ? 'GOLD BOX! +2' : (streak >= 3 ? 'Streak x' + streak + '!' : '+1 Up it goes!'), color: gold ? '#ffd24a' : '#3ee0a2', t: 0.9 };
          Tudi.audio.play('ok');
          paintHud();
          if (delivered >= goal) { flash = { text: 'ALL BOXES UP! Shift complete', color: '#ffd24a', t: 1.4 }; setTimeout(function () { finish(true); }, 900); return; }
          if (!gold) pickNeed();
        } else {
          wrong += 1;
          streak = 0;
          flash = { text: 'Wrong size', color: '#ff6b81', t: 0.9 };
          Tudi.audio.play('bad');
          paintHud();
          if (wrong >= 3) { flash = { text: 'Three strikes! Shift over', color: '#ff6b81', t: 1.4 }; setTimeout(function () { finish(false); }, 1000); }
        }
      }

      function update(dt) {
        clock += dt;
        var belt = beltSpeed * (1 + Math.min(0.3, streak * 0.04)) * (level >= 4 ? 1 + 0.3 * Math.sin(clock * 0.9) : 1);
        boxes.forEach(function (b) { b.x -= belt * dt; });
        boxes = boxes.filter(function (b) { return b.x > -boxW - 10; });
        fillBelt();
        if (hook.state === 'idle') {
          hook.x = viewW * 0.5 + Math.sin(clock * (1.1 + sway * 1.6 + delivered * 0.05)) * viewW * (0.28 + Math.min(0.1, sway * 0.06));
          hook.y = roofY + 18;
        } else if (hook.state === 'down') {
          hook.vy = Math.min(900, hook.vy + 2800 * dt);
          hook.y += hook.vy * dt;
          var tip = hook.y + 22;
          if (tip >= beltTop) {
            var found = null;
            boxes.forEach(function (b) {
              var tol = Math.max(-4, 8 - level * 1.5);
              if (hook.x > b.x + tol && hook.x < b.x + boxW - tol) found = b;
            });
            if (found) {
              boxes.splice(boxes.indexOf(found), 1);
              hook.carry = found;
              hook.state = 'up';
              slipAt = Math.random() < slip ? roofY + 40 + Math.random() * (beltTop - roofY - 120) : 0;
              Tudi.audio.play('tap');
            } else {
              misses += 1;
              hook.state = 'up';
            }
          }
        } else if (hook.state === 'up') {
          hook.y -= (hook.carry ? 520 : 760) * dt;
          if (hook.carry && slipAt && hook.y < slipAt) {
            var lost = hook.carry; hook.carry = null; slipAt = 0;
            lost.x = hook.x - boxW / 2; lost.fall = hook.y + 18; boxes.push(lost);
            flash = { text: 'It slipped!', color: '#ffb36b', t: 0.9 };
            Tudi.audio.play('bad'); streak = 0; paintHud();
          }
          if (hook.y <= roofY + 18) {
            hook.y = roofY + 18;
            var box = hook.carry;
            hook.carry = null;
            hook.state = 'idle';
            if (box) resolveDelivery(box);
          }
        }
        if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
        if (race) { var rv = race.rival(); rivalEl.textContent = rv ? rv.name + ': ' + rv.delivered + '/' + goal : ''; }
        snow.forEach(function (f) { f.y += (f.v * dt) / Math.max(1, viewH); if (f.y > 1) { f.y = 0; f.x = Math.random(); } });
      }

      function drawBox(x, y, size, glow) {
        g.save();
        if (glow) { g.shadowColor = '#F5C518'; g.shadowBlur = 14; }
        g.fillStyle = '#c4965a';
        roundRect(g, x, y, boxW, boxH, 5);
        g.fill();
        g.shadowBlur = 0;
        g.strokeStyle = '#7a5a2e';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = COLORS[size] || '#9fd4ff';
        g.fillRect(x + 5, y + 6, boxW - 10, 12);
        g.fillStyle = '#fff8ea';
        roundRect(g, x + 8, y + boxH - 24, boxW - 16, 18, 3);
        g.fill();
        g.fillStyle = '#2a1d10';
        g.font = '700 ' + Math.round(boxW * 0.2) + 'px Fredoka, system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(size === 'GOLD' ? '★ GOLD ×2' : size, x + boxW / 2, y + boxH - 15);
        g.restore();
      }

      function draw() {
        var sky = g.createLinearGradient(0, 0, 0, viewH);
        sky.addColorStop(0, '#07111c');
        sky.addColorStop(1, '#2a4e78');
        g.fillStyle = sky;
        g.fillRect(0, 0, viewW, viewH);
        g.fillStyle = 'rgba(255,255,255,0.8)';
        snow.forEach(function (f) { g.beginPath(); g.arc(f.x * viewW, f.y * viewH, f.r, 0, Math.PI * 2); g.fill(); });
        // Building wall + roof edge
        var wall = g.createLinearGradient(0, roofY, 0, viewH);
        wall.addColorStop(0, '#3a2a3c');
        wall.addColorStop(1, '#241a2a');
        g.fillStyle = wall;
        g.fillRect(0, roofY, viewW, viewH - roofY);
        g.strokeStyle = 'rgba(255,255,255,0.05)';
        g.lineWidth = 1;
        for (var by = roofY + 14; by < viewH; by += 14) {
          g.beginPath(); g.moveTo(0, by); g.lineTo(viewW, by); g.stroke();
          for (var bx2 = (Math.floor(by / 14) % 2) * 20; bx2 < viewW; bx2 += 40) { g.beginPath(); g.moveTo(bx2, by); g.lineTo(bx2, by + 14); g.stroke(); }
        }
        g.fillStyle = '#e9f4ff';
        g.fillRect(0, roofY - 8, viewW, 12);
        for (var wy = roofY + 40, row = 0; wy < beltTop - 50; wy += 56, row++) {
          for (var wx = 24, col = 0; wx < viewW - 30; wx += 64, col++) {
            var lit = ((row * 7 + col * 3) % 5) < 2;
            var wgrad = g.createLinearGradient(0, wy, 0, wy + 28);
            wgrad.addColorStop(0, lit ? '#ffe9a6' : '#2d4468');
            wgrad.addColorStop(1, lit ? '#f2b54a' : '#1d2f4d');
            g.fillStyle = wgrad;
            if (lit) { g.shadowColor = 'rgba(255,214,120,0.7)'; g.shadowBlur = 10; }
            roundRect(g, wx, wy, 34, 28, 3); g.fill();
            g.shadowBlur = 0;
            g.strokeStyle = '#6d5a4a'; g.lineWidth = 2; g.stroke();
            g.beginPath(); g.moveTo(wx + 17, wy); g.lineTo(wx + 17, wy + 28); g.moveTo(wx, wy + 14); g.lineTo(wx + 34, wy + 14); g.stroke();
          }
        }
        // Rooftop unit with lights that fill in as boxes arrive
        var ux = viewW - 92, uy = roofY - 54;
        g.fillStyle = '#c9d3dd';
        roundRect(g, ux, uy, 80, 48, 6);
        g.fill();
        g.fillStyle = '#8a96a3';
        g.fillRect(ux + 8, uy + 10, 64, 6);
        g.fillRect(ux + 8, uy + 22, 64, 6);
        g.fillStyle = '#F5C518';
        g.font = '700 10px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('RTU', ux + 40, uy + 42);
        for (var l = 0; l < goal; l++) {
          var lx = ux + 6 + (68 * l) / Math.max(1, goal - 1);
          g.fillStyle = l < delivered ? ['#ff5a5e', '#3ee0a2', '#F5C518', '#6fd4ff'][l % 4] : '#37475b';
          g.beginPath(); g.arc(lx, uy - 4, 4, 0, Math.PI * 2); g.fill();
        }
        // Christmas garland on the roof edge
        var lc = ['#ff5a5e', '#F5C518', '#3ee0a2', '#6fd4ff'];
        g.strokeStyle = '#0f6a3c'; g.lineWidth = 3;
        g.beginPath();
        for (var gx = 0; gx <= viewW; gx += 8) { var gy = roofY + 6 + Math.sin(gx / viewW * Math.PI * 6) * 5; if (gx === 0) g.moveTo(gx, gy); else g.lineTo(gx, gy); }
        g.stroke();
        for (var li = 0; li < 14; li++) {
          var lx = (li + 0.5) * (viewW / 14), ly = roofY + 6 + Math.sin(lx / viewW * Math.PI * 6) * 5 + 4;
          g.fillStyle = lc[li % 4]; g.globalAlpha = 0.65 + 0.35 * Math.sin(clock * 3 + li);
          g.shadowColor = lc[li % 4]; g.shadowBlur = 8;
          g.beginPath(); g.arc(lx, ly, 3.4, 0, Math.PI * 2); g.fill();
          g.shadowBlur = 0; g.globalAlpha = 1;
        }
        // Pulley arm
        g.fillStyle = '#9aa7b5';
        g.fillRect(0, roofY - 18, viewW, 5);
        // Rope, aim line, hook
        g.strokeStyle = '#d8c9a0';
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(hook.x, roofY - 14); g.lineTo(hook.x, hook.y); g.stroke();
        if (hook.state === 'idle') {
          g.setLineDash([4, 6]);
          g.strokeStyle = 'rgba(245,197,24,0.5)';
          g.lineWidth = 2;
          g.beginPath(); g.moveTo(hook.x, hook.y + 22); g.lineTo(hook.x, beltTop); g.stroke();
          g.setLineDash([]);
        }
        g.strokeStyle = '#F5C518';
        g.fillStyle = '#c9d3de';
        g.lineWidth = 4;
        g.lineCap = 'round';
        roundRect(g, hook.x - 7, hook.y - 2, 14, 10, 3); g.fill();
        var open = hook.carry ? 0.1 : 0.45;
        g.beginPath();
        g.moveTo(hook.x - 5, hook.y + 8); g.quadraticCurveTo(hook.x - 14 - open * 8, hook.y + 18, hook.x - 7, hook.y + 26);
        g.moveTo(hook.x + 5, hook.y + 8); g.quadraticCurveTo(hook.x + 14 + open * 8, hook.y + 18, hook.x + 7, hook.y + 26);
        g.stroke();
        if (hook.carry) drawBox(hook.x - boxW / 2, hook.y + 18, hook.carry.size, true);
        // Conveyor
        g.fillStyle = '#26354c';
        g.fillRect(0, beltTop + boxH, viewW, 22);
        g.fillStyle = '#3a4c68';
        for (var bx = -((clock * beltSpeed) % 28); bx < viewW; bx += 28) g.fillRect(bx, beltTop + boxH + 8, 14, 4);
        boxes.forEach(function (b) {
          if (b.fall != null) { b.fall = Math.min(beltTop, b.fall + 700 * 0.016); if (b.fall >= beltTop) b.fall = null; }
          drawBox(b.x, b.fall != null ? b.fall : beltTop + Math.sin(clock * 3 + b.bob) * 1.5, b.size, (b.size === need && level <= 3) || b.size === 'GOLD');
        });
        if (flash) {
          g.globalAlpha = Math.min(1, flash.t * 2);
          g.fillStyle = flash.color;
          g.font = '700 22px Fredoka, system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillText(flash.text, viewW / 2, roofY + 70 - (0.9 - flash.t) * 30);
          g.globalAlpha = 1;
        }
      }

      function frame(now) {
        if (!alive) return;
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        update(dt);
        draw();
        raf = requestAnimationFrame(frame);
      }

      timer = ctx.arm(seconds, function () { finish(false); });
      pickNeed();
      paintHud();
      resize();
      hook.x = viewW * 0.5;
      fillBelt();
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        alive = false;
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', resize);
        if (timer) timer.stop();
      };
  }

  function code4() {
    var letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    var out = '';
    for (var i = 0; i < 4; i++) out += letters.charAt(Math.floor(Math.random() * letters.length));
    return out;
  }

  // Race a Friend: both players run the same game for the same time. Needs shared play (Firebase).
  function menu(container, ctx) {
    var ui = Tudi.ui;
    var net = Tudi.net;
    var me = ctx.player;
    var cancelled = false;
    var pollId = 0;
    var inner = null;
    var room = '';
    var rivalState = null;
    var info = ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
    var box = ui.el('div', { class: 'stack' });
    container.appendChild(box);

    function path(extra) { return '/rooms/' + room + (extra || ''); }

    function showMenu() {
      box.innerHTML = '';
      var input = ui.el('input', { class: 'text-input', maxlength: '4', placeholder: 'Room code', 'aria-label': 'Room code', autocapitalize: 'characters' });
      box.appendChild(ui.el('p', { class: 'prompt', text: 'Roof Hoist' }));
      box.appendChild(ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Play solo', onClick: function () { launch(null); } }));
      box.appendChild(ui.el('p', { class: 'fine', text: 'Or race a friend. One of you taps New race and shares the 4-letter code; the other types it in.' }));
      box.appendChild(ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'New race', onClick: function () { join(code4()); } }));
      box.appendChild(input);
      box.appendChild(ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Join race', onClick: function () {
        var c = String(input.value || '').toUpperCase().replace(/[^A-Z]/g, '');
        if (c.length !== 4) { info.textContent = 'Type the 4-letter code.'; return; }
        join(c);
      } }));
      box.appendChild(info);
    }

    function join(code) {
      room = code;
      net.put(path('/players/' + encodeURIComponent(me.id)), { id: me.id, name: me.name, delivered: 0, wrong: 0, done: false, joinedAt: Date.now() }).then(function () {
        lobby();
      });
    }

    function lobby() {
      box.innerHTML = '';
      var title = ui.el('p', { class: 'prompt', text: 'Room ' + room });
      var who = ui.el('p', { class: 'fine', text: 'Waiting for a friend…' });
      var startBtn = ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Start race', hidden: true, onClick: function () {
        net.put(path('/startAt'), Date.now() + 1000);
      } });
      box.appendChild(title);
      box.appendChild(ui.el('p', { class: 'fine', text: 'Tell your friend this code. Both players run the same ticket game for the same time.' }));
      box.appendChild(who);
      box.appendChild(startBtn);
      box.appendChild(ui.el('button', { type: 'button', class: 'btn btn-ghost', text: 'Cancel', onClick: function () { leaveRoom(); showMenu(); } }));
      pollId = setInterval(function () {
        net.get(path()).then(function (data) {
          if (cancelled || !data) return;
          var players = Object.keys(data.players || {}).map(function (k) { return data.players[k]; }).sort(function (a, b) { return a.joinedAt - b.joinedAt; });
          var others = players.filter(function (pl) { return pl.id !== me.id; });
          who.textContent = others.length ? 'In the room: ' + players.map(function (pl) { return pl.name; }).join(' vs ') : 'Waiting for a friend…';
          startBtn.hidden = !(others.length && players[0] && players[0].id === me.id && !data.startAt);
          if (data.startAt) { clearInterval(pollId); pollId = 0; countdown(); }
        });
      }, 1000);
    }

    function countdown() {
      var n = 3;
      box.innerHTML = '';
      var big = ui.el('p', { class: 'prompt', text: 'Get ready…' });
      box.appendChild(big);
      var t = setInterval(function () {
        if (cancelled) { clearInterval(t); return; }
        big.textContent = n > 0 ? String(n) : 'Go!';
        n -= 1;
        if (n < -1) { clearInterval(t); launch(raceHooks()); }
      }, 700);
    }

    function leaveRoom() {
      if (pollId) { clearInterval(pollId); pollId = 0; }
      if (room) net.remove(path('/players/' + encodeURIComponent(me.id)));
      room = '';
    }

    function raceHooks() {
      var lastPush = 0;
      var rival = null;
      var rivalPoll = setInterval(function () {
        net.get(path('/players')).then(function (players) {
          if (!players) return;
          Object.keys(players).forEach(function (k) { if (players[k].id !== me.id) rival = players[k]; });
          rivalState = rival;
        });
      }, 1000);
      return {
        progress: function (delivered, wrong) {
          var now = Date.now();
          if (now - lastPush < 400 && delivered < 99) { /* throttle */ }
          lastPush = now;
          net.patch(path('/players/' + encodeURIComponent(me.id)), { delivered: delivered, wrong: wrong });
        },
        rival: function () { return rival; },
        finish: function (pack, done) {
          clearInterval(rivalPoll);
          net.patch(path('/players/' + encodeURIComponent(me.id)), { done: true, score: Math.round(pack.score) });
          box.innerHTML = '';
          var wait = ui.el('p', { class: 'prompt', text: 'Waiting for your rival to finish…' });
          container.appendChild(wait);
          var tries = 0;
          var check = setInterval(function () {
            tries += 1;
            net.get(path('/players')).then(function (players) {
              var other = null;
              Object.keys(players || {}).forEach(function (k) { if (players[k].id !== me.id) other = players[k]; });
              if ((other && other.done) || tries > 25) {
                clearInterval(check);
                var mine = Math.round(pack.score);
                var theirs = other && other.score != null ? other.score : 0;
                wait.textContent = mine > theirs ? 'You win! ' + mine + ' to ' + theirs : (mine < theirs ? (other.name + ' wins. ' + theirs + ' to ' + mine) : 'A tie! ' + mine + ' each');
                setTimeout(function () { done(); }, 3500);
              }
            });
          }, 1000);
        }
      };
    }

    function launch(race) {
      if (pollId) { clearInterval(pollId); pollId = 0; }
      container.innerHTML = '';
      var host = ui.el('div', { class: 'game-slot' });
      host.style.cssText = 'display:flex;flex:1;min-height:0;';
      container.appendChild(host);
      inner = play(host, ctx, race);
      if (race) box = ui.el('div'); // keep a harmless target for the finish message
    }

    showMenu();
    return function () {
      cancelled = true;
      leaveRoom();
      if (typeof inner === 'function') inner();
    };
  }

  Tudi.games.register({
    id: 'roof-hoist',
    title: 'Roof Hoist',
    tag: 'action',
    description: 'Hook the right filter box and hoist it up to the rooftop unit.',
    icon: '📦',
    iconSvg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="7" rx="1" fill="#F5C518"/><path d="M16 11v9" stroke="#fff" stroke-width="2"/><path d="M12 20q4 5 8 0" stroke="#fff" stroke-width="2" fill="none"/><rect x="8" y="22" width="16" height="7" rx="1" fill="#c4965a"/></svg>',
    accent: '#c4965a',
    start: function (container, ctx) {
      if (Tudi.net && Tudi.net.enabled) return menu(container, ctx);
      return play(container, ctx, null);
    }
  });
})(window.Tudi = window.Tudi || {});
