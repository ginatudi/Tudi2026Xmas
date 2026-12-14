(function (Tudi) {
  'use strict';

  /**
   * Avatar Dash, platformer edition. Your character runs on its own; you control
   * the jumping: tap (hold for higher), tap again in the air to double jump,
   * land on gremlins to stomp and bounce, ride springs to high ledges, grab
   * canes, stars and shields, and don't fall in the pits.
   */
  var GRAV = 2000;
  var JUMP = 740;
  var HOLD_GRAV = 0.58;
  var STOMP_BOUNCE = 560;
  var STOMP_HOLD = 860;
  var SPRING = 1080;
  var STEP = 58;

  function rr(g, x, y, w, h, r) {
    var q = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + q, y);
    g.arcTo(x + w, y, x + w, y + h, q);
    g.arcTo(x + w, y + h, x, y + h, q);
    g.arcTo(x, y + h, x, y, q);
    g.arcTo(x, y, x + w, y, q);
    g.closePath();
  }

  Tudi.games.register({
    id: 'avatar-dash',
    title: 'Avatar Dash',
    tag: 'action',
    description: 'Run, double jump, stomp gremlins and grab candy canes all the way to the flag.',
    icon: '🏃',
    iconSvg: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="8" r="3.2" fill="#fff"/><path fill="#fff" d="M10 12h7l1.2 5.2-3.2.8v7h-3.2v-7L8.8 17z"/><path d="M5 27h22" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    accent: '#A21C37',
    start: function (container, ctx) {
      var ui = Tudi.ui;
      var level = ctx.level || 1;
      var p = ctx.params || {};
      var speed = Math.min(300, 150 + level * 13);
      var seconds = p.seconds || 38;
      var course = Math.round(speed * seconds * 0.95);
      var costumeKey = ctx.player && ctx.player.avatar && ctx.player.avatar.costume;
      var POWERS = {
        reindeer: { text: 'Reindeer power: super jump!', jump: 1.12 },
        penguin: { text: 'Penguin power: hold jump in the air to glide!', glide: true },
        elf: { text: 'Elf power: triple jump!', extra: 1 },
        santa: { text: 'Santa power: you start with a shield!', shield: true },
        snowman: { text: 'Snowman power: longer safety after a bump.', tough: true },
        gingerbread: { text: 'Gingerbread power: an extra life!', life: 1 },
        nutcracker: { text: 'Nutcracker power: candy canes pull toward you!', magnet: true }
      };
      var power = POWERS[costumeKey] || null;
      var livesMax = (p.lives || (level >= 8 ? 3 : 4)) + (power && power.life ? power.life : 0);
      var maxJumps = 2 + (power && power.extra ? power.extra : 0);
      var hitX = 90;
      var hitW = 24;
      var standH = 52;

      // ---------- build the course ----------
      var ground = [];
      var plats = [];
      var springs = [];
      var enemies = [];
      var canes = [];
      var items = [];
      var cursor = 0;
      var starCount = 0;
      var itemKinds = ['shield', 'magnet', 'star'];
      var itemTurn = 0;

      function addGround(len) { ground.push({ x0: cursor, x1: cursor + len }); var start = cursor; cursor += len; return start; }
      function cane(x, lvl, off) { canes.push({ x: x, lvl: lvl, off: off, got: false, dx: 0, dy: 0 }); }
      function arc(x0, x1, lvl, base, height, n) {
        for (var i = 0; i < n; i++) {
          var t = n === 1 ? 0.5 : i / (n - 1);
          cane(x0 + (x1 - x0) * t, lvl, base + Math.sin(t * Math.PI) * height);
        }
      }
      function enemy(kind, x, lvl, amp) {
        var spec = kind === 'spike' ? { w: 36, h: 26 } : kind === 'flyer' ? { w: 42, h: 30 } : { w: 34, h: 34 };
        enemies.push({ kind: kind, x: x, lvl: lvl, w: spec.w, h: spec.h, amp: amp || 0, ph: Math.random() * 6, dead: 0 });
      }
      function plat(x, w, lvl) { plats.push({ x: x, w: w, lvl: lvl }); }
      function item(x, lvl, off) {
        var kind = itemKinds[itemTurn++ % 3];
        if (kind === 'star' && starCount >= 2) kind = 'shield';
        if (kind === 'star') starCount += 1;
        items.push({ kind: kind, x: x, lvl: lvl, off: off, got: false });
      }

      addGround(560);
      var lastKind = 'start';
      var guard = 0;
      while (cursor < course - 760 && guard < 80) {
        guard += 1;
        var pool = ['run', 'spikes', 'pit', 'stairs'];
        if (level >= 2) pool.push('spring');
        if (level >= 2) pool.push('chain');
        if (level >= 3) pool.push('flyer');
        if (level >= 4) pool.push('pit', 'chain');
        var kind = pool[Math.floor(Math.random() * pool.length)];
        if (kind === lastKind || (lastKind === 'pit' && kind === 'pit')) kind = 'run';
        lastKind = kind;
        var s;
        if (kind === 'run') {
          s = addGround(320);
          enemy('gremlin', s + 190, 0, level >= 3 ? 30 : 0);
          arc(s + 60, s + 150, 0, 36, 30, 3);
          if (level >= 5) enemy('gremlin', s + 280, 0, 0);
        } else if (kind === 'spikes') {
          s = addGround(360);
          enemy('spike', s + 180, 0);
          arc(s + 110, s + 250, 0, 30, 70, 5);
          if (level >= 6) enemy('spike', s + 300, 0);
        } else if (kind === 'pit') {
          s = addGround(180);
          var pitW = Math.min(150, 64 + level * 9);
          arc(s + 150, s + 180 + pitW + 30, 0, 36, 70, 5);
          if (level >= 5 && Math.random() < 0.5) plat(s + 180 + pitW / 2 - 40, 80, 1);
          cursor += pitW;
        } else if (kind === 'stairs') {
          s = addGround(460);
          plat(s + 60, 120, 1);
          cane(s + 90, 1, 30); cane(s + 120, 1, 30); cane(s + 150, 1, 30);
          if (level >= 2) {
            plat(s + 230, 120, 2);
            cane(s + 260, 2, 30); cane(s + 290, 2, 30);
            if (level >= 4 && Math.random() < 0.6) item(s + 340, 2, 34);
          }
          if (level >= 5) enemy('gremlin', s + 100, 1, 24);
          enemy('gremlin', s + 400, 0, 0);
        } else if (kind === 'chain') {
          s = addGround(520);
          enemy('gremlin', s + 140, 0, 0);
          enemy('gremlin', s + 235, 0, 0);
          enemy('gremlin', s + 330, 0, 0);
          cane(s + 140, 0, 96); cane(s + 235, 0, 112); cane(s + 330, 0, 96);
        } else if (kind === 'flyer') {
          s = addGround(400);
          enemy('flyer', s + 200, 0, 22);
          arc(s + 90, s + 170, 0, 36, 30, 3);
        } else if (kind === 'spring') {
          s = addGround(460);
          springs.push({ x: s + 100, w: 36 });
          plat(s + 250, 140, 3);
          cane(s + 280, 3, 30); cane(s + 315, 3, 30); cane(s + 350, 3, 30);
          item(s + 385, 3, 34);
        }
      }
      var flagX = course - 340;
      addGround(Math.max(300, course + 420 - cursor));
      var maxProgress = 0;

      // ---------- DOM ----------
      var heartsEl = ui.el('span', { class: 'dash-hearts' });
      var caneEl = ui.el('span', { class: 'dash-canes' });
      var hint = ui.el('span', { class: 'dash-hint', text: 'Tap to jump. Tap again in the air to double jump.' });
      var hud = ui.el('div', { class: 'dash-hud' }, [heartsEl, hint, caneEl]);
      var canvas = ui.el('canvas', { class: 'dash-canvas', 'aria-label': 'Platformer run. Tap or press Space to jump.' });
      var runner = ui.el('div', { class: 'dash-runner is-ground', 'aria-hidden': 'true' });
      runner.classList.add('is-plain', 'is-kid');
      runner.innerHTML = Tudi.avatar.runner(ctx.player && ctx.player.avatar);
      var stage = ui.el('div', { class: 'dash-stage' }, [canvas, runner]);
      var wrap = ui.el('div', { class: 'stack dash-game' }, [hud, stage]);
      wrap.style.touchAction = 'none';
      wrap.style.userSelect = 'none';
      wrap.style.webkitUserSelect = 'none';
      canvas.style.touchAction = 'none';
      container.appendChild(wrap);

      var g = canvas.getContext('2d');
      var costumeId = ctx.player && ctx.player.avatar && ctx.player.avatar.costume;
      var plain = true;
      var timer = ctx.countUp ? ctx.countUp(seconds) : null;

      // ---------- state ----------
      var viewW = 0, viewH = 0, groundY = 0, hs = 1;
      var scroll = 0;
      var feet = 0;
      var prevFeet = 0;
      var vy = 0;
      var onGround = true;
      var coyote = 0;
      var jumpBuf = 0;
      var jumpsLeft = maxJumps - 1;
      var holding = false;
      var lives = livesMax;
      var hits = 0;
      var collected = 0;
      var stomps = 0;
      var chain = 0;
      var chainBest = 0;
      var invuln = 0;
      var starT = 0;
      var shieldT = power && power.shield ? 999 : 0;
      var magnetT = power && power.magnet ? 999 : 0;
      var dying = 0;
      var reached = false;
      var alive = true;
      var raf = 0;
      var last = performance.now();
      var time = 0;
      var particles = [];
      var floaters = [];
      var banner = power ? { text: power.text, t: 3.4 } : { text: 'Tap to jump. Tap again in mid-air!', t: 3 };
      var shake = 0;
      var confetti = [];
      var stars = [];
      for (var si = 0; si < 40; si++) stars.push({ x: Math.random(), y: Math.random() * 0.5, r: 0.5 + Math.random() * 1.3, p: Math.random() * 6 });

      function top(lvl) { return groundY - lvl * STEP * hs; }
      function paintHud() {
        var hearts = '';
        for (var n = 0; n < livesMax; n++) hearts += n < lives ? '♥' : '♡';
        heartsEl.textContent = hearts;
        caneEl.textContent = '🍬 ' + collected + '/' + canes.length;
        var tags = '';
        if (starT > 0) tags += '★ ';
        if (shieldT > 0) tags += '🛡 ';
        if (magnetT > 0) tags += '🧲 ';
        if (chain >= 2) tags += 'x' + chain + ' stomp ';
        hint.textContent = tags || 'Tap = jump · again in air = double';
      }
      function burst(x, y, colors, n, power2) {
        for (var i = 0; i < n; i++) {
          var a = Math.random() * Math.PI * 2;
          var v = 50 + Math.random() * (power2 || 120);
          particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.55 + Math.random() * 0.3, r: 2 + Math.random() * 2.4, c: colors[i % colors.length] });
        }
      }
      function floater(text, x, y, color) { floaters.push({ text: text, x: x, y: y, life: 0.9, c: color || '#ffe27a' }); }

      // ---------- input ----------
      function pressJump() {
        if (!alive || dying) return;
        jumpBuf = 0.13;
        holding = true;
      }
      function releaseJump() {
        if (!holding) return;
        holding = false;
        if (vy < -40) vy *= 0.45;
      }
      function resize() {
        var rect = canvas.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewW = Math.max(1, Math.round(rect.width));
        viewH = Math.max(1, Math.round(rect.height));
        var bw = Math.round(viewW * dpr), bh = Math.round(viewH * dpr);
        if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        groundY = viewH - Math.max(54, viewH * 0.14);
        hs = Math.max(0.55, Math.min(1, (groundY - 40) / (3.2 * STEP)));
        if (onGround) feet = groundY;
      }
      function onKeyDown(e) {
        if (!alive || document.body.classList.contains('modal-open')) return;
        if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) pressJump(); }
      }
      function onKeyUp(e) { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); releaseJump(); } }
      function down(e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        pressJump();
      }
      function up() { releaseJump(); }
      canvas.addEventListener('pointerdown', down);
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('resize', resize);

      // ---------- game rules ----------
      function surfaceUnder(px, prevY, curY) {
        var best = null;
        function consider(x0, x1, y) {
          if (px + hitW - 3 < x0 || px + 3 > x1) return;
          if (prevY <= y + 7 && curY >= y) { if (best === null || y < best) best = y; }
        }
        ground.forEach(function (s2) { if (s2.x1 > px - 30 && s2.x0 < px + 60) consider(s2.x0, s2.x1, groundY); });
        plats.forEach(function (pl) { if (pl.x + pl.w > px - 30 && pl.x < px + 60) consider(pl.x, pl.x + pl.w, top(pl.lvl)); });
        return best;
      }
      function doJump() {
        var air = !(onGround || coyote > 0);
        if (air && jumpsLeft <= 0) return false;
        if (air) {
          jumpsLeft -= 1;
          burst(scroll + hitX + hitW / 2, feet, ['#ffffff', '#9fe3ff'], 8, 70);
          vy = -JUMP * 0.92 * (power && power.jump ? power.jump : 1);
        } else {
          jumpsLeft = maxJumps - 1;
          vy = -JUMP * (power && power.jump ? power.jump : 1);
        }
        onGround = false;
        coyote = 0;
        jumpBuf = 0;
        Tudi.audio.play('tap');
        return true;
      }
      function hurt(why) {
        if (invuln > 0 || starT > 0 || dying) return;
        var px = scroll + hitX + hitW / 2;
        if (shieldT > 0) {
          shieldT = 0;
          invuln = 1.1;
          burst(px, feet - 30, ['#9fd4ff', '#ffffff'], 18, 150);
          floater('Shield!', px, feet - 70, '#9fd4ff');
          Tudi.audio.play('bad');
          return;
        }
        lives -= 1;
        hits += 1;
        chain = 0;
        invuln = power && power.tough ? 2.4 : 1.6;
        shake = 0.25;
        vy = why === 'pit' ? 0 : -430;
        burst(px, feet - 30, ['#ff7a7a', '#ffe27a'], 16, 160);
        Tudi.audio.play('bad');
        if (lives <= 0) dying = 0.5;
      }
      function respawn() {
        var px = scroll + hitX;
        var seg = null;
        ground.forEach(function (s2) { if (s2.x0 <= px) seg = s2; });
        var len = seg ? seg.x1 - seg.x0 : 0;
        var target = seg ? (len > 220 ? seg.x1 - 170 : seg.x0 + 30) : 40;
        scroll = Math.max(0, target - hitX);
        feet = groundY; prevFeet = groundY; vy = 0; onGround = true; jumpsLeft = maxJumps - 1;
        invuln = 1.8;
      }

      function finish(didReach) {
        if (!alive) return;
        alive = false;
        if (timer) timer.stop();
        var dist = didReach ? 1 : Math.max(0, Math.min(1, maxProgress / course));
        var caneRatio = canes.length ? collected / canes.length : 1;
        var survive = livesMax ? Math.max(0, lives) / livesMax : 0;
        var foes = enemies.filter(function (e) { return e.kind !== 'spike'; }).length;
        var accuracy = 380 * dist + 110 * survive + 130 * caneRatio + 80 * Math.min(1, stomps / Math.max(3, foes * 0.6));
        var speedPts = didReach ? 300 * Math.max(0, 1 - hits * 0.25) : 0;
        var pack = Tudi.score.pack(accuracy, speedPts);
        if (didReach && timer) pack.timeMs = timer.elapsed();
        ctx.onFinish(pack);
      }

      function step(dt) {
        time += dt;
        var sp = speed * (starT > 0 ? 1.22 : 1);
        if (!dying && !reached) scroll += sp * dt;
        var px = scroll + hitX;
        maxProgress = Math.max(maxProgress, px);
        if (invuln > 0) invuln -= dt;
        if (starT > 0) starT -= dt;
        if (shake > 0) shake -= dt;
        if (coyote > 0) coyote -= dt;
        if (jumpBuf > 0) jumpBuf -= dt;
        prevFeet = feet;

        if (jumpBuf > 0 && !dying) doJump();

        var gscale = 1;
        if (vy < 0 && holding) gscale = HOLD_GRAV;
        if (power && power.glide && holding && vy > 40 && !onGround) { vy = Math.min(vy, 70); gscale = 0.2; }
        vy += GRAV * gscale * dt;
        feet += vy * dt;

        var wasGround = onGround;
        onGround = false;
        if (vy >= 0 && !dying) {
          var land = surfaceUnder(px, prevFeet, feet);
          var springHit = null;
          springs.forEach(function (sg) {
            if (px + hitW - 3 < sg.x || px + 3 > sg.x + sg.w) return;
            var sy = groundY - 16;
            if (prevFeet <= sy + 7 && feet >= sy) springHit = sy;
          });
          if (springHit !== null) {
            feet = springHit; vy = -SPRING; jumpsLeft = maxJumps - 1; chain = 0;
            burst(px, springHit, ['#ffe27a', '#ff7a7a'], 12, 120);
            floater('Boing!', px, springHit - 40, '#ff9aa8');
            Tudi.audio.play('good');
          } else if (land !== null) {
            feet = land; vy = 0; onGround = true; jumpsLeft = maxJumps - 1;
            if (!wasGround && chain > 1) floater('Chain x' + chain + '!', px, feet - 60, '#ffe27a');
            chain = 0;
          }
        }
        if (wasGround && !onGround && vy >= 0) coyote = 0.1;

        // pits
        if (feet > viewH + 50 && !dying) {
          hurt('pit');
          if (lives > 0) respawn();
        }

        // enemies
        for (var i = 0; i < enemies.length; i++) {
          var e = enemies[i];
          if (e.dead) { e.dead -= dt; if (e.dead < 0) e.dead = -1; continue; }
          var ex = e.x + (e.amp && e.kind !== 'flyer' ? Math.sin(time * 1.6 + e.ph) * e.amp : 0);
          var base = top(e.lvl);
          var ey = e.kind === 'flyer' ? base - 78 + Math.sin(time * 2 + e.ph) * e.amp : base;
          if (ex + e.w < px - 40 || ex > px + 60) continue;
          var x0 = px + 2, x1 = px + hitW - 2, y0 = feet - standH + 6, y1 = feet;
          if (x1 > ex && x0 < ex + e.w && y1 > ey - e.h && y0 < ey) {
            var stompable = e.kind !== 'spike';
            if (starT > 0 && stompable) {
              e.dead = 0.4; stomps += 1;
              burst(ex + e.w / 2, ey - e.h / 2, ['#ffe27a', '#ffffff'], 14, 150);
              Tudi.audio.play('good');
            } else if (stompable && vy > 0 && prevFeet <= ey - e.h + 16) {
              e.dead = 0.4; stomps += 1; chain += 1; chainBest = Math.max(chainBest, chain);
              vy = holding ? -STOMP_HOLD : -STOMP_BOUNCE;
              jumpsLeft = maxJumps - 1;
              burst(ex + e.w / 2, ey - e.h / 2, ['#ffffff', '#9fe3ff', '#555d6b'], 12, 120);
              floater(chain > 1 ? 'Stomp x' + chain : 'Stomp!', ex + e.w / 2, ey - e.h - 14, '#ffe27a');
              Tudi.audio.play('good');
            } else {
              hurt('enemy');
            }
          }
        }

        // collectibles
        var cx = px + hitW / 2, cy = feet - standH / 2;
        for (var c = 0; c < canes.length; c++) {
          var cn = canes[c];
          if (cn.got) continue;
          var wx = cn.x + cn.dx, wy = top(cn.lvl) - cn.off + cn.dy;
          if (magnetT > 0) {
            var dx0 = cx - wx, dy0 = cy - wy, d0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
            if (d0 < 130 && d0 > 1) { cn.dx += dx0 / d0 * 420 * dt; cn.dy += dy0 / d0 * 420 * dt; }
          }
          var ddx = cx - (cn.x + cn.dx), ddy = cy - (top(cn.lvl) - cn.off + cn.dy);
          if (ddx * ddx + ddy * ddy < 28 * 28) {
            cn.got = true; collected += 1;
            burst(cn.x + cn.dx, top(cn.lvl) - cn.off + cn.dy, ['#ffffff', '#ff7a7a', '#ffe27a'], 8, 90);
            Tudi.audio.play('tap');
          }
        }
        items.forEach(function (it) {
          if (it.got) return;
          var ix = it.x, iy = top(it.lvl) - it.off;
          if ((cx - ix) * (cx - ix) + (cy - iy) * (cy - iy) < 34 * 34) {
            it.got = true;
            burst(ix, iy, ['#ffe27a', '#ffffff', '#9fd4ff'], 16, 140);
            Tudi.audio.play('good');
            if (it.kind === 'star') { starT = 6; floater('STAR POWER!', ix, iy - 30, '#ffe27a'); }
            else if (it.kind === 'shield') { shieldT = 999; floater('Shield!', ix, iy - 30, '#9fd4ff'); }
            else { magnetT = 9; floater('Magnet!', ix, iy - 30, '#ff9aa8'); }
          }
        });
        if (magnetT > 0 && magnetT < 900) magnetT -= dt;

        if (!reached && px + hitW >= flagX) {
          reached = true;
          dying = 1.3;
          Tudi.audio.play('good');
          for (var k = 0; k < 60; k++) confetti.push({ x: Math.random(), y: -Math.random() * 0.3, vx: (Math.random() - 0.5) * 0.12, vy: 0.2 + Math.random() * 0.3, c: ['#ff5a5e', '#ffe27a', '#3ee0a2', '#6fd4ff', '#ffffff'][k % 5], s: 3 + Math.random() * 4 });
        }
        if (dying > 0) {
          dying -= dt;
          if (dying <= 0) finish(reached && lives > 0);
        }
        paintHud();
      }

      // ---------- drawing ----------
      function hills(factor, color, amp, base, freq) {
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(0, viewH);
        for (var x = 0; x <= viewW + 12; x += 12) {
          var wx = x + scroll * factor;
          g.lineTo(x, base + Math.sin(wx * freq) * amp + Math.sin(wx * freq * 2.3 + 1.2) * amp * 0.4);
        }
        g.lineTo(viewW, viewH);
        g.fill();
      }
      function pine(x, y, h, shade) {
        g.fillStyle = shade;
        g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.32, y); g.lineTo(x - h * 0.32, y); g.fill();
        g.fillStyle = 'rgba(240,250,255,0.9)';
        g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.12, y - h * 0.72); g.lineTo(x - h * 0.12, y - h * 0.72); g.fill();
      }
      function drawBackground(now) {
        var sky = g.createLinearGradient(0, 0, 0, viewH);
        sky.addColorStop(0, '#12123a');
        sky.addColorStop(0.45, '#3b2a6b');
        sky.addColorStop(0.8, '#b0507a');
        sky.addColorStop(1, '#f3a27c');
        g.fillStyle = sky;
        g.fillRect(0, 0, viewW, viewH);
        stars.forEach(function (s2) {
          g.globalAlpha = 0.4 + 0.5 * Math.sin(now / 600 + s2.p);
          g.fillStyle = '#fff';
          g.beginPath(); g.arc(s2.x * viewW, s2.y * viewH, s2.r, 0, 6.3); g.fill();
        });
        g.globalAlpha = 1;
        g.save();
        g.shadowColor = 'rgba(255,240,200,0.9)'; g.shadowBlur = 26;
        g.fillStyle = '#fff6d6';
        g.beginPath(); g.arc(viewW * 0.78, viewH * 0.17, 20, 0, 6.3); g.fill();
        g.restore();
        hills(0.08, '#4b3b86', 26, groundY - 120, 0.006);
        hills(0.2, '#2f3a78', 22, groundY - 70, 0.009);
        for (var t = -1; t < viewW / 90 + 2; t++) {
          var wx = Math.floor((scroll * 0.45) / 90) + t;
          var tx = wx * 90 - scroll * 0.45 + 20 + ((Math.abs(wx) * 37) % 30);
          pine(tx, groundY - 8, 44 + (Math.abs(wx) % 3) * 14, '#12483f');
        }
        hills(0.6, '#e9f4ff', 6, groundY - 6, 0.02);
      }
      function drawGround() {
        var deep = g.createLinearGradient(0, groundY, 0, viewH);
        deep.addColorStop(0, '#0b1d3a'); deep.addColorStop(1, '#050b18');
        g.fillStyle = deep;
        g.fillRect(0, groundY + 4, viewW, viewH);
        ground.forEach(function (s2) {
          var x0 = s2.x0 - scroll, x1 = s2.x1 - scroll;
          if (x1 < -10 || x0 > viewW + 10) return;
          var a = Math.max(-10, x0), b = Math.min(viewW + 10, x1);
          var body = g.createLinearGradient(0, groundY, 0, viewH);
          body.addColorStop(0, '#dff1ff'); body.addColorStop(0.18, '#9cc9ee'); body.addColorStop(1, '#2f5f96');
          g.fillStyle = body;
          g.fillRect(a, groundY, b - a, viewH - groundY);
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(a, groundY - 2);
          for (var x = a; x <= b; x += 9) g.lineTo(x, groundY - 4 + Math.sin((x + scroll) * 0.2) * 2);
          g.lineTo(b, groundY + 8); g.lineTo(a, groundY + 8); g.fill();
          if (x0 > -10) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0, groundY + 8, 3, viewH); }
          if (x1 < viewW + 10) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x1 - 3, groundY + 8, 3, viewH); }
        });
      }
      function drawPlat(pl) {
        var x = pl.x - scroll, y = top(pl.lvl);
        if (x + pl.w < -10 || x > viewW + 10) return;
        var body = g.createLinearGradient(0, y, 0, y + 20);
        body.addColorStop(0, '#d98f4e'); body.addColorStop(1, '#8a4b1d');
        g.fillStyle = body;
        rr(g, x, y, pl.w, 20, 6); g.fill();
        g.fillStyle = '#fff';
        g.beginPath(); g.moveTo(x - 2, y + 1);
        for (var i = 0; i <= pl.w + 2; i += 8) g.lineTo(x + i, y + (i % 16 === 0 ? 8 : 4));
        g.lineTo(x + pl.w + 2, y + 1); g.fill();
        var cols = ['#ff5a5e', '#3ee0a2', '#ffe27a', '#6fd4ff'];
        for (var d = 14, n = 0; d < pl.w - 8; d += 26, n++) { g.fillStyle = cols[n % 4]; g.beginPath(); g.arc(x + d, y + 14, 3, 0, 6.3); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 4, y + 20, pl.w - 8, 3);
      }
      function drawSpring(sg) {
        var x = sg.x - scroll;
        if (x < -40 || x > viewW + 40) return;
        var y = groundY;
        g.fillStyle = '#c4162e'; rr(g, x, y - 16, sg.w, 8, 4); g.fill();
        g.strokeStyle = '#cfd8e3'; g.lineWidth = 3; g.beginPath();
        g.moveTo(x + 6, y - 8); g.lineTo(x + sg.w - 6, y - 5); g.lineTo(x + 6, y - 2); g.lineTo(x + sg.w - 6, y); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 4, y - 15, sg.w - 8, 2);
      }
      function drawCane(x, y, t) {
        g.save();
        g.translate(x - 9, y - 14 + Math.sin(t * 3 + x * 0.05) * 2.5);
        g.lineCap = 'round';
        g.shadowColor = 'rgba(255,236,160,0.85)'; g.shadowBlur = 10;
        function hook() { g.beginPath(); g.moveTo(5, 26); g.lineTo(5, 8); g.arc(12, 8, 7, Math.PI, 0, false); g.lineTo(19, 12); }
        hook(); g.strokeStyle = '#7a0f22'; g.lineWidth = 9; g.stroke();
        g.shadowBlur = 0;
        hook(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
        hook(); g.strokeStyle = '#d6203a'; g.lineWidth = 6; g.setLineDash([3.5, 4.5]); g.stroke(); g.setLineDash([]);
        g.restore();
      }
      function drawItem(it, x, y, t) {
        var pal = it.kind === 'shield' ? ['#bfe6ff', '#2d6fd0'] : it.kind === 'magnet' ? ['#ff9aa8', '#c4162e'] : ['#fff08a', '#e08a00'];
        g.save();
        g.translate(x, y + Math.sin(t * 3 + it.x) * 4);
        g.shadowColor = pal[0]; g.shadowBlur = 16;
        var gr = g.createRadialGradient(-4, -5, 2, 0, 0, 17);
        gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, pal[0]); gr.addColorStop(1, pal[1]);
        g.fillStyle = gr;
        if (it.kind === 'star') {
          g.rotate(Math.sin(t * 2) * 0.2);
          g.beginPath();
          for (var i = 0; i < 10; i++) { var rad = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
          g.closePath(); g.fill();
        } else {
          g.beginPath(); g.arc(0, 0, 15, 0, 6.3); g.fill();
          g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round';
          if (it.kind === 'shield') { g.beginPath(); g.moveTo(-6, -5); g.lineTo(0, -9); g.lineTo(6, -5); g.lineTo(5, 3); g.lineTo(0, 8); g.lineTo(-5, 3); g.closePath(); g.stroke(); }
          else { g.beginPath(); g.moveTo(-6, -6); g.lineTo(-6, 2); g.arc(0, 2, 6, Math.PI, 0, true); g.lineTo(6, -6); g.stroke(); }
        }
        g.restore();
      }
      function drawEnemy(e, t) {
        var ex = e.x + (e.amp && e.kind !== 'flyer' ? Math.sin(time * 1.6 + e.ph) * e.amp : 0) - scroll;
        if (ex < -60 || ex > viewW + 60) return;
        var base = top(e.lvl);
        var ey = e.kind === 'flyer' ? base - 78 + Math.sin(time * 2 + e.ph) * e.amp : base;
        g.save();
        if (e.dead) {
          var k = Math.max(0, e.dead / 0.4);
          g.translate(ex + e.w / 2, ey);
          g.scale(1 + (1 - k) * 0.4, Math.max(0.05, k * 0.4));
          g.globalAlpha = k;
          g.translate(-e.w / 2, 0);
        } else g.translate(ex, ey);
        var w = e.w, h = e.h;
        if (e.kind === 'spike') {
          for (var i = 0; i < 3; i++) {
            var sx = i * (w / 3);
            var gr = g.createLinearGradient(sx, -h, sx, 0);
            gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#6fb7ea');
            g.fillStyle = gr;
            g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + w / 6, -h); g.lineTo(sx + w / 3, 0); g.fill();
          }
        } else if (e.kind === 'flyer') {
          var flap = Math.sin(t * 14 + e.ph) * 0.7;
          g.fillStyle = '#9fd4ff';
          g.save(); g.translate(w * 0.5, -h * 0.55); g.rotate(-0.5 + flap); g.beginPath(); g.ellipse(-4, -10, 7, 16, 0, 0, 6.3); g.fill(); g.restore();
          g.fillStyle = '#e8f6ff';
          g.beginPath(); g.ellipse(w * 0.5, -h * 0.45, w * 0.42, h * 0.38, 0, 0, 6.3); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.68, -h * 0.55, 6, 0, 6.3); g.fill();
          g.fillStyle = '#12203a'; g.beginPath(); g.arc(w * 0.7, -h * 0.55, 2.6, 0, 6.3); g.fill();
          g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(w * 0.86, -h * 0.5); g.lineTo(w * 1.02, -h * 0.42); g.lineTo(w * 0.86, -h * 0.36); g.fill();
        } else {
          var walk = Math.sin(t * 9 + e.ph) * 3;
          var body = g.createRadialGradient(w * 0.4, -h * 0.7, 2, w * 0.5, -h * 0.5, h * 0.7);
          body.addColorStop(0, '#6b7280'); body.addColorStop(1, '#1f242d');
          g.fillStyle = body;
          g.beginPath(); g.ellipse(w / 2, -h * 0.5, w * 0.5, h * 0.5, 0, 0, 6.3); g.fill();
          g.fillStyle = '#2a2f3a'; g.fillRect(w * 0.2 + walk, -5, 8, 5); g.fillRect(w * 0.6 - walk, -5, 8, 5);
          g.fillStyle = '#fff';
          g.beginPath(); g.arc(w * 0.34, -h * 0.58, 5.2, 0, 6.3); g.arc(w * 0.68, -h * 0.58, 5.2, 0, 6.3); g.fill();
          g.fillStyle = '#12203a';
          g.beginPath(); g.arc(w * 0.37, -h * 0.55, 2.4, 0, 6.3); g.arc(w * 0.65, -h * 0.55, 2.4, 0, 6.3); g.fill();
          g.strokeStyle = '#12203a'; g.lineWidth = 2.4; g.lineCap = 'round';
          g.beginPath(); g.moveTo(w * 0.22, -h * 0.78); g.lineTo(w * 0.42, -h * 0.68); g.moveTo(w * 0.8, -h * 0.78); g.lineTo(w * 0.6, -h * 0.68); g.stroke();
          g.fillStyle = '#d6203a';
          g.beginPath(); g.moveTo(w * 0.22, -h * 0.92); g.quadraticCurveTo(w * 0.5, -h * 1.3, w * 0.82, -h * 0.9); g.fill();
          g.fillStyle = '#fff'; g.fillRect(w * 0.2, -h * 0.96, w * 0.62, 4);
        }
        g.restore();
      }
      function drawFlag(t) {
        var x = flagX - scroll;
        if (x < -80 || x > viewW + 80) return;
        g.fillStyle = '#e8f1fa'; g.fillRect(x, groundY - 150, 5, 150);
        g.fillStyle = '#F5C518'; g.beginPath(); g.arc(x + 2.5, groundY - 152, 6, 0, 6.3); g.fill();
        g.fillStyle = '#d6203a';
        g.beginPath(); g.moveTo(x + 5, groundY - 146);
        for (var i = 0; i <= 40; i += 4) g.lineTo(x + 5 + i, groundY - 146 + Math.sin(t * 6 + i * 0.2) * 3);
        g.lineTo(x + 45, groundY - 108); g.lineTo(x + 5, groundY - 108); g.fill();
        g.fillStyle = '#fff'; g.font = '700 16px Fredoka, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('★', x + 25, groundY - 124);
        var cols = ['#ff5a5e', '#ffe27a', '#3ee0a2', '#6fd4ff'];
        for (var j = 0; j < 8; j++) { g.fillStyle = cols[j % 4]; g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + j); g.beginPath(); g.arc(x - 70 + j * 20, groundY - 14 - Math.sin(j / 7 * Math.PI) * 10, 3.4, 0, 6.3); g.fill(); }
        g.globalAlpha = 1;
      }
      function drawPlayerFx() {
        var cx = hitX + hitW / 2;
        if (false) {
          var swing = Math.sin(scroll * 0.07);
          g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
          g.strokeStyle = '#1c2430'; g.lineWidth = 5; g.beginPath();
          if (!onGround) { g.moveTo(cx - 2, feet - 24); g.lineTo(cx - 9, feet - 6); g.moveTo(cx + 2, feet - 24); g.lineTo(cx + 7, feet - 4); }
          else { g.moveTo(cx - 3, feet - 26); g.lineTo(cx - 3 + swing * 11, feet - 1); g.moveTo(cx + 3, feet - 26); g.lineTo(cx + 3 - swing * 11, feet - 1); }
          g.stroke(); g.restore();
        }
        if (onGround) { g.fillStyle = 'rgba(10,20,40,0.28)'; g.beginPath(); g.ellipse(cx, feet - 1, 15, 4, 0, 0, 6.3); g.fill(); }
        if (shieldT > 0) {
          g.save(); g.strokeStyle = 'rgba(159,212,255,' + (0.55 + Math.sin(time * 8) * 0.2) + ')'; g.fillStyle = 'rgba(159,212,255,0.14)'; g.lineWidth = 3;
          g.beginPath(); g.arc(cx, feet - 34, 38, 0, 6.3); g.fill(); g.stroke(); g.restore();
        }
        if (starT > 0) {
          g.save(); g.shadowColor = '#ffe27a'; g.shadowBlur = 26; g.strokeStyle = 'hsl(' + ((time * 400) % 360) + ',95%,65%)'; g.lineWidth = 4;
          g.beginPath(); g.arc(cx, feet - 34, 40, 0, 6.3); g.stroke(); g.restore();
        }
      }
      function placeRunner() {
        var bob = onGround ? Math.abs(Math.sin(scroll * 0.07)) * -3 : 0;
        if (plain) {
          runner.style.width = '70px'; runner.style.height = '96px';
          runner.style.left = (hitX + hitW / 2 - 35) + 'px';
          runner.style.top = (feet - 96 + bob) + 'px';
        } else {
          runner.style.width = '68px'; runner.style.height = '90px';
          runner.style.left = (hitX + hitW / 2 - 34) + 'px';
          runner.style.top = (feet - 90 + bob) + 'px';
        }
        runner.classList.toggle('is-ground', onGround);
        runner.classList.toggle('is-air', !onGround);
        runner.classList.toggle('is-hurt', invuln > 0 && starT <= 0 && Math.floor(invuln * 14) % 2 === 0);
      }

      function frame(now) {
        if (!alive) return;
        raf = requestAnimationFrame(frame);
        var dt = Math.min(0.033, (now - last) / 1000);
        last = now;
        var paused = Tudi.clock.isPaused();
        if (!paused) step(dt);
        var t = time;
        g.save();
        if (shake > 0) g.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
        drawBackground(now);
        drawGround();
        plats.forEach(drawPlat);
        springs.forEach(drawSpring);
        drawFlag(t);
        canes.forEach(function (cn) { if (!cn.got) { var sx = cn.x + cn.dx - scroll; if (sx > -30 && sx < viewW + 30) drawCane(sx, top(cn.lvl) - cn.off + cn.dy, t); } });
        items.forEach(function (it) { if (!it.got) { var sx = it.x - scroll; if (sx > -30 && sx < viewW + 30) drawItem(it, sx, top(it.lvl) - it.off, t); } });
        enemies.forEach(function (e) { if (e.dead >= 0) drawEnemy(e, t); });
        drawPlayerFx();
        particles.forEach(function (pt) {
          if (!paused) { pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; }
          if (pt.life <= 0) return;
          g.globalAlpha = Math.max(0, Math.min(1, pt.life * 2));
          g.fillStyle = pt.c; g.beginPath(); g.arc(pt.x - scroll, pt.y, pt.r, 0, 6.3); g.fill();
        });
        g.globalAlpha = 1;
        particles = particles.filter(function (pt) { return pt.life > 0; });
        floaters.forEach(function (f) {
          if (!paused) { f.life -= dt; f.y -= 34 * dt; }
          if (f.life <= 0) return;
          g.globalAlpha = Math.min(1, f.life * 2);
          g.fillStyle = f.c; g.font = '700 16px Fredoka, system-ui, sans-serif'; g.textAlign = 'center';
          g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 3; g.strokeText(f.text, f.x - scroll, f.y); g.fillText(f.text, f.x - scroll, f.y);
        });
        g.globalAlpha = 1;
        floaters = floaters.filter(function (f) { return f.life > 0; });
        confetti.forEach(function (c2) { c2.x += c2.vx * dt; c2.y += c2.vy * dt; g.fillStyle = c2.c; g.fillRect(c2.x * viewW, c2.y * viewH, c2.s, c2.s * 0.6); });
        var pg = Math.min(1, maxProgress / flagX);
        g.fillStyle = 'rgba(255,255,255,0.22)'; rr(g, 14, 10, viewW - 28, 6, 3); g.fill();
        g.fillStyle = '#F5C518'; rr(g, 14, 10, Math.max(6, (viewW - 28) * pg), 6, 3); g.fill();
        if (banner && banner.t > 0) {
          if (!paused) banner.t -= dt;
          g.globalAlpha = Math.min(1, banner.t * 2);
          g.fillStyle = 'rgba(8,16,30,0.72)'; rr(g, 10, 26, viewW - 20, 30, 10); g.fill();
          g.fillStyle = '#ffe27a'; g.font = '700 14px Fredoka, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(banner.text, viewW / 2, 41); g.textBaseline = 'alphabetic';
          g.globalAlpha = 1;
        }
        g.restore();
        placeRunner();
      }

      paintHud();
      resize();
      feet = groundY; prevFeet = groundY;
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        alive = false;
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', resize);
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
