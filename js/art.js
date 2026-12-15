(function (Tudi) {
  'use strict';

  /**
   * Shared art kit: shaded, glossy icons used on the hub, in Memory Match and in
   * the trivia pictures. Icons are inline SVG (viewBox 0 0 64 64) that point at
   * one shared set of gradients added to the page once.
   */
  var DEFS =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    grad('aRed', '#ff7a7a', '#b3122b') + grad('aGreen', '#6df0a6', '#0f7d45') + grad('aGold', '#fff3b0', '#e89b00') +
    grad('aBlue', '#a9ddff', '#2c68c9') + grad('aWhite', '#ffffff', '#c9dff2') + grad('aBrown', '#e3ab6f', '#855428') +
    grad('aSilver', '#f4f8fc', '#8d9db0') + grad('aPurple', '#d9b8ff', '#6d3fc4') + grad('aNavy', '#4d6fa6', '#16294a') +
    '<pattern id="aStripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#d6203a"/></pattern>' +
    '<filter id="aSoft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#000" flood-opacity="0.35"/></filter>' +
    '</defs></svg>';

  function grad(id, a, b) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
  }

  var SHINE = '<ellipse cx="22" cy="18" rx="7" ry="3.2" fill="#fff" opacity="0.55" transform="rotate(-30 22 18)"/>';

  var ICONS = {
    cane: '<path d="M24 56V24a12 12 0 0 1 24 0" fill="none" stroke="#7a0f22" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M24 56V24a12 12 0 0 1 24 0" fill="none" stroke="url(#aStripe)" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M21 52V24a15 15 0 0 1 12-14.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>',
    gift: '<rect x="9" y="26" width="46" height="30" rx="4" fill="url(#aRed)"/><rect x="6" y="18" width="52" height="12" rx="3" fill="url(#aRed)"/>' +
      '<rect x="28" y="18" width="8" height="38" fill="url(#aGold)"/><path d="M32 18c-8-12-18-8-12 0zM32 18c8-12 18-8 12 0z" fill="url(#aGold)"/>' +
      '<rect x="9" y="26" width="46" height="5" fill="#000" opacity="0.14"/><rect x="11" y="20" width="14" height="3" rx="1.5" fill="#fff" opacity="0.45"/>',
    ornament: '<rect x="27" y="4" width="10" height="8" rx="2" fill="url(#aGold)"/><path d="M32 4v-1" stroke="#c98a00" stroke-width="2"/>' +
      '<circle cx="32" cy="36" r="22" fill="url(#aRed)"/><path d="M12 32q20 8 40 0" fill="none" stroke="url(#aGold)" stroke-width="3"/>' +
      '<path d="M13 41q19 8 38 0" fill="none" stroke="url(#aGold)" stroke-width="3"/>' +
      '<ellipse cx="24" cy="24" rx="6" ry="9" fill="#fff" opacity="0.5" transform="rotate(35 24 24)"/>',
    snowflake: '<g stroke="url(#aBlue)" stroke-width="4" stroke-linecap="round" fill="none"><path d="M32 6v52M9.5 19l45 26M54.5 19l-45 26"/>' +
      '<path d="M26 11l6 5 6-5M26 53l6-5 6 5M7 29l8-1-1-8M57 35l-8 1 1 8M57 29l-8-1 1-8M7 35l8 1-1 8" stroke-width="3"/></g>' +
      '<circle cx="32" cy="32" r="4.5" fill="#fff"/>',
    star: '<path d="M32 4l8.3 17.4 19 2.5-13.9 13.2 3.5 18.9L32 46.8 15.1 56l3.5-18.9L4.7 23.9l19-2.5z" fill="url(#aGold)" stroke="#d98900" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M32 11l5 11 8 1-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>',
    bell: '<path d="M32 6a4 4 0 0 1 4 4v1.5c8 2 12 9 12 18v11l6 6H10l6-6V29c0-9 4-16 12-18V10a4 4 0 0 1 4-4z" fill="url(#aGold)" stroke="#d98900" stroke-width="2"/>' +
      '<ellipse cx="32" cy="53" rx="6" ry="5" fill="url(#aRed)"/><path d="M22 20q-4 8-3 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.6"/>',
    tree: '<path d="M32 4l16 18H38l14 16H12l14-16H16z" fill="url(#aGreen)"/><path d="M32 22l20 22H12z" fill="url(#aGreen)" opacity="0.8"/>' +
      '<path d="M32 34l22 22H10z" fill="url(#aGreen)"/><rect x="28" y="54" width="8" height="7" rx="1.5" fill="url(#aBrown)"/>' +
      '<circle cx="26" cy="30" r="2.6" fill="#ff5a5e"/><circle cx="38" cy="44" r="2.6" fill="#F5C518"/><circle cx="24" cy="50" r="2.6" fill="#6fd4ff"/>' +
      '<path d="M32 0l2 4 4 .5-3 3 .8 4.2-3.8-2-3.8 2 .8-4.2-3-3 4-.5z" fill="url(#aGold)"/>',
    hat: '<path d="M9 46C9 22 24 8 42 9c8 1 13 7 12 14-1 5-5 6-5 11 0 4 3 8 7 12z" fill="url(#aRed)"/>' +
      '<circle cx="53" cy="21" r="7" fill="url(#aWhite)"/><rect x="5" y="41" width="52" height="14" rx="7" fill="url(#aWhite)"/>' +
      '<path d="M17 36q4-16 18-22" fill="none" stroke="#fff" stroke-width="3" opacity="0.45" stroke-linecap="round"/>',
    thermo: '<rect x="25" y="6" width="14" height="38" rx="7" fill="url(#aWhite)" stroke="#8d9db0" stroke-width="2"/>' +
      '<circle cx="32" cy="48" r="11" fill="url(#aRed)" stroke="#8d9db0" stroke-width="2"/><rect x="29.5" y="20" width="5" height="28" rx="2.5" fill="#d6203a"/>' +
      '<path d="M44 14h8M44 22h6M44 30h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>',
    wrench: '<path d="M44 6a14 14 0 0 0-12 20L8 50a5 5 0 0 0 7 7l24-24a14 14 0 0 0 19-13l-9 8-8-3-3-8 8-9z" fill="url(#aSilver)" stroke="#6f7f93" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="12" cy="53" r="2" fill="#6f7f93"/>',
    fan: '<circle cx="32" cy="32" r="26" fill="url(#aNavy)" stroke="#9fd4ff" stroke-width="2"/>' +
      '<g fill="url(#aBlue)" stroke="#e8f6ff" stroke-width="1.2"><path d="M32 30c-10-3-10-20 0-24 8 5 8 16 0 24z"/><path d="M34 32c3-10 20-10 24 0-5 8-16 8-24 0z"/>' +
      '<path d="M32 34c10 3 10 20 0 24-8-5-8-16 0-24z"/><path d="M30 32c-3 10-20 10-24 0 5-8 16-8 24 0z"/></g><circle cx="32" cy="32" r="5" fill="url(#aGold)"/>',
    duct: '<rect x="4" y="18" width="56" height="28" rx="4" fill="url(#aSilver)" stroke="#6f7f93" stroke-width="2"/>' +
      '<path d="M18 18v28M32 18v28M46 18v28" stroke="#6f7f93" stroke-width="2"/><path d="M8 26h48M8 38h48" stroke="#fff" stroke-width="2" opacity="0.6"/>' +
      '<path d="M54 12q6 4 6 10" fill="none" stroke="#9fd4ff" stroke-width="3" stroke-linecap="round"/>',
    house: '<path d="M6 30L32 8l26 22z" fill="url(#aRed)"/><rect x="12" y="30" width="40" height="26" fill="url(#aBlue)"/>' +
      '<rect x="27" y="38" width="10" height="18" rx="2" fill="url(#aGold)"/><rect x="16" y="36" width="8" height="8" fill="#fff" opacity="0.7"/><rect x="40" y="36" width="8" height="8" fill="#fff" opacity="0.7"/>',
    pin: '<path d="M32 60S12 38 12 24a20 20 0 0 1 40 0c0 14-20 36-20 36z" fill="url(#aRed)" stroke="#8a0f22" stroke-width="2"/>' +
      '<circle cx="32" cy="24" r="8" fill="#fff"/><ellipse cx="22" cy="14" rx="4" ry="7" fill="#fff" opacity="0.4" transform="rotate(30 22 14)"/>',
    pencil: '<path d="M10 54l4-14L44 10l10 10-30 30z" fill="url(#aGold)" stroke="#d98900" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M44 10l6-6 10 10-6 6z" fill="url(#aRed)"/><path d="M10 54l4-14 10 10z" fill="#f6d9b0"/><path d="M10 54l2-7 5 5z" fill="#3a2a22"/>',
    question: '<circle cx="32" cy="32" r="27" fill="url(#aBlue)" stroke="#e8f6ff" stroke-width="2.5"/>' +
      '<path d="M22 25c0-6 4-10 10-10s10 4 10 9c0 7-9 7-9 14" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><circle cx="33" cy="48" r="3.6" fill="#fff"/>',
    plug: '<path d="M24 4v14M40 4v14" stroke="url(#aSilver)" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="14" y="16" width="36" height="22" rx="8" fill="url(#aRed)"/><path d="M32 38v10q0 10 14 10" fill="none" stroke="#2a3447" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="18" y="19" width="14" height="4" rx="2" fill="#fff" opacity="0.5"/>',
    truck: '<rect x="4" y="18" width="34" height="24" rx="3" fill="url(#aWhite)" stroke="#8d9db0" stroke-width="2"/>' +
      '<path d="M38 26h12l8 10v6H38z" fill="url(#aRed)"/><rect x="43" y="28" width="9" height="7" rx="1.5" fill="#bfe6ff"/>' +
      '<circle cx="16" cy="46" r="7" fill="#243044"/><circle cx="16" cy="46" r="3" fill="#cfd8e3"/><circle cx="48" cy="46" r="7" fill="#243044"/><circle cx="48" cy="46" r="3" fill="#cfd8e3"/>' +
      '<rect x="9" y="22" width="22" height="6" rx="2" fill="url(#aRed)"/>',
    magnifier: '<circle cx="26" cy="26" r="17" fill="#bfe6ff" fill-opacity="0.5" stroke="url(#aGold)" stroke-width="6"/>' +
      '<path d="M39 39l18 18" stroke="url(#aBrown)" stroke-width="8" stroke-linecap="round"/><path d="M16 22a11 11 0 0 1 9-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>',
    puzzle: '<path d="M8 20h14a6 6 0 1 1 12 0h14v14a6 6 0 1 0 0 12v14H34a6 6 0 1 0-12 0H8V46a6 6 0 1 0 0-12z" fill="url(#aGreen)" stroke="#0b6a39" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M14 26h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>',
    box: '<path d="M6 20L32 8l26 12v28L32 60 6 48z" fill="url(#aBrown)" stroke="#6a4420" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M6 20l26 12 26-12M32 32v28" fill="none" stroke="#6a4420" stroke-width="2"/><rect x="36" y="38" width="16" height="10" rx="2" fill="#fff8ea" transform="rotate(-8 44 43)"/>' +
      '<rect x="39" y="40" width="10" height="3" fill="#4C8DFF" transform="rotate(-8 44 43)"/>',
    jar: '<rect x="20" y="4" width="24" height="9" rx="3" fill="url(#aRed)"/><path d="M16 14h32l4 8v28q0 10-20 10T12 50V22z" fill="#d9f1ff" fill-opacity="0.65" stroke="#9fd4ff" stroke-width="2.5"/>' +
      '<circle cx="24" cy="46" r="6" fill="url(#aRed)"/><circle cx="38" cy="48" r="6" fill="url(#aGreen)"/><circle cx="30" cy="36" r="6" fill="url(#aGold)"/><circle cx="42" cy="36" r="5" fill="url(#aBlue)"/>' +
      '<path d="M18 24v20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>',
    gremlin: '<ellipse cx="32" cy="38" rx="24" ry="22" fill="#1f242d"/><ellipse cx="26" cy="28" rx="10" ry="7" fill="#6b7280" opacity="0.5"/>' +
      '<circle cx="23" cy="36" r="7" fill="#fff"/><circle cx="41" cy="36" r="7" fill="#fff"/><circle cx="25" cy="37" r="3.4" fill="#12203a"/><circle cx="39" cy="37" r="3.4" fill="#12203a"/>' +
      '<path d="M14 26l12 6M50 26l-12 6" stroke="#12203a" stroke-width="3.5" stroke-linecap="round"/><path d="M22 50q10 6 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 18l-3-10 9 6M46 18l3-10-9 6" fill="#1f242d"/>',
    letters: '<rect x="6" y="14" width="26" height="28" rx="5" fill="url(#aGold)" stroke="#d98900" stroke-width="2"/><text x="19" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#7a4a00" font-family="Fredoka,sans-serif">A</text>' +
      '<rect x="32" y="22" width="26" height="28" rx="5" fill="url(#aBlue)" stroke="#e8f6ff" stroke-width="2"/><text x="45" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Fredoka,sans-serif">Z</text>',
    snake: '<path d="M10 50c0-12 14-8 20-16s-6-18 8-20 16 10 14 20" fill="none" stroke="#7a0f22" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M10 50c0-12 14-8 20-16s-6-18 8-20 16 10 14 20" fill="none" stroke="url(#aStripe)" stroke-width="8" stroke-linecap="round"/><circle cx="52" cy="22" r="2.6" fill="#fff"/>',
    connect: '<rect x="4" y="10" width="56" height="46" rx="8" fill="url(#aBlue)" stroke="#e8f6ff" stroke-width="2"/>' +
      '<circle cx="16" cy="22" r="6" fill="#0d2742"/><circle cx="32" cy="22" r="6" fill="#0d2742"/><circle cx="48" cy="22" r="6" fill="#0d2742"/>' +
      '<circle cx="16" cy="44" r="6" fill="url(#aRed)"/><circle cx="32" cy="44" r="6" fill="url(#aGold)"/><circle cx="48" cy="44" r="6" fill="url(#aRed)"/><circle cx="32" cy="33" r="6" fill="url(#aRed)"/><circle cx="16" cy="33" r="6" fill="url(#aGold)"/><circle cx="48" cy="33" r="6" fill="#0d2742"/>',
    eye: '<path d="M3 32q29-34 58 0-29 34-58 0z" fill="#fff" stroke="#6f7f93" stroke-width="2.5"/><circle cx="32" cy="32" r="12" fill="url(#aBlue)"/>' +
      '<circle cx="32" cy="32" r="5.5" fill="#12203a"/><circle cx="27" cy="27" r="3" fill="#fff"/>'
  };

  var GAME_ICON = {
    'guess-santa': 'hat', 'pin-branches': 'pin', 'sketch-reveal': 'pencil', thermostat: 'thermo', 'duct-maze': 'duct',
    trivia: 'question', memory: 'ornament', snowflakes: 'snowflake', 'wire-up': 'plug', 'whats-missing': 'gift',
    'star-artist': 'star', 'truck-jam': 'truck', 'spot-difference': 'eye', 'square-up': 'puzzle', 'picture-groups': 'bell',
    whodunit: 'magnifier', 'avatar-dash': 'cane', 'filter-swap': 'box', 'roof-hoist': 'box', 'candy-jar': 'jar', 'guess-office': 'house', 'whack-gremlin': 'gremlin', 'word-scramble': 'letters', 'cane-snake': 'snake', 'connect-four': 'connect'
  };

  // Rich colors behind each tile so the hub reads as a shelf of ornaments.
  var TILE = {
    hat: ['#ff7a7a', '#a4142b'], pin: ['#ff9aa8', '#b3122b'], pencil: ['#ffe58a', '#e0a000'], thermo: ['#9fd8ff', '#2c68c9'],
    duct: ['#b9c7d8', '#4a5d78'], question: ['#7fc4ff', '#2748a8'], ornament: ['#ff8e8e', '#a4142b'], snowflake: ['#a9e5ff', '#2c68c9'],
    plug: ['#ff9d7a', '#b0361a'], gift: ['#6df0a6', '#0f7d45'], star: ['#fff08a', '#e08a00'], truck: ['#ffb36b', '#c24f10'],
    eye: ['#c7a4ff', '#5a2fb5'], puzzle: ['#6df0a6', '#0b6a39'], bell: ['#ffe58a', '#c98a00'], magnifier: ['#8fe0d2', '#127a6b'],
    cane: ['#ff8e8e', '#a4142b'], box: ['#e3ab6f', '#7a4a20'], jar: ['#ff8e8e', '#a4142b'], house: ['#8fc2ff', '#2748a8'],
    tree: ['#6df0a6', '#0f7d45'], gremlin: ['#8a94a6', '#2a303b'], letters: ['#d9b8ff', '#6d3fc4'], snake: ['#ff8e8e', '#a4142b'], connect: ['#a9ddff', '#2c68c9'], wrench: ['#c9d3de', '#5a6a80'], fan: ['#7fc4ff', '#1f3f80']
  };

  function icon(name) {
    var body = ICONS[name];
    if (!body) return '';
    return '<svg class="art-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g filter="url(#aSoft)">' + body + '</g></svg>';
  }

  function forGame(id) { return GAME_ICON[id] || ''; }

  function tileStyle(name) {
    var c = TILE[name] || ['#9fc0ff', '#3a5fb0'];
    return 'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.55), rgba(255,255,255,0) 45%), linear-gradient(160deg,' + c[0] + ',' + c[1] + ')';
  }

  // Slow falling snow behind everything. Paused during games to save battery.
  function startSnow() {
    if (Tudi.ui && Tudi.ui.prefersReducedMotion && Tudi.ui.prefersReducedMotion()) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'snow-ambient';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    var g = canvas.getContext('2d');
    var w = 0, h = 0, flakes = [];
    function size() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    size();
    window.addEventListener('resize', size);
    for (var i = 0; i < 46; i++) flakes.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, v: 6 + Math.random() * 16, d: Math.random() * 6 });
    var last = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var view = document.body.getAttribute('data-view');
      var busy = view === 'play' || document.hidden;
      canvas.style.opacity = busy ? '0' : '1';
      if (busy) return;
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.75)';
      flakes.forEach(function (f) {
        f.y += (f.v * dt) / h;
        f.x += Math.sin(now / 1500 + f.d) * 0.0004;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        g.beginPath();
        g.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
        g.fill();
      });
    }
    requestAnimationFrame(tick);
  }

  function boot() {
    var holder = document.createElement('div');
    holder.innerHTML = DEFS;
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
    startSnow();
  }

  Tudi.art = { body: function (name) { return ICONS[name] || ''; }, icon: icon, forGame: forGame, tileStyle: tileStyle, names: Object.keys(ICONS) };
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window.Tudi = window.Tudi || {});
