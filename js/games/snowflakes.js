(function (Tudi) {
  'use strict';

  Tudi.games.register({
    id: 'snowflakes',
    title: 'Catch the Snowflakes',
    tag: 'action',
    description: 'Slide the bucket. Catch snow, dodge coal.',
    icon: '❄️',
    accent: '#6fd4ff',
    start: function (container, ctx) {
      var canvas = Tudi.ui.el('canvas', { class: 'snow-canvas' });
      var scoreEl = Tudi.ui.el('p', { class: 'timer-readout', text: '0' });
      var alive = true;
      var caught = 0;
      var points = 0;
      var streak = 0;
      var bestStreak = 0;
      var floaters = [];
      var coal = 0;
      var bucket = 0.5;
      var flakes = [];
      var params = ctx.params || { seconds: 30, fall: 0.24, coal: 0.16, wind: 0 };
      var elapsed = 0;
      var lastTick = performance.now();
      var duration = params.seconds * 1000;
      var fall = params.fall;
      var raf = 0;
      var ctx2d;

      var sinceCoal = 0;
      var activePointer = null;
      if ((params.coal || 0) > 0) {
        flakes.push({ x: 0.3, y: -0.05, coal: true, drift: 1, s: 1, hit: false });
      }
      function spawn() {
        var isCoal = false;
        if ((params.coal || 0) > 0) {
          sinceCoal += 1;
          isCoal = Math.random() < params.coal || sinceCoal >= 3;
          if (isCoal) sinceCoal = 0;
        }
        flakes.push({
          x: 0.08 + Math.random() * 0.84,
          y: -0.08,
          coal: isCoal,
          gold: !isCoal && Math.random() < 0.09,
          drift: Math.random() * Math.PI * 2,
          s: 0.85 + Math.random() * 0.4,
          hit: false
        });
      }

      function resize() {
        if (!ctx2d) return;
        var rect = canvas.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var cssW = Math.max(1, Math.round(rect.width));
        var cssH = Math.max(1, Math.round(rect.height));
        canvas.style.width = cssW + 'px';
        canvas.style.height = cssH + 'px';
        var bw = Math.round(cssW * dpr);
        var bh = Math.round(cssH * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      canvas.style.touchAction = 'none';
      function pointer(event) {
        var rect = canvas.getBoundingClientRect();
        if (!rect.width) return;
        bucket = Math.max(0.08, Math.min(0.92, (event.clientX - rect.left) / rect.width));
      }
      canvas.addEventListener('pointerdown', function (event) {
        activePointer = event.pointerId;
        canvas.setPointerCapture(event.pointerId);
        pointer(event);
      });
      canvas.addEventListener('pointermove', function (event) {
        if (event.pointerId !== activePointer) return;
        pointer(event);
      });
      function endPointer(event) {
        if (event.pointerId === activePointer) activePointer = null;
      }
      canvas.addEventListener('pointerup', endPointer);
      canvas.addEventListener('pointercancel', endPointer);

      function onTilt(event) {
        if (event.gamma == null || activePointer != null) return;
        bucket = Math.max(0.08, Math.min(0.92, (event.gamma + 35) / 70));
      }

      var tiltBtn = Tudi.ui.el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        text: 'Use tilt',
        onClick: function () {
          var DOE = window.DeviceOrientationEvent;
          if (DOE && typeof DOE.requestPermission === 'function') {
            DOE.requestPermission().then(function (state) {
              if (state === 'granted') window.addEventListener('deviceorientation', onTilt);
            }).catch(function () {});
          } else {
            window.addEventListener('deviceorientation', onTilt);
          }
        }
      });

      function finish() {
        if (!alive) return;
        alive = false;
        // Score against what actually fell: you need most of the snow, and every coal hurts.
        var coalShare = Math.min(0.75, params.coal || 0);
        var expected = Math.max(8, params.seconds * 60 * (params.spawn || 0.045) * (1 - coalShare));
        var target = expected * ((ctx.level || 1) <= 3 ? 0.7 : 0.5);
        var accuracy = Math.max(0, Math.min(700, ((points - coal * 3) / target) * 700));
        var speed = Math.max(0, Math.min(300, ((caught / expected - 0.25) / 0.4) * 300 - coal * 15));
        ctx.onFinish(Tudi.score.pack(accuracy, speed));
      }

      var sparks = [];
      var stars = [];
      for (var st = 0; st < 40; st++) stars.push({ x: Math.random(), y: Math.random() * 0.6, r: 0.6 + Math.random() * 1.4, p: Math.random() * 6 });

      function drawFlake(x, y, r, spin, gold) {
        ctx2d.save();
        ctx2d.translate(x, y);
        ctx2d.rotate(spin || 0);
        ctx2d.shadowColor = gold ? 'rgba(255, 210, 74, 1)' : 'rgba(160, 225, 255, 0.95)';
        ctx2d.shadowBlur = gold ? 20 : 12;
        ctx2d.strokeStyle = gold ? '#ffd24a' : '#ffffff';
        ctx2d.lineWidth = 2.6;
        ctx2d.lineCap = 'round';
        for (var i = 0; i < 6; i++) {
          ctx2d.rotate(Math.PI / 3);
          ctx2d.beginPath();
          ctx2d.moveTo(0, 0);
          ctx2d.lineTo(0, -r);
          ctx2d.moveTo(0, -r * 0.55);
          ctx2d.lineTo(r * 0.3, -r * 0.8);
          ctx2d.moveTo(0, -r * 0.55);
          ctx2d.lineTo(-r * 0.3, -r * 0.8);
          ctx2d.moveTo(0, -r * 0.28);
          ctx2d.lineTo(r * 0.18, -r * 0.42);
          ctx2d.moveTo(0, -r * 0.28);
          ctx2d.lineTo(-r * 0.18, -r * 0.42);
          ctx2d.stroke();
        }
        ctx2d.shadowBlur = 0;
        ctx2d.fillStyle = gold ? '#fff3b0' : '#e6f6ff';
        ctx2d.beginPath();
        ctx2d.arc(0, 0, r * 0.18, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }

      function drawScene(rect, now) {
        var sky = ctx2d.createLinearGradient(0, 0, 0, rect.height);
        sky.addColorStop(0, '#06122a');
        sky.addColorStop(0.6, '#133a63');
        sky.addColorStop(1, '#2a6a8c');
        ctx2d.fillStyle = sky;
        ctx2d.fillRect(0, 0, rect.width, rect.height);
        stars.forEach(function (star) {
          ctx2d.globalAlpha = 0.45 + 0.45 * Math.sin(now / 600 + star.p);
          ctx2d.fillStyle = '#fff';
          ctx2d.beginPath();
          ctx2d.arc(star.x * rect.width, star.y * rect.height, star.r, 0, Math.PI * 2);
          ctx2d.fill();
        });
        ctx2d.globalAlpha = 1;
        ctx2d.save();
        ctx2d.shadowColor = 'rgba(255, 244, 200, 0.9)';
        ctx2d.shadowBlur = 24;
        ctx2d.fillStyle = '#fff6d6';
        ctx2d.beginPath();
        ctx2d.arc(rect.width * 0.8, rect.height * 0.12, 20, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
        // hills and pines
        ctx2d.fillStyle = '#0f3550';
        ctx2d.beginPath();
        ctx2d.moveTo(0, rect.height * 0.8);
        for (var x = 0; x <= rect.width; x += 12) ctx2d.lineTo(x, rect.height * 0.78 + Math.sin(x * 0.018) * 14 + Math.sin(x * 0.007) * 10);
        ctx2d.lineTo(rect.width, rect.height);
        ctx2d.lineTo(0, rect.height);
        ctx2d.fill();
        for (var t = 0; t < 7; t++) {
          var tx = ((t * 0.17 + 0.05) % 1) * rect.width;
          var ty = rect.height * 0.8;
          var th = 40 + (t % 3) * 14;
          ctx2d.fillStyle = '#0b4a3b';
          ctx2d.beginPath();
          ctx2d.moveTo(tx, ty - th); ctx2d.lineTo(tx + 16, ty); ctx2d.lineTo(tx - 16, ty); ctx2d.fill();
          ctx2d.fillStyle = '#eaf6ff';
          ctx2d.beginPath();
          ctx2d.moveTo(tx, ty - th); ctx2d.lineTo(tx + 6, ty - th + 14); ctx2d.lineTo(tx - 6, ty - th + 14); ctx2d.fill();
        }
        var snow = ctx2d.createLinearGradient(0, rect.height * 0.9, 0, rect.height);
        snow.addColorStop(0, '#f2faff');
        snow.addColorStop(1, '#cfe6f5');
        ctx2d.fillStyle = snow;
        ctx2d.beginPath();
        ctx2d.moveTo(0, rect.height * 0.93);
        for (var gx = 0; gx <= rect.width; gx += 10) ctx2d.lineTo(gx, rect.height * 0.925 + Math.sin(gx * 0.03) * 4);
        ctx2d.lineTo(rect.width, rect.height);
        ctx2d.lineTo(0, rect.height);
        ctx2d.fill();
      }

      function burst(x, y, colors, n) {
        for (var i = 0; i < n; i++) {
          var a = Math.random() * Math.PI * 2;
          var v = 40 + Math.random() * 110;
          sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.6, c: colors[i % colors.length] });
        }
      }

      function drawCoal(x, y, r) {
        ctx2d.save();
        ctx2d.translate(x, y);
        ctx2d.beginPath();
        ctx2d.moveTo(-r, r * 0.15);
        ctx2d.lineTo(-r * 0.35, -r * 0.95);
        ctx2d.lineTo(r * 0.15, -r * 0.55);
        ctx2d.lineTo(r * 0.95, -r * 0.1);
        ctx2d.lineTo(r * 0.45, r * 0.9);
        ctx2d.lineTo(-r * 0.2, r * 0.7);
        ctx2d.closePath();
        ctx2d.fillStyle = '#3a414c';
        ctx2d.fill();
        ctx2d.strokeStyle = '#d7dee8';
        ctx2d.lineWidth = 2.4;
        ctx2d.lineJoin = 'round';
        ctx2d.stroke();
        ctx2d.fillStyle = 'rgba(255,255,255,0.85)';
        ctx2d.beginPath();
        ctx2d.arc(-r * 0.28, -r * 0.38, r * 0.2, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.fillStyle = 'rgba(210,220,232,0.55)';
        ctx2d.beginPath();
        ctx2d.arc(r * 0.32, r * 0.18, r * 0.13, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }

      function frame(now) {
        if (!alive) return;
        raf = requestAnimationFrame(frame);
        var dt = Math.min(0.05, (now - lastTick) / 1000);
        lastTick = now;
        var rect = canvas.getBoundingClientRect();
        ctx2d.clearRect(0, 0, rect.width, rect.height);
        drawScene(rect, now);
        if (Tudi.clock.isPaused()) {
          drawBucket(rect);
          return;
        }
        elapsed += dt * 1000;
        if (Math.random() < (params.spawn || 0.045)) spawn();
        flakes.forEach(function (flake) {
          flake.y += fall * dt * flake.s;
          flake.x += Math.sin(elapsed / 380 + flake.drift) * params.wind * dt;
        });
        flakes = flakes.filter(function (flake) {
          var x = flake.x * rect.width;
          var y = flake.y * rect.height;
          if (flake.coal) { drawCoal(x, y, 19); ctx2d.save(); ctx2d.shadowColor = '#ff5a3a'; ctx2d.shadowBlur = 16; ctx2d.fillStyle = 'rgba(255,90,58,0.25)'; ctx2d.beginPath(); ctx2d.arc(x, y, 22, 0, 6.3); ctx2d.fill(); ctx2d.restore(); }
          else drawFlake(x, y, flake.gold ? 16 : 13, elapsed / 900 + flake.drift, flake.gold);
          var bx = bucket * rect.width;
          var by = rect.height - 28;
          if (y > by - 8 && y < by + 20 && Math.abs(x - bx) < 36) {
            burst(x, y, flake.coal ? ['#555d6b', '#ff7a7a'] : ['#ffffff', '#9fe3ff', '#ffe27a'], flake.coal ? 10 : 14);
            if (flake.coal) {
              coal += 1; streak = 0;
              floaters.push({ x: x, y: y - 10, t: 0.9, text: 'COAL!', c: '#ff7a7a' });
              scoreEl.textContent = 'Snow ' + caught + ' · coal ' + coal;
            } else {
              caught += 1; streak += 1; bestStreak = Math.max(bestStreak, streak);
              var gain = flake.gold ? 2 : 1;
              points += gain;
              floaters.push({ x: x, y: y - 10, t: 0.8, text: '+' + gain, c: flake.gold ? '#ffd24a' : '#e6f6ff' });
              scoreEl.textContent = 'Snow ' + caught + ' · coal ' + coal + (streak >= 5 ? ' · streak x' + streak : '');
            }
            Tudi.audio.play(flake.coal ? 'bad' : 'tap');
            return false;
          }
          return y < rect.height + 20;
        });
        sparks.forEach(function (sp) {
          sp.life -= dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 240 * dt;
          if (sp.life <= 0) return;
          ctx2d.globalAlpha = Math.max(0, sp.life * 1.6);
          ctx2d.fillStyle = sp.c;
          ctx2d.beginPath(); ctx2d.arc(sp.x, sp.y, 2.4, 0, Math.PI * 2); ctx2d.fill();
          ctx2d.globalAlpha = 1;
        });
        sparks = sparks.filter(function (sp) { return sp.life > 0; });
        floaters.forEach(function (f) { f.t -= dt; f.y -= 40 * dt; ctx2d.globalAlpha = Math.max(0, f.t * 1.4); ctx2d.fillStyle = f.c; ctx2d.font = '800 16px Fredoka, system-ui, sans-serif'; ctx2d.textAlign = 'center'; ctx2d.fillText(f.text, f.x, f.y); ctx2d.globalAlpha = 1; });
        floaters = floaters.filter(function (f) { return f.t > 0; });
        drawBucket(rect);
        if (elapsed > duration) finish();
      }

      function drawBucket(rect) {
        var cx = bucket * rect.width;
        var top = rect.height - 46;
        ctx2d.save();
        ctx2d.translate(cx, top);
        var body = ctx2d.createLinearGradient(-34, 0, 34, 0);
        body.addColorStop(0, '#9c1226'); body.addColorStop(0.45, '#e3374d'); body.addColorStop(1, '#8a0f22');
        ctx2d.fillStyle = body;
        ctx2d.beginPath();
        ctx2d.moveTo(-34, 0); ctx2d.lineTo(34, 0); ctx2d.lineTo(27, 32); ctx2d.quadraticCurveTo(0, 38, -27, 32); ctx2d.closePath();
        ctx2d.fill();
        ctx2d.strokeStyle = 'rgba(255,255,255,0.35)'; ctx2d.lineWidth = 2;
        ctx2d.beginPath(); ctx2d.moveTo(-18, 6); ctx2d.lineTo(-14, 28); ctx2d.stroke();
        ctx2d.fillStyle = '#F5C518';
        ctx2d.fillRect(-31, 14, 62, 6);
        var rim = ctx2d.createLinearGradient(0, -8, 0, 4);
        rim.addColorStop(0, '#ffffff'); rim.addColorStop(1, '#cfe3f5');
        ctx2d.fillStyle = rim;
        ctx2d.beginPath();
        if (ctx2d.roundRect) ctx2d.roundRect(-38, -7, 76, 12, 6); else ctx2d.rect(-38, -7, 76, 12);
        ctx2d.fill();
        ctx2d.fillStyle = 'rgba(0,0,0,0.18)';
        ctx2d.beginPath(); ctx2d.ellipse(0, 36, 30, 4, 0, 0, Math.PI * 2); ctx2d.fill();
        ctx2d.restore();
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Catch snow. Gold flakes = 2 points. Each coal costs you 3!' }),
        scoreEl,
        Tudi.ui.el('div', { class: 'snow-stage' }, [canvas]),
        tiltBtn
      ]));
      ctx2d = canvas.getContext('2d');
      var hud = ctx.arm(params.seconds, function () { finish(); });
      requestAnimationFrame(function () {
        resize();
        raf = requestAnimationFrame(frame);
      });
      return function () {
        alive = false;
        if (hud) hud.stop();
        cancelAnimationFrame(raf);
        window.removeEventListener('deviceorientation', onTilt);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
