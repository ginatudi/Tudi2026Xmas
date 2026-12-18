(function (Tudi) {
  'use strict';

  function starPoly(n, inner) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var outerA = -Math.PI / 2 + i * 2 * Math.PI / n;
      var innerA = outerA + Math.PI / n;
      pts.push({ x: Math.cos(outerA), y: Math.sin(outerA) });
      pts.push({ x: Math.cos(innerA) * inner, y: Math.sin(innerA) * inner });
    }
    return pts;
  }

  function resampleClosed(pts, count) {
    if (pts.length < 2) return [];
    var loop = pts.slice();
    loop.push(pts[0]);
    var lengths = [0];
    var total = 0;
    for (var i = 1; i < loop.length; i++) {
      total += Math.hypot(loop[i].x - loop[i - 1].x, loop[i].y - loop[i - 1].y);
      lengths.push(total);
    }
    if (total < 0.0001) return [];
    var out = [];
    var cursor = 1;
    for (var s = 0; s < count; s++) {
      var dist = (s / count) * total;
      while (cursor < lengths.length - 1 && lengths[cursor] < dist) cursor += 1;
      var span = lengths[cursor] - lengths[cursor - 1] || 1;
      var t = (dist - lengths[cursor - 1]) / span;
      var a = loop[cursor - 1];
      var b = loop[cursor];
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    return out;
  }

  function centroid(pts) {
    var x = 0;
    var y = 0;
    pts.forEach(function (p) { x += p.x; y += p.y; });
    return { x: x / pts.length, y: y / pts.length };
  }

  function normalize(pts) {
    var c = centroid(pts);
    var shifted = pts.map(function (p) { return { x: p.x - c.x, y: p.y - c.y }; });
    var radius = 0;
    shifted.forEach(function (p) { radius += Math.hypot(p.x, p.y); });
    radius = radius / shifted.length || 1;
    return shifted.map(function (p) { return { x: p.x / radius, y: p.y / radius }; });
  }

  function rotate(pts, angle) {
    var c = Math.cos(angle);
    var s = Math.sin(angle);
    return pts.map(function (p) { return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; });
  }

  function mirror(pts) {
    return pts.map(function (p) { return { x: -p.x, y: p.y }; });
  }

  function meanMin(from, to) {
    var sum = 0;
    var peak = 0;
    for (var i = 0; i < from.length; i++) {
      var best = Infinity;
      for (var j = 0; j < to.length; j++) {
        var d = (from[i].x - to[j].x) * (from[i].x - to[j].x) + (from[i].y - to[j].y) * (from[i].y - to[j].y);
        if (d < best) best = d;
      }
      var dist = Math.sqrt(best);
      sum += dist;
      if (dist > peak) peak = dist;
    }
    return { mean: sum / from.length, peak: peak };
  }

  function symmetricDistance(a, b) {
    var ab = meanMin(a, b);
    var ba = meanMin(b, a);
    return {
      chamfer: (ab.mean + ba.mean) / 2,
      hausdorff: Math.max(ab.peak, ba.peak)
    };
  }

  function smooth(pts) {
    var n = pts.length, out = [];
    for (var i = 0; i < n; i++) {
      var a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
      out.push({ x: (a.x + b.x * 2 + c.x) / 4, y: (a.y + b.y * 2 + c.y) / 4 });
    }
    return out;
  }

  // Count the sharp corners of a closed path. Works on the smoothed, resampled outline so
  // shaky fingers do not add fake corners.
  function turns(pts) {
    var n = pts.length, k = 3, delta = [], i;
    if (n < 12) return 0;
    for (i = 0; i < n; i++) {
      var p0 = pts[(i + n - k) % n], p1 = pts[i], p2 = pts[(i + k) % n];
      var a1 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      var a2 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      delta.push(Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))));
    }
    var corners = 0;
    for (i = 0; i < n; i++) {
      if (delta[i] < 0.7) continue;
      var top = true;
      for (var j = -2; j <= 2; j++) if (j && delta[(i + j + n) % n] > delta[i]) top = false;
      if (top) corners += 1;
    }
    return corners;
  }

  function grade(drawn, points, inner) {
    var reference = normalize(resampleClosed(starPoly(points, inner), 72));
    if (drawn.length < 12) return { match: 0, reference: reference, aligned: [], corners: 0 };
    var player = normalize(resampleClosed(drawn.concat([drawn[0]]), 72));
    if (!player.length) return { match: 0, reference: reference, aligned: [], corners: 0 };
    var best = Infinity;
    var bestPts = player;
    var options = [player, mirror(player)];
    options.forEach(function (set) {
      for (var step = 0; step < 36; step++) {
        var spun = rotate(set, step * Math.PI / 18);
        var dist = symmetricDistance(spun, reference);
        var score = dist.chamfer * 0.7 + dist.hausdorff * 0.3;
        if (score < best) {
          best = score;
          bestPts = spun;
        }
      }
    });
    var shape = Math.max(0, Math.min(1, 1 - (best - 0.03) / 0.26));
    var corners = turns(smooth(bestPts));
    var expected = points * 2;
    if (Math.abs(corners - expected) > 4) shape *= 0.72;
    return { match: shape, reference: reference, aligned: bestPts, corners: corners, distance: best };
  }

  Tudi.games.register({
    id: 'star-artist',
    title: 'Star Artist',
    tag: 'action',
    description: 'Study the star, then draw it.',
    icon: '⭐',
    accent: '#F5C518',
    start: function (container, ctx) {
      var params = ctx.params || { points: 5, inner: 0.4, view: 3, guide: 'stay', seconds: 0 };
      var canvas = Tudi.ui.el('canvas', { class: 'star-canvas' });
      var prompt = Tudi.ui.el('p', { class: 'prompt', text: 'Look at this star.' });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var doneBtn = Tudi.ui.el('button', { type: 'button', class: 'btn btn-primary btn-xl', text: 'Done drawing', hidden: true });
      var points = [];
      var drawing = false;
      var phase = 'look';
      var alive = true;
      var startedDraw = 0;
      var timer = null;
      var flashTimer = 0;
      var ctx2d;
      var flashOn = params.guide === 'stay';

      canvas.style.touchAction = 'none';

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

      function poly() {
        return starPoly(params.points, params.inner);
      }

      function drawStar(color, width, alpha) {
        var rect = canvas.getBoundingClientRect();
        var cx = rect.width / 2;
        var cy = rect.height / 2;
        var scale = Math.min(rect.width, rect.height) * 0.36;
        var pts = poly();
        ctx2d.save();
        ctx2d.globalAlpha = alpha;
        ctx2d.beginPath();
        pts.forEach(function (p, index) {
          var x = cx + p.x * scale;
          var y = cy + p.y * scale;
          if (index === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        });
        ctx2d.closePath();
        ctx2d.strokeStyle = color;
        ctx2d.lineWidth = width;
        ctx2d.lineJoin = 'round';
        ctx2d.stroke();
        ctx2d.restore();
      }

      function paint() {
        var rect = canvas.getBoundingClientRect();
        ctx2d.clearRect(0, 0, rect.width, rect.height);
        ctx2d.fillStyle = '#07111d';
        ctx2d.fillRect(0, 0, rect.width, rect.height);
        if (phase === 'look') drawStar('#F5C518', 6, 1);
        else if (phase === 'draw') {
          if (params.guide === 'stay') drawStar('#6fd4ff', 4, 0.28);
          else if (params.guide === 'flash' && flashOn) drawStar('#6fd4ff', 4, 0.4);
          ctx2d.strokeStyle = '#fff';
          ctx2d.lineWidth = 5;
          ctx2d.lineCap = 'round';
          ctx2d.lineJoin = 'round';
          ctx2d.beginPath();
          points.forEach(function (p, index) {
            if (index === 0) ctx2d.moveTo(p.x, p.y);
            else ctx2d.lineTo(p.x, p.y);
          });
          ctx2d.stroke();
        }
      }

      function showResult(result, timeLeft) {
        phase = 'done';
        var rect = canvas.getBoundingClientRect();
        ctx2d.clearRect(0, 0, rect.width, rect.height);
        ctx2d.fillStyle = '#07111d';
        ctx2d.fillRect(0, 0, rect.width, rect.height);
        var cx = rect.width / 2;
        var cy = rect.height / 2;
        var scale = Math.min(rect.width, rect.height) * 0.28;
        function stroke(list, color, width) {
          ctx2d.beginPath();
          list.forEach(function (p, index) {
            var x = cx + p.x * scale;
            var y = cy + p.y * scale;
            if (index === 0) ctx2d.moveTo(x, y);
            else ctx2d.lineTo(x, y);
          });
          ctx2d.closePath();
          ctx2d.strokeStyle = color;
          ctx2d.lineWidth = width;
          ctx2d.lineJoin = 'round';
          ctx2d.lineCap = 'round';
          ctx2d.stroke();
        }
        stroke(result.reference, '#6fd4ff', 12);
        if (result.aligned.length) stroke(result.aligned, '#E82429', 3);
        var pct = Math.round(result.match * 100);
        var line = pct >= 80 ? 'Santa-approved!' : pct >= 55 ? 'A bright star.' : 'The sky can take another try.';
        feedback.textContent = pct + '% match. ' + line;
        prompt.textContent = 'Your line is red. The star is blue.';
        var pack = Tudi.score.pack(700 * result.match, 300 * result.match * timeLeft);
        Tudi.audio.play(pct >= 55 ? 'ok' : 'bad');
        setTimeout(function () { if (alive) ctx.onFinish(pack); }, 900);
      }

      function finishDrawing() {
        if (phase !== 'draw') return;
        phase = 'grade';
        if (timer) timer.stop();
        doneBtn.hidden = true;
        var left = 1;
        if (params.seconds) left = timer ? timer.fractionLeft() : 0;
        else left = Math.max(0, 1 - (Tudi.clock.now() - startedDraw) / 20000);
        showResult(grade(points, params.points, params.inner), left);
      }

      function localPoint(event) {
        resize();
        var rect = canvas.getBoundingClientRect();
        return {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        };
      }

      canvas.addEventListener('pointerdown', function (event) {
        if (phase !== 'draw') return;
        event.preventDefault();
        canvas.setPointerCapture(event.pointerId);
        drawing = true;
        points.push(localPoint(event));
        paint();
      });
      canvas.addEventListener('pointermove', function (event) {
        if (!drawing || phase !== 'draw') return;
        points.push(localPoint(event));
        paint();
      });
      function endDraw() { drawing = false; }
      canvas.addEventListener('pointerup', endDraw);
      canvas.addEventListener('pointercancel', endDraw);
      doneBtn.addEventListener('click', finishDrawing);

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [prompt, canvas, feedback, doneBtn]));
      ctx2d = canvas.getContext('2d');
      requestAnimationFrame(function () {
        resize();
        paint();
      });
      var lookStart = Tudi.clock.now();
      function watch() {
        if (!alive) return;
        paint();
        if (Tudi.clock.now() - lookStart >= params.view * 1000) {
          phase = 'draw';
          prompt.textContent = params.guide === 'none' ? 'Draw it from memory.' : 'Draw the star.';
          doneBtn.hidden = false;
          startedDraw = Tudi.clock.now();
          if (params.seconds && ctx.arm) {
            timer = ctx.arm(params.seconds, finishDrawing);
          }
          if (params.guide === 'flash' || params.guide === 'none') {
            flashOn = false;
            paint();
            flashTimer = setTimeout(function () {
              if (phase !== 'draw') return;
              flashOn = true;
              paint();
              flashTimer = setTimeout(function () {
                flashOn = false;
                if (phase === 'draw') paint();
              }, 450);
            }, 1400);
          }
          paint();
          return;
        }
        requestAnimationFrame(watch);
      }
      requestAnimationFrame(watch);
      return function () {
        alive = false;
        if (timer) timer.stop();
        clearTimeout(flashTimer);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
