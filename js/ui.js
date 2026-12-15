(function (Tudi) {
  'use strict';

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (key) {
      var value = attrs[key];
      if (value == null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.indexOf('on') === 0 && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else node.setAttribute(key, value === true ? '' : value);
    });
    (children || []).forEach(function (child) {
      if (child == null || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function formatScore(n) {
    return Math.round(Number(n) || 0).toLocaleString();
  }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function todo(text) {
    return el('p', { class: 'todo-note', text: text });
  }

  function cssHex(name, fallback) {
    var value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value.toUpperCase() : fallback;
  }

  var clockSkew = 0;
  var hiddenAt = 0;

  function clockNow() {
    var extra = hiddenAt ? Date.now() - hiddenAt : 0;
    return Date.now() - clockSkew - extra;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      hiddenAt = Date.now();
      document.body.classList.add('is-paused');
    } else if (hiddenAt) {
      clockSkew += Date.now() - hiddenAt;
      hiddenAt = 0;
      document.body.classList.remove('is-paused');
    }
  });

  function startTimer(fillEl, ms, onDone) {
    var elapsed = 0;
    var last = performance.now();
    var stopped = false;
    var fired = false;
    var frame = 0;
    function tick(now) {
      if (stopped) return;
      var paused = document.hidden || document.body.classList.contains('is-paused');
      if (!paused) elapsed += Math.min(80, now - last);
      last = now;
      var left = Math.max(0, 1 - elapsed / ms);
      if (fillEl) fillEl.style.transform = 'scaleX(' + left + ')';
      if (elapsed >= ms && !fired) {
        fired = true;
        onDone();
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return {
      stop: function () {
        stopped = true;
        cancelAnimationFrame(frame);
      },
      fractionLeft: function () {
        return Math.max(0, 1 - elapsed / ms);
      }
    };
  }

  function startCountUp(onTick) {
    var elapsed = 0;
    var last = performance.now();
    var stopped = false;
    var frame = 0;
    function tick(now) {
      if (stopped) return;
      var paused = document.hidden || document.body.classList.contains('is-paused');
      if (!paused) elapsed += Math.min(80, now - last);
      last = now;
      if (onTick) onTick(elapsed);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return {
      stop: function () {
        stopped = true;
        cancelAnimationFrame(frame);
      },
      elapsed: function () { return elapsed; },
      fractionLeft: function (parMs) {
        parMs = parMs || 45000;
        return Math.max(0, 1 - elapsed / parMs);
      }
    };
  }

  function modal(opts) {
    return new Promise(function (resolve) {
      var root = document.getElementById('modal-root');
      var previous = document.activeElement;
      var settled = false;
      function close(value) {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKey);
        document.body.classList.remove('modal-open');
        root.innerHTML = '';
        if (previous && previous.focus) previous.focus();
        resolve(value);
      }
      function onKey(event) {
        if (event.key === 'Escape') close(false);
      }
      document.addEventListener('keydown', onKey);
      document.body.classList.add('modal-open');

      var dialog = el('div', {
        class: 'modal' + (opts.wide ? ' modal-wide' : ''),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': opts.title
      });
      dialog.appendChild(el('h2', { class: 'modal-title', text: opts.title }));
      if (typeof opts.body === 'string') dialog.appendChild(el('p', { text: opts.body }));
      else if (opts.body) dialog.appendChild(opts.body);
      var actions = el('div', { class: 'modal-actions' });
      if (opts.cancelLabel !== null) {
        actions.appendChild(el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          text: opts.cancelLabel || 'Cancel',
          onClick: function () { close(false); }
        }));
      }
      var confirmBtn = el('button', {
        type: 'button',
        class: 'btn btn-primary modal-confirm',
        text: opts.confirmLabel || 'OK',
        onClick: function () { close(true); }
      });
      actions.appendChild(confirmBtn);
      dialog.appendChild(actions);

      var back = el('div', { class: 'modal-back' }, [dialog]);
      back.addEventListener('click', function (event) {
        if (event.target === back) close(false);
      });
      root.appendChild(back);
      confirmBtn.focus();
    });
  }

  Tudi.clock = {
    now: clockNow,
    isPaused: function () {
      return document.hidden || document.body.classList.contains('is-paused');
    }
  };

  Tudi.ui = {
    el: el,
    formatScore: formatScore,
    shuffle: shuffle,
    prefersReducedMotion: prefersReducedMotion,
    todo: todo,
    cssHex: cssHex,
    startTimer: startTimer,
    startCountUp: startCountUp,
    modal: modal
  };
})(window.Tudi = window.Tudi || {});
