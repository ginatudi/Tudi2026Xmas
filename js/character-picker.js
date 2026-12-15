(function (Tudi) {
  'use strict';

  /**
   * Character editor. The preview stays pinned at the top. Each feature has its
   * own tab (Character, Skin, Hair, Color, Eyes, Brows, Mouth, Beard, Glasses,
   * Hat, Scene) and each tab shows picture tiles of that one feature, so you
   * see the real result before you choose. Photos are never used.
   */
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function ids(list) { return list.map(function (item) { return item.id; }); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  var SKIN_NAMES = { ffdbb4: 'Fair', edb98a: 'Peach', f8d25c: 'Gold', fd9841: 'Amber', d08b5b: 'Tan', ae5d29: 'Bronze', '8d5524': 'Brown', '614335': 'Deep' };

  function mountPicker(container, initial, onChange) {
    var opt = Tudi.avatar.options;
    var current = Tudi.avatar.normalize(initial);
    current.photo = '';
    container.innerHTML = '';
    container.classList.add('char-picker');

    // ---- pinned preview ----
    var preview = document.createElement('div');
    preview.className = 'avatar-frame avatar-frame-lg avatar-live char-preview';
    var nameLine = document.createElement('p');
    nameLine.className = 'char-name';
    var sub = document.createElement('p');
    sub.className = 'char-sub';
    sub.textContent = 'Tap a tab, tap a picture.';
    var shuffle = document.createElement('button');
    shuffle.type = 'button';
    shuffle.className = 'btn btn-ghost btn-small';
    shuffle.textContent = '🎲 Shuffle face';
    var surprise = document.createElement('button');
    surprise.type = 'button';
    surprise.className = 'btn btn-ghost btn-small';
    surprise.textContent = '✨ Surprise me';
    var head = document.createElement('div');
    head.className = 'char-head';
    var headCol = document.createElement('div');
    headCol.className = 'char-head-col';
    var genderRow = document.createElement('div');
    genderRow.className = 'char-gender';
    var gBtns = {};
    [['boy', '👦 Boy'], ['girl', '👧 Girl']].forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'char-gbtn';
      b.textContent = g[1];
      b.addEventListener('click', function () {
        if (current.gender === g[0]) return;
        current.gender = g[0];
        var list = Tudi.avatar.options.hairFor(current.gender);
        var allowed = ids(list);
        if (allowed.indexOf(current.hair) < 0) current.hair = list.filter(function (h) { return h.g !== 'x'; })[0].id;
        Tudi.audio.play('tap');
        paintPreview();
        paintPane();
      });
      genderRow.appendChild(b);
      gBtns[g[0]] = b;
    });
    function markGender() { Object.keys(gBtns).forEach(function (k) { gBtns[k].classList.toggle('is-on', current.gender === k); }); }
    [nameLine, genderRow, sub, shuffle, surprise].forEach(function (n) { headCol.appendChild(n); });
    head.appendChild(preview);
    head.appendChild(headCol);
    container.appendChild(head);

    var tabBar = document.createElement('div');
    tabBar.className = 'char-tabs';
    tabBar.setAttribute('role', 'tablist');
    container.appendChild(tabBar);
    var pane = document.createElement('div');
    pane.className = 'char-pane';
    container.appendChild(pane);

    var tabs = [
      { id: 'who', label: 'Character', build: buildWho },
      { id: 'skin', label: 'Skin', build: function () { swatches('skin', opt.skins, SKIN_NAMES); } },
      { id: 'hair', label: 'Hair', build: function () { thumbs('hair', opt.hairFor(current.gender), true); } },
      { id: 'hairColor', label: 'Hair color', build: function () { swatches('hairColor', opt.hairColors); } },
      { id: 'eyes', label: 'Eyes', build: function () { thumbs('eyes', opt.eyes, true); } },
      { id: 'brows', label: 'Brows', build: function () { thumbs('brows', opt.brows, true); } },
      { id: 'mouth', label: 'Mouth', build: function () { thumbs('mouth', opt.mouths, true); } },
      { id: 'glasses', label: 'Glasses', build: function () { thumbs('glasses', opt.glasses, true); } },
      { id: 'hat', label: 'Hat', build: function () { thumbs('hat', opt.hats, true); } },
      { id: 'backdrop', label: 'Scene', build: buildScene }
    ];
    var active = 'who';
    var tabEls = {};
    tabs.forEach(function (tab) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'char-tab';
      b.setAttribute('role', 'tab');
      b.textContent = tab.label;
      b.addEventListener('click', function () { active = tab.id; Tudi.audio.play('tap'); paintPane(); markTabs(); });
      tabBar.appendChild(b);
      tabEls[tab.id] = b;
    });
    function markTabs() {
      tabs.forEach(function (tab) {
        tabEls[tab.id].classList.toggle('is-on', tab.id === active);
        tabEls[tab.id].setAttribute('aria-selected', tab.id === active ? 'true' : 'false');
      });
      var on = tabEls[active];
      if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    }

    function choose(key, value) {
      current[key] = value;
      Tudi.audio.play('tap');
      paintPreview();
      markSelected();
    }

    function tile(key, value, labelText, art) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'char-opt';
      b.setAttribute('data-key', key);
      b.setAttribute('data-value', value);
      b.setAttribute('aria-label', labelText);
      b.appendChild(art);
      var cap = document.createElement('span');
      cap.textContent = labelText;
      b.appendChild(cap);
      b.addEventListener('click', function () { choose(key, value); });
      return b;
    }
    function grid() {
      var g = document.createElement('div');
      g.className = 'char-opts';
      pane.appendChild(g);
      return g;
    }
    function thumbs(key, list) {
      var g = grid();
      list.forEach(function (item) {
        var art = document.createElement('div');
        art.className = 'char-thumb';
        var view = copy(current);
        view.costume = 'avatar';
        view[key] = item.id;
        view.photo = '';
        if (key !== 'hat' && key !== 'glasses') view.hat = 'none';
        art.innerHTML = Tudi.avatar.render(view);
        g.appendChild(tile(key, item.id, item.label, art));
      });
    }
    function swatches(key, list, names) {
      var g = grid();
      g.classList.add('is-swatches');
      list.forEach(function (value) {
        var art = document.createElement('div');
        art.className = 'char-swatch';
        art.style.background = '#' + value;
        g.appendChild(tile(key, value, (names && names[value]) || '', art));
      });
    }
    function buildWho() {
      var g = grid();
      g.classList.add('is-who');
      Tudi.cast.list().forEach(function (item) {
        var art = document.createElement('div');
        art.className = 'char-art';
        var view = copy(current);
        view.costume = item.id;
        g.appendChild(tile('costume', item.id, item.id === 'avatar' ? 'Just me' : item.name, art));
        setTimeout(function () { Tudi.cast.mount(art, view, 'idle', { self: false }); }, 0);
      });
    }
    function buildScene() {
      var g = grid();
      g.classList.add('is-who');
      opt.backdrops.forEach(function (item) {
        var art = document.createElement('div');
        art.className = 'char-art';
        var view = copy(current);
        view.backdrop = item.id;
        g.appendChild(tile('backdrop', item.id, item.label, art));
        setTimeout(function () { Tudi.cast.mount(art, view, 'idle', { self: false }); }, 0);
      });
    }

    function markSelected() {
      var els = pane.querySelectorAll('.char-opt');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var on = current[el.getAttribute('data-key')] === el.getAttribute('data-value');
        el.classList.toggle('is-on', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    function paintPane() {
      pane.innerHTML = '';
      pane.scrollTop = 0;
      tabs.filter(function (t) { return t.id === active; })[0].build();
      markSelected();
    }
    function paintPreview() {
      current = Tudi.avatar.normalize(current);
      current.photo = '';
      Tudi.cast.mount(preview, current, 'idle');
      markGender();
      var names = Tudi.cast.list().filter(function (c) { return c.id === current.costume; })[0];
      nameLine.textContent = current.costume === 'avatar' ? 'Just you' : (names ? names.name : '');
      if (onChange) onChange(current);
    }

    shuffle.addEventListener('click', function () {
      current.hair = pick(ids(opt.hairFor(current.gender)));
      current.eyes = pick(ids(opt.eyes));
      current.brows = pick(ids(opt.brows));
      current.mouth = pick(ids(opt.mouths));
      current.facialHair = 'none';
      current.glasses = Math.random() < 0.7 ? 'none' : pick(ids(opt.glasses));
      Tudi.audio.play('tap');
      paintPreview();
      paintPane();
    });
    surprise.addEventListener('click', function () {
      current = Tudi.avatar.surprise(current);
      current.photo = '';
      Tudi.audio.play('ok');
      paintPreview();
      paintPane();
    });

    paintPreview();
    markTabs();
    paintPane();
    return { getValue: function () { return Tudi.avatar.normalize(current); } };
  }

  Tudi.avatar.mountPicker = mountPicker;
})(window.Tudi = window.Tudi || {});
