(function (Tudi) {
  'use strict';

  function strokesFor(subject, params) {
    var pack = params.rich ? subject.rich : subject.simple;
    var setup = pack.setup || [];
    var tell = pack.tell || [];
    if (params.mislead) return setup.concat(tell);
    return tell.concat(setup);
  }

  function choicesFor(subject, params) {
    var count = params.choices || 3;
    var pool;
    if (params.pictures) {
      pool = Tudi.ui.shuffle(Tudi.sketches.filter(function (item) {
        return item.id !== subject.id && item.group !== subject.group;
      }));
    } else {
      pool = (subject.decoys || []).map(function (name) {
        return { id: 'decoy-' + name, name: name, emoji: '' };
      });
    }
    return Tudi.ui.shuffle([subject].concat(pool.slice(0, Math.max(0, count - 1))));
  }

  Tudi.games.register({
    id: 'sketch-reveal',
    title: 'Sketch Reveal',
    tag: 'brain',
    description: 'A picture sketches itself. Guess it as soon as you know.',
    icon: '✏️',
    accent: '#F5C518',
    start: function (container, ctx) {
      var params = ctx.params || { drawMs: 7000, choices: 3, pictures: true, mislead: false, rich: false, lockMs: 1400 };
      var bank = (Tudi.sketches || []).filter(function (item) {
        return params.rich ? true : true;
      });
      if (params.rich) {
        bank = Tudi.sketches.filter(function (item) { return (item.rich.setup.length + item.rich.tell.length) >= 18; });
      }
      if (!bank.length) bank = Tudi.sketches;
      var seen = [];
      try { seen = JSON.parse(localStorage.getItem('tudi.sketch.seen') || '[]'); } catch (e0) { seen = []; }
      var fresh = bank.filter(function (b) { return seen.indexOf(b.id) < 0; });
      if (fresh.length < 3) { seen = []; fresh = bank; }
      var subject = fresh[Math.floor(Math.random() * fresh.length)];
      seen.push(subject.id);
      try { localStorage.setItem('tudi.sketch.seen', JSON.stringify(seen.slice(-12))); } catch (e1) {}
      var options = choicesFor(subject, params);
      var paths = strokesFor(subject, params);
      var done = false;
      var wrongs = 0;
      var lockedUntil = 0;
      var started = Tudi.clock.now();
      var timer = ctx.countUp ? ctx.countUp(Math.max(12, (params.drawMs || 8000) / 1000)) : null;
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 200 200');
      svg.setAttribute('class', 'sketch-svg');
      var pen = [];
      var CHALK = ['#fff7d6', '#ffd36e', '#9fe3ff', '#ffa8c0', '#b8f5c8'];
      var INK = {
        snowman: ['#ffffff', '#ffd36e'], tree: ['#7bdc8f', '#ffd36e'], cane: ['#ff6b81', '#ffffff'], hat: ['#ff6b81', '#ffffff'],
        house: ['#e0a96d', '#ff9ec0'], stocking: ['#ff6b81', '#ffffff'], wreath: ['#7bdc8f', '#ff6b81'], sleigh: ['#ff6b81', '#ffd36e'],
        reindeer: ['#d9a066', '#ff6b81'], ornament: ['#ff6b81', '#ffd36e'], present: ['#9fe3ff', '#ff6b81'], bell: ['#ffd36e', '#fff7d6'],
        mitten: ['#9fe3ff', '#ffffff'], snowflake: ['#cfeaff', '#ffffff'], candle: ['#fff7d6', '#ffb347'], cocoa: ['#d9a066', '#ffffff'],
        penguin: ['#cfeaff', '#ffb347'], star: ['#ffd36e', '#fff7d6'], thermometer: ['#ff6b81', '#cfeaff'], flame: ['#ffb347', '#ff6b4a'],
        fan: ['#9fe3ff', '#ffffff'], ac: ['#cfeaff', '#9fe3ff'], van: ['#ff6b81', '#ffd36e'], gingerbread: ['#e0a96d', '#ffffff']
      };
      var inks = INK[subject.id] || CHALK;
      paths.forEach(function (d, strokeIndex) {
        var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', inks[strokeIndex % inks.length]);
        path.setAttribute('fill-opacity', '0.28');
        path.__closed = /[Zz]/.test(d) || (d.match(/A/g) || []).length >= 2;
        path.setAttribute('stroke-width', params.rich ? '3.2' : '4.5');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(path);
        pen.push(path);
      });

      var nib = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      nib.setAttribute('class', 'sketch-nib');
      nib.innerHTML = '<circle r="7" fill="#fff" opacity="0.25"/><path d="M0 0l9-4 22-22 6 6-22 22z" fill="#F5C518" stroke="#b97a00" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 0l3-8 5 5z" fill="#f6d9b0"/><path d="M27-27l5-5 6 6-5 5z" fill="#ff5a5e"/>';
      svg.appendChild(nib);
      var stage = Tudi.ui.el('div', { class: 'sketch-stage sketch-board' });
      var badge = Tudi.ui.el('div', { class: 'sketch-solved', 'aria-hidden': 'true', text: subject.emoji || '' });
      stage.appendChild(svg);
      stage.appendChild(badge);
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var meterFill = Tudi.ui.el('i', { class: 'sk-meter-fill' });
      var meterText = Tudi.ui.el('b', { class: 'sk-meter-text', text: '1000 pts' });
      var meter = Tudi.ui.el('div', { class: 'sk-meter' }, [meterFill, meterText]);
      function updateMeter(p) {
        var worth = Math.max(0, 700 - wrongs * 250) + Math.round(300 * Math.max(0, 1 - p));
        meterFill.style.width = Math.max(4, Math.min(100, worth / 10)) + '%';
        meterText.textContent = 'Guess now: ' + worth + ' pts';
      }
      var list = Tudi.ui.el('div', { class: params.pictures ? 'choice-list choice-pics' : 'choice-list' });
      var lengths = [];

      function progress() {
        var total = 0;
        var drawn = 0;
        var head = null;
        var elapsed = Math.max(0, Tudi.clock.now() - started);
        var budget = Math.min(1, elapsed / params.drawMs);
        var sum = 0;
        lengths.forEach(function (len) { sum += len; });
        var target = budget * sum;
        var acc = 0;
        pen.forEach(function (path, index) {
          var len = lengths[index] || 1;
          var local = target - acc;
          var show = Math.max(0, Math.min(len, local));
          path.style.strokeDasharray = String(len);
          path.style.strokeDashoffset = String(len - show);
          if (path.__closed) path.setAttribute('fill', show >= len - 0.5 ? path.getAttribute('stroke') : 'none');
          if (show > 0 && show < len) {
            try { head = path.getPointAtLength(show); } catch (err) { head = null; }
          }
          acc += len;
          total += len;
          drawn += show;
        });
        if (head && !done) {
          nib.setAttribute('transform', 'translate(' + head.x.toFixed(1) + ' ' + head.y.toFixed(1) + ')');
          nib.style.opacity = '1';
        } else nib.style.opacity = '0';
        var frac = total ? drawn / total : budget;
        if (!done) updateMeter(frac);
        return frac;
      }

      function frame() {
        if (done) return;
        progress();
        if (Tudi.clock.now() - started < params.drawMs) requestAnimationFrame(frame);
        else if (!done) progress();
      }

      function finish(correct, amount) {
        if (done) return;
        done = true;
        pen.forEach(function (path, index) {
          var len = lengths[index] || 1;
          path.style.strokeDasharray = String(len);
          path.style.strokeDashoffset = '0';
        });
        var buttons = list.querySelectorAll('button');
        for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
        var accuracy = 0;
        var speed = 0;
        if (correct) {
          accuracy = Math.max(0, 700 - wrongs * 250);
          var left = timer ? timer.fractionLeft() : Math.max(0, 1 - amount);
          speed = Math.round(300 * left * (accuracy / 700));
        }
        if (timer) timer.stop();
        nib.style.opacity = '0';
        stage.classList.add('is-solved');
        feedback.textContent = correct ? 'Yes — ' + subject.name + '.' : 'It is a ' + subject.name + '.';
        Tudi.audio.play(correct ? 'ok' : 'bad');
        var pack = Tudi.score.pack(accuracy, speed);
        pack.timeMs = timer && timer.elapsed ? timer.elapsed() : 0;
        setTimeout(function () { ctx.onFinish(pack); }, 700);
      }

      options.forEach(function (option) {
        var button = Tudi.ui.el('button', {
          type: 'button',
          class: params.pictures ? 'choice choice-pic sketch-emoji' : 'choice',
          'aria-label': option.name
        });
        if (params.pictures) {
          button.innerHTML = '<span class="sketch-emoji-mark">' + option.emoji + '</span>' +
            (params.labels === false || params.support === 'only' ? '' : '<span>' + option.name + '</span>');
        }
        else button.textContent = option.name;
        button.addEventListener('click', function () {
          if (done || Tudi.clock.now() < lockedUntil) return;
          var right = option.id === subject.id;
          if (!right) {
            wrongs += 1;
            button.classList.add('is-wrong');
            Tudi.audio.play('bad');
            if (wrongs >= 2) {
              finish(false, progress());
              return;
            }
            feedback.textContent = 'Not yet.';
            lockedUntil = Tudi.clock.now() + params.lockMs;
            var buttons = list.querySelectorAll('button');
            for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
            setTimeout(function () {
              if (done) return;
              feedback.textContent = '';
              for (var n = 0; n < buttons.length; n++) {
                if (!buttons[n].classList.contains('is-wrong')) buttons[n].disabled = false;
              }
            }, params.lockMs);
            return;
          }
          button.classList.add('is-correct');
          finish(true, progress());
        });
        list.appendChild(button);
      });

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: params.pictures ? 'Tap it as soon as you know.' : 'Name it as soon as you know.' }),
        meter,
        stage,
        list,
        feedback
      ]));
      requestAnimationFrame(function () {
        pen.forEach(function (path) {
          var len = 80;
          try { len = path.getTotalLength() || 80; } catch (err) { len = 80; }
          lengths.push(len);
          path.style.strokeDasharray = String(len);
          path.style.strokeDashoffset = String(len);
        });
        frame();
      });
      return function () { done = true; };
    }
  });
})(window.Tudi = window.Tudi || {});
