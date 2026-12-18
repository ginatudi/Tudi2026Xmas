(function (Tudi) {
  'use strict';

  var MIN = 55;
  var MAX = 85;
  var SPAN = MAX - MIN;
  var SCALE_START = 40;
  var SWEEP = 280;

  function config(level) {
    if (level <= 2) {
      return {
        tries: 2,
        step: 1,
        arc: 5,
        speed: level === 1 ? 38 : 54,
        vary: false
      };
    }
    if (level <= 5) {
      return {
        tries: 3,
        step: 0.5,
        arc: level === 3 ? 2.5 : level === 4 ? 2 : 1.5,
        speed: level === 3 ? 86 : level === 4 ? 108 : 132,
        vary: false
      };
    }
    return {
      tries: 4,
      step: 0.1,
      arc: 0.4,
      speed: [0, 0, 0, 0, 0, 160, 190, 225, 265, 310][level - 1],
      vary: true
    };
  }

  function wrap(angle) {
    return ((angle % 360) + 360) % 360;
  }

  function tempFromAngle(angle) {
    var along = wrap(angle) - SCALE_START;
    if (along < 0) along += 360;
    if (along > SWEEP) along = (along - SWEEP) < (360 - along) ? SWEEP : 0;
    return MIN + (along / SWEEP) * SPAN;
  }

  function angleFromTemp(temp) {
    return SCALE_START + ((temp - MIN) / SPAN) * SWEEP;
  }

  function snap(temp, step) {
    return Math.round(temp / step) * step;
  }

  function format(temp, step) {
    if (step >= 1) return String(Math.round(temp));
    return (Math.round(temp * 10) / 10).toFixed(1);
  }

  function closeness(miss, level) {
    var full = level <= 2 ? 1 : level <= 5 ? 0.3 : 0.2;
    var zero = level <= 2 ? 7 : level <= 5 ? 2.5 : [2.2, 2, 1.8, 1.6, 1.4][Math.min(4, level - 6)];
    if (miss <= full) return 1;
    if (miss >= zero) return 0;
    var t = (miss - full) / (zero - full);
    return 1 - t * t;
  }

  Tudi.games.register({
    id: 'thermostat',
    title: 'Hit the Temp',
    tag: 'quick',
    description: 'Stop the sweeping needle on the temperature.',
    icon: '🎯',
    accent: '#A21C37',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var cfg = config(level);
      var attempt = 0;
      var accuracySum = 0;
      var speedSum = 0;
      var done = false;
      var target = 72;
      var angle = 0;
      var speed = cfg.speed;
      var direction = 1;
      var running = false;
      var raf = 0;
      var last = 0;
      var attemptStart = 0;
      var ctx2d;
      var landedAngle = null;
      var shownAt = 0;
      var results = [];
      var blind = level >= 8;
      var runStart = 0;

      var goal = Tudi.ui.el('p', { class: 'prompt', text: 'Stop on 72°F' });
      var blindNote = blind ? 'The needle fades out, so judge the speed!' : '';
      var meta = Tudi.ui.el('p', { class: 'timer-readout', text: 'Try 1 of ' + cfg.tries });
      var readout = Tudi.ui.el('p', { class: 'thermo-readout', text: '—' });
      var feedback = Tudi.ui.el('p', { class: 'feedback thermo-fb', 'aria-live': 'polite' });
      var chips = Tudi.ui.el('div', { class: 'thermo-chips' });
      var canvas = Tudi.ui.el('canvas', { class: 'thermo-dial', 'aria-label': 'Thermostat dial' });
      var stopBtn = Tudi.ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'STOP' });

      function nextTarget() {
        running = true;
        feedback.textContent = '';
        feedback.className = 'feedback thermo-fb';
        readout.textContent = '—';
        if (cfg.step >= 1) target = 60 + Math.floor(Math.random() * 21);
        else if (cfg.step === 0.5) target = 58 + Math.floor(Math.random() * 49) * 0.5;
        else target = Math.round((57 + Math.random() * 26) * 10) / 10;
        goal.textContent = 'Stop on ' + format(target, cfg.step) + '°F' + (blind ? '  (needle fades!)' : '');
        meta.textContent = 'Try ' + (attempt + 1) + ' of ' + cfg.tries;
        speed = cfg.speed;
        direction = 1;
        if (cfg.vary) {
          speed = cfg.speed * (0.65 + Math.random() * 0.7);
          direction = Math.random() < 0.5 ? -1 : 1;
        }
        angle = Math.random() * 360;
        landedAngle = null;
        runStart = performance.now();
        attemptStart = Tudi.clock.now();
        last = performance.now();
      }

      function stopNeedle() {
        if (done || !running) return;
        running = false;
        var landed = snap(tempFromAngle(angle), cfg.step);
        var miss = Math.abs(landed - target);
        var shown = format(landed, cfg.step);
        var off = cfg.step >= 1 ? String(Math.round(miss)) : miss.toFixed(1);
        readout.textContent = shown + '°';
        landedAngle = angle;
        var verdict = miss <= cfg.arc * 0.35 ? 'PERFECT!' : miss <= cfg.arc ? 'GREAT!' : miss <= cfg.arc * 2.5 ? 'Close' : 'Way off';
        feedback.textContent = verdict + '  ' + shown + '° (off by ' + off + '°)';
        feedback.className = 'feedback thermo-fb is-' + (miss <= cfg.arc ? 'good' : miss <= cfg.arc * 2.5 ? 'ok' : 'bad');
        results.push(miss <= cfg.arc ? 'good' : miss <= cfg.arc * 2.5 ? 'ok' : 'bad');
        chips.innerHTML = '';
        for (var ci = 0; ci < cfg.tries; ci++) chips.appendChild(Tudi.ui.el('i', { class: 'thermo-chip ' + (results[ci] || '') }));
        var close = closeness(miss, level);
        var period = 360 / speed * 1000;
        var reaction = Math.max(0, 1 - (Tudi.clock.now() - attemptStart) / (period * 1.6));
        accuracySum += close;
        speedSum += close * reaction;
        Tudi.audio.play(miss <= cfg.arc ? 'ok' : 'tap');
        attempt += 1;
        if (attempt >= cfg.tries) {
          done = true;
          var pack = Tudi.score.pack(700 * (accuracySum / cfg.tries), 300 * (speedSum / cfg.tries));
          setTimeout(function () { ctx.onFinish(pack); }, 900);
          return;
        }
        setTimeout(function () { if (!done) nextTarget(); }, 1100);
      }

      function draw() {
        var rect = canvas.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var size = Math.max(1, Math.round(Math.min(rect.width, rect.height) || 260));
        var bw = Math.round(size * dpr);
        var bh = Math.round(size * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, size, size);
        var cx = size / 2;
        var cy = size / 2;
        var r = size * 0.4;
        var ring = ctx2d.createConicGradient ? ctx2d.createConicGradient((SCALE_START - 90) * Math.PI / 180, cx, cy) : null;
        if (ring) {
          ring.addColorStop(0, '#4aa8ff'); ring.addColorStop(SWEEP / 360 * 0.5, '#7be0a8'); ring.addColorStop(SWEEP / 360, '#ff6b4a'); ring.addColorStop(1, '#ff6b4a');
        }
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r + 10, 0, Math.PI * 2);
        ctx2d.fillStyle = ring || '#3a4a66';
        ctx2d.fill();
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r + 4, 0, Math.PI * 2);
        ctx2d.fillStyle = '#101a2c';
        ctx2d.fill();
        var g2 = ctx2d.createRadialGradient(cx, cy - r * 0.3, 4, cx, cy, r);
        g2.addColorStop(0, 'rgba(120,170,255,0.18)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx2d.fillStyle = g2;
        ctx2d.beginPath(); ctx2d.arc(cx, cy, r, 0, Math.PI * 2); ctx2d.fill();
        var start = angleFromTemp(target - cfg.arc) - 90;
        var end = angleFromTemp(target + cfg.arc) - 90;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r, start * Math.PI / 180, end * Math.PI / 180);
        ctx2d.strokeStyle = '#3ddc84';
        ctx2d.lineWidth = level <= 2 ? 14 : level <= 5 ? 9 : 4;
        ctx2d.shadowColor = '#3ddc84';
        ctx2d.shadowBlur = level <= 2 ? 16 : level <= 5 ? 8 : 4;
        ctx2d.lineCap = 'round';
        ctx2d.stroke();
        ctx2d.shadowBlur = 0;
        var t;
        for (t = MIN; t <= MAX; t++) {
          var a = (angleFromTemp(t) - 90) * Math.PI / 180;
          var major = t % 5 === 0;
          ctx2d.beginPath();
          ctx2d.moveTo(cx + Math.cos(a) * (r - (major ? 13 : 7)), cy + Math.sin(a) * (r - (major ? 13 : 7)));
          ctx2d.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          ctx2d.strokeStyle = major ? '#e8f4ff' : 'rgba(232,244,255,0.4)';
          ctx2d.lineWidth = major ? 2.4 : 1;
          ctx2d.stroke();
          if (major) {
            ctx2d.fillStyle = '#e8f4ff';
            ctx2d.font = '600 12px Fredoka, sans-serif';
            ctx2d.textAlign = 'center';
            ctx2d.textBaseline = 'middle';
            var lr = r - 26;
            ctx2d.fillText(String(t), cx + Math.cos(a) * lr, cy + Math.sin(a) * lr);
          }
        }
        if (landedAngle != null) {
          var la = (landedAngle - 90) * Math.PI / 180;
          ctx2d.beginPath();
          ctx2d.arc(cx + Math.cos(la) * (r + 4), cy + Math.sin(la) * (r + 4), 7, 0, Math.PI * 2);
          ctx2d.fillStyle = '#ffd24a'; ctx2d.fill();
          ctx2d.strokeStyle = '#fff'; ctx2d.lineWidth = 2; ctx2d.stroke();
        }
        var ta = (angleFromTemp(target) - 90) * Math.PI / 180;
        ctx2d.beginPath();
        ctx2d.moveTo(cx + Math.cos(ta) * (r - 2), cy + Math.sin(ta) * (r - 2));
        ctx2d.lineTo(cx + Math.cos(ta) * (r + 12), cy + Math.sin(ta) * (r + 12));
        ctx2d.strokeStyle = '#3ddc84'; ctx2d.lineWidth = 3; ctx2d.stroke();
        var fade = 1;
        if (blind && running) fade = Math.max(0, Math.min(1, 1.8 - (performance.now() - runStart) / 1000));
        ctx2d.globalAlpha = fade;
        var na = (angle - 90) * Math.PI / 180;
        ctx2d.beginPath();
        ctx2d.moveTo(cx, cy);
        ctx2d.lineTo(cx + Math.cos(na) * (r - 4), cy + Math.sin(na) * (r - 4));
        ctx2d.strokeStyle = '#A21C37';
        ctx2d.lineWidth = 3;
        ctx2d.lineCap = 'round';
        ctx2d.stroke();
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx2d.fillStyle = '#fff';
        ctx2d.globalAlpha = 1;
        ctx2d.fill();
      }

      function frame(now) {
        if (done) return;
        raf = requestAnimationFrame(frame);
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (running && !Tudi.clock.isPaused()) angle += direction * speed * dt;
        draw();
      }

      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', function (event) {
        event.preventDefault();
        stopNeedle();
      });
      stopBtn.addEventListener('click', stopNeedle);

      container.appendChild(Tudi.ui.el('div', { class: 'stack dial-game' }, [
        goal,
        meta,
        Tudi.ui.el('div', { class: 'thermo-stage' }, [canvas]),
        readout,
        feedback,
        chips,
        stopBtn
      ]));
      ctx2d = canvas.getContext('2d');
      for (var c0 = 0; c0 < cfg.tries; c0++) chips.appendChild(Tudi.ui.el('i', { class: 'thermo-chip' }));
      nextTarget();
      requestAnimationFrame(function () {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      });
      return function () {
        done = true;
        running = false;
        cancelAnimationFrame(raf);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
