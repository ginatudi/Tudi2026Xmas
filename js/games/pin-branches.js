(function (Tudi) {
  'use strict';

  /**
   * Branch list. Add a location by appending an object with a name, address,
   * and real latitude/longitude. The US map places it. The map art is the
   * lower 48 (assets/maps/us.svg) — Alaska and Hawaii are not drawn.
   * Coordinates are from the US Census geocoder.
   */
  var BRANCHES = [
    {
      id: 'pittsburgh',
      name: 'Pittsburgh',
      address: '343 Munson Ave, McKees Rocks, PA 15136',
      lat: 40.47450564003,
      lon: -80.059101222594,
      hint: 'Western Pennsylvania, by Pittsburgh'
    },
    {
      id: 'tampa',
      name: 'Tampa',
      address: '5615 E Adamo Dr, Tampa, FL 33619',
      lat: 27.952137364541,
      lon: -82.391140424177,
      hint: 'Florida, on the Gulf coast'
    }
  ];

  var MAP = 'assets/maps/us.svg';

  function pointsFor(miles, full, zero) {
    if (miles <= full) return 1000;
    if (miles >= zero) return 0;
    return Math.round(1000 * (1 - (miles - full) / (zero - full)));
  }

  function labelFor(miles, full, zero) {
    if (miles <= full) return 'Bullseye';
    if (miles <= full * 2) return 'Very close';
    if (miles < zero) return 'In the neighborhood';
    return 'A bit far';
  }

  Tudi.games.register({
    id: 'pin-branches',
    title: 'Pin the Branches',
    tag: 'brain',
    description: 'Drop a pin where each Tudi branch sits.',
    icon: '📍',
    accent: '#3768A0',
    start: function (container, ctx) {
      if (ctx.params) {
        ctx.difficulty.pinFull = ctx.params.full;
        ctx.difficulty.pinZero = ctx.params.zero;
        ctx.difficulty.pinHint = ctx.params.hint;
        ctx.difficulty.hints = ctx.params.hints;
      }
      var count = BRANCHES.length;
      var timer = ctx.arm(ctx.params ? ctx.params.seconds : 40, function () {});
      var round = Tudi.ui.shuffle(BRANCHES).slice(0, count);
      var step = 0;
      var draft = null;
      var results = [];
      var done = false;

      var stage = Tudi.ui.el('div', { class: 'map-viewport', id: 'map-stage' });
      var world = Tudi.ui.el('div', { class: 'map-world' });
      world.style.aspectRatio = String(Tudi.geo.mapAspect);
      world.appendChild(Tudi.ui.el('img', { src: MAP, alt: 'Map of the contiguous United States' }));
      var pins = Tudi.ui.el('div', { class: 'map-pins' });
      world.appendChild(pins);
      stage.appendChild(world);
      var view = { x: 0, y: 0, s: 1 };
      var pointers = {};
      var gestureMoved = false;
      var pinchDist = 0;
      var MAXZ = 5;
      function clampView() {
        var w = stage.clientWidth, h = stage.clientHeight;
        view.x = Math.max(w - w * view.s, Math.min(0, view.x));
        view.y = Math.max(h - h * view.s, Math.min(0, view.y));
      }
      function zoomAt(cx, cy, ns) {
        var rect = stage.getBoundingClientRect();
        var px = cx - rect.left, py = cy - rect.top;
        ns = Math.max(1, Math.min(MAXZ, ns));
        var ratio = ns / view.s;
        view.x = px - (px - view.x) * ratio;
        view.y = py - (py - view.y) * ratio;
        view.s = ns;
        clampView();
        applyView();
      }
      function applyView() {
        world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.s + ')';
      }
      var prompt = Tudi.ui.el('div', { class: 'pin-status' });
      var actions = Tudi.ui.el('div', { class: 'lock-row' });

      function targetOf(branch) {
        return Tudi.geo.toFraction(branch.lon, branch.lat);
      }

      function renderPins() {
        pins.innerHTML = '';
        var branch = round[step];
        if (ctx.difficulty.pinHint && branch && !results[step]) {
          var spot = targetOf(branch);
          var ring = Tudi.ui.el('div', { class: 'hint-ring' });
          var size = Math.round(stage.clientWidth * ctx.difficulty.pinHint);
          ring.style.width = size + 'px';
          ring.style.height = size + 'px';
          ring.style.left = (spot.x * 100) + '%';
          ring.style.top = (spot.y * 100) + '%';
          pins.appendChild(ring);
        }
        results.forEach(function (result) {
          addPin(result.guess, 'is-player', '');
          addPin(result.target, 'is-target', '');
          addLine(result.guess, result.target);
        });
        if (draft) addPin(draft, 'is-player is-draft', '');
      }

      function addPin(point, className) {
        var pin = Tudi.ui.el('span', { class: 'map-pin ' + className });
        pin.style.left = (point.x * 100) + '%';
        pin.style.top = (point.y * 100) + '%';
        pins.appendChild(pin);
      }

      function addLine(a, b) {
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'map-lines');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', a.x * 100);
        line.setAttribute('y1', a.y * 100);
        line.setAttribute('x2', b.x * 100);
        line.setAttribute('y2', b.y * 100);
        svg.appendChild(line);
        pins.appendChild(svg);
      }

      function showPrompt() {
        prompt.innerHTML = '';
        actions.innerHTML = '';
        if (step >= round.length) {
          var total = 0;
          results.forEach(function (result) { total += result.points; });
          var score = Math.round(total / results.length);
          prompt.appendChild(Tudi.ui.el('p', { class: 'prompt', text: 'Pins are in.' }));
          var list = Tudi.ui.el('ul', { class: 'mile-list' });
          results.forEach(function (result) {
            list.appendChild(Tudi.ui.el('li', {
              text: result.branch.name + ': ' + Math.round(result.miles) + ' miles — ' + result.label
            }));
          });
          prompt.appendChild(list);
          actions.appendChild(Tudi.ui.el('button', {
            type: 'button',
            class: 'btn btn-primary',
            text: 'See my score',
            onClick: function () {
              if (done) return;
              done = true;
              if (timer) timer.stop();
              var ratio = score / 1000;
              var left = timer ? timer.fractionLeft() : 0;
              ctx.onFinish(Tudi.score.fromRatio(ratio, left));
            }
          }));
          renderPins();
          return;
        }

        var branch = round[step];
        prompt.appendChild(Tudi.ui.el('p', {
          class: 'prompt',
          text: 'Pin ' + (step + 1) + ' of ' + round.length + ': ' + branch.name
        }));
        prompt.appendChild(Tudi.ui.el('p', { class: 'fine', text: branch.address }));
        if (ctx.difficulty.hints) {
          prompt.appendChild(Tudi.ui.el('p', { class: 'hint', text: 'Hint: ' + branch.hint }));
        }
        prompt.appendChild(Tudi.ui.el('p', { class: 'fine', text: 'Drag to pan, pinch to zoom, tap to drop the pin.' }));
        var lock = Tudi.ui.el('button', {
          type: 'button',
          class: 'btn btn-primary',
          text: 'Lock in ' + branch.name,
          disabled: !draft
        });
        lock.addEventListener('click', function () {
          if (!draft) return;
          var spot = targetOf(branch);
          var geo = Tudi.geo.fromFraction(draft.x, draft.y);
          var dist = Tudi.geo.miles(geo.lat, geo.lon, branch.lat, branch.lon);
          results.push({
            branch: branch,
            guess: draft,
            target: spot,
            miles: dist,
            points: pointsFor(dist, ctx.difficulty.pinFull, ctx.difficulty.pinZero),
            label: labelFor(dist, ctx.difficulty.pinFull, ctx.difficulty.pinZero)
          });
          draft = null;
          view.x = 0; view.y = 0; view.s = 1;
          applyView();
          step += 1;
          Tudi.audio.play('tap');
          showPrompt();
        });
        actions.appendChild(lock);
        renderPins();
      }

      function placeAt(clientX, clientY) {
        var rect = world.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        draft = {
          x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
          y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
        };
        showPrompt();
      }
      stage.addEventListener('pointerdown', function (event) {
        if (done || step >= round.length) return;
        stage.setPointerCapture(event.pointerId);
        pointers[event.pointerId] = { x: event.clientX, y: event.clientY, sx: event.clientX, sy: event.clientY };
        var ids = Object.keys(pointers);
        gestureMoved = ids.length > 1;
        if (ids.length === 2) {
          var a = pointers[ids[0]];
          var b = pointers[ids[1]];
          pinchDist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        }
      });
      stage.addEventListener('pointermove', function (event) {
        var point = pointers[event.pointerId];
        if (!point) return;
        var ids = Object.keys(pointers);
        if (ids.length >= 2) {
          pointers[event.pointerId].x = event.clientX;
          pointers[event.pointerId].y = event.clientY;
          var a = pointers[ids[0]];
          var b = pointers[ids[1]];
          var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, view.s * (dist / pinchDist));
          pinchDist = dist;
          gestureMoved = true;
          return;
        }
        var dx = event.clientX - point.x;
        var dy = event.clientY - point.y;
        if (Math.hypot(event.clientX - point.sx, event.clientY - point.sy) > 10) {
          gestureMoved = true;
          view.x += dx;
          view.y += dy;
          clampView();
          applyView();
        }
        point.x = event.clientX;
        point.y = event.clientY;
      });
      function endPointer(event) {
        var point = pointers[event.pointerId];
        delete pointers[event.pointerId];
        if (!point) return;
        if (!gestureMoved && Object.keys(pointers).length === 0 && !done && step < round.length) {
          placeAt(event.clientX, event.clientY);
        }
        if (Object.keys(pointers).length === 0) gestureMoved = false;
      }
      stage.addEventListener('wheel', function (event) {
        event.preventDefault();
        zoomAt(event.clientX, event.clientY, view.s * (event.deltaY < 0 ? 1.25 : 0.8));
      }, { passive: false });
      var zoomBox = Tudi.ui.el('div', { class: 'map-zoom' });
      zoomBox.style.cssText = 'position:absolute;top:8px;right:8px;display:flex;flex-direction:column;gap:6px;z-index:5';
      [['+', 1.5, 'Zoom in'], ['\u2212', 1 / 1.5, 'Zoom out']].forEach(function (z) {
        var b = Tudi.ui.el('button', { type: 'button', text: z[0], 'aria-label': z[2] });
        b.style.cssText = 'width:40px;height:40px;border-radius:12px;border:0;font-size:1.5rem;font-weight:800;background:rgba(255,255,255,.92);color:#16314a;box-shadow:0 2px 8px rgba(0,0,0,.3)';
        ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (t) {
          b.addEventListener(t, function (e) { e.stopPropagation(); });
        });
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var r = stage.getBoundingClientRect();
          zoomAt(r.left + r.width / 2, r.top + r.height / 2, view.s * z[1]);
        });
        zoomBox.appendChild(b);
      });
      stage.appendChild(zoomBox);
      stage.addEventListener('pointerup', endPointer);
      stage.addEventListener('pointercancel', endPointer);

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        stage,
        prompt,
        actions
      ]));
      showPrompt();
      window.addEventListener('resize', renderPins);

      return function () {
        window.removeEventListener('resize', renderPins);
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
