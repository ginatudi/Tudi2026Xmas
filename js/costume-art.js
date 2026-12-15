(function (Tudi) {
  'use strict';

  // Storybook bodies on a 200×260 stage. Each costume's face hole is the
  // percentage box in costumes.js (`face: { l, t, w, h }`). Rings below sit
  // on that hole so a DiceBear face or a selfie reads as the character's face.
  var INK = 'stroke="#3a2a22" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  var FACE = {
    elf: [100, 75, 34, 30],
    reindeer: [100, 86, 36, 30],
    santa: [100, 78, 34, 28],
    snowman: [100, 57, 38, 33],
    gingerbread: [100, 70, 36, 30],
    penguin: [100, 68, 34, 28],
    nutcracker: [100, 70, 30, 25],
    tudi: [100, 81, 34, 30],
    chiller: [100, 107, 42, 36],
    inflatable: [100, 70, 38, 30],
    monster: [100, 91, 42, 36],
    tree: [100, 117, 30, 25]
  };

  function lin(g, id, a, b, c) {
    var mid = c ? '<stop offset="0.55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/>'
      : '<stop offset="1" stop-color="' + b + '"/>';
    return '<linearGradient id="' + g + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/>' + mid + '</linearGradient>';
  }

  function rad(g, id, stops, cx, cy) {
    var body = '';
    for (var i = 0; i < stops.length; i++) {
      body += '<stop offset="' + stops[i][0] + '" stop-color="' + stops[i][1] + '"' +
        (stops[i][2] != null ? ' stop-opacity="' + stops[i][2] + '"' : '') + '/>';
    }
    return '<radialGradient id="' + g + id + '" cx="' + (cx || '32%') + '" cy="' + (cy || '28%') + '" r="70%">' + body + '</radialGradient>';
  }

  function defs(g) {
    return '<defs>' +
      lin(g, 'red', '#ff8d8d', '#d0121c', '#7a0c14') +
      lin(g, 'green', '#8dffb4', '#14924a', '#0b5a30') +
      lin(g, 'gold', '#fff6c2', '#f0c14a', '#b8860b') +
      lin(g, 'fur', '#f0b078', '#a86a3c', '#5c3418') +
      lin(g, 'snow', '#ffffff', '#e7f3fb', '#c5dced') +
      lin(g, 'cookie', '#f6c07a', '#d4893a', '#8a4e1c') +
      lin(g, 'navy', '#6d92c0', '#243e66', '#121c30') +
      lin(g, 'inkb', '#3a4658', '#1a2230', '#0c1018') +
      lin(g, 'felt', '#5a7cff', '#2a2a88', '#1a1048') +
      lin(g, 'pink', '#ffd0dc', '#ff6b93', '#c43a62') +
      lin(g, 'beak', '#ffe08a', '#f5a524', '#c47a12') +
      lin(g, 'leaf', '#b6ff72', '#1f8a4c', '#0d5a28') +
      lin(g, 'vest', '#fff4bf', '#f5c518', '#c48a00') +
      rad(g, 'shine', [['0', '#fff', '0.75'], ['0.45', '#fff', '0.12'], ['1', '#fff', '0']]) +
      rad(g, 'nose', [['0', '#fff'], ['0.35', '#ff5a5a'], ['1', '#9a0000']], '40%', '35%') +
      rad(g, 'blush', [['0', '#ff9aab', '0.9'], ['1', '#ff9aab', '0']]) +
      '<pattern id="' + g + 'knit" width="8" height="8" patternUnits="userSpaceOnUse">' +
        '<rect width="8" height="8" fill="#c4121c"/>' +
        '<path d="M0 4 H8 M4 0 V8" stroke="#ffb0b8" stroke-width="1"/></pattern>' +
      '<filter id="' + g + 'glow" x="-40%" y="-40%" width="180%" height="180%">' +
        '<feGaussianBlur stdDeviation="2.2" result="b"/>' +
        '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
  }

  function shadow() {
    return '<ellipse cx="100" cy="250" rx="48" ry="8" fill="#000" opacity="0.18"/>';
  }

  function ring(id, color) {
    var f = FACE[id];
    return '<ellipse cx="' + f[0] + '" cy="' + f[1] + '" rx="' + (f[2] + 2) + '" ry="' + (f[3] + 2) + '" fill="none" stroke="' + color + '" stroke-width="5"/>' +
      '<ellipse cx="' + f[0] + '" cy="' + (f[1] - 6) + '" rx="' + (f[2] - 8) + '" ry="6" fill="#fff" opacity="0.18"/>';
  }

  function cheeks(cx, cy, spread) {
    return '<ellipse cx="' + (cx - spread) + '" cy="' + cy + '" rx="8" ry="5" fill="#ff8fa3" opacity="0.75"/>' +
      '<ellipse cx="' + (cx + spread) + '" cy="' + cy + '" rx="8" ry="5" fill="#ff8fa3" opacity="0.75"/>';
  }

  function limb(x1, y1, x2, y2, r, fill) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var px = Math.sin(ang) * r;
    var py = -Math.cos(ang) * r;
    var d = 'M' + (x1 + px).toFixed(1) + ' ' + (y1 + py).toFixed(1) +
      ' L' + (x2 + px).toFixed(1) + ' ' + (y2 + py).toFixed(1) +
      ' A' + r + ' ' + r + ' 0 0 1 ' + (x2 - px).toFixed(1) + ' ' + (y2 - py).toFixed(1) +
      ' L' + (x1 - px).toFixed(1) + ' ' + (y1 - py).toFixed(1) +
      ' A' + r + ' ' + r + ' 0 0 1 ' + (x1 + px).toFixed(1) + ' ' + (y1 + py).toFixed(1) + ' Z';
    return '<path d="' + d + '" fill="' + fill + '" ' + INK + '/>' +
      '<path d="M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2).toFixed(1) + ' ' + ((y1 + y2) / 2 - 4).toFixed(1) + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.28"/>';
  }

  function hand(x, y, g) {
    return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#ffd7b8" ' + INK + '/>' +
      '<ellipse cx="' + (x - 3) + '" cy="' + (y - 3) + '" rx="4" ry="2.5" fill="#fff" opacity="0.45"/>';
  }

  function scallop(x, y, w, bumps, amp) {
    var step = w / bumps;
    var d = 'M' + x + ' ' + (y + amp);
    for (var i = 0; i < bumps; i++) d += ' q' + (step / 2) + ' ' + (-amp * 2) + ' ' + step + ' 0';
    d += ' v' + (amp + 4) + ' h' + (-w) + ' z';
    return '<path d="' + d + '" fill="#fff" stroke="#e7eef5" stroke-width="2"/>';
  }

  function buckle(g, x, y) {
    return '<rect x="' + x + '" y="' + y + '" width="24" height="18" rx="4" fill="url(#' + g + 'gold)" ' + INK + '/>' +
      '<rect x="' + (x + 5) + '" y="' + (y + 4) + '" width="14" height="10" rx="2" fill="none" stroke="#fff6c2" stroke-width="2"/>' +
      '<path d="M' + (x + 12) + ' ' + (y + 4) + ' v10" stroke="#8a6200" stroke-width="2"/>';
  }

  function gloss(cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="0.28"/>';
  }

  function bulb(cx, cy, color, delay) {
    return '<g class="bulb" style="animation-delay:' + delay + 's">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="6.5" fill="' + color + '" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="' + (cx - 2) + '" cy="' + (cy - 2) + '" r="2" fill="#fff" opacity="0.85"/>' +
      '</g>';
  }

  function star(cx, cy, r, fill) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = (Math.PI / 5) * i - Math.PI / 2;
      var rr = i % 2 === 0 ? r : r * 0.42;
      pts.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="#8a6200" stroke-width="2" stroke-linejoin="round"/>';
  }

  function boot(x, y, fill) {
    return '<path d="M' + (x - 16) + ' ' + (y - 36) + ' h26 v18 q4 20 -18 22 q-22 -2 -16 -22 z" fill="' + fill + '" ' + INK + '/>' +
      '<path d="M' + (x - 10) + ' ' + (y - 28) + ' q8 6 16 0" fill="none" stroke="#fff" stroke-width="2" opacity="0.35"/>';
  }

  var DRAW = {
    elf: function (g) {
      var back = defs(g) + shadow() +
        '<path d="M58 78 L28 96 L54 108 Z" fill="#ffd0b0" ' + INK + '/>' +
        '<path d="M64 84 L40 96 L60 102 Z" fill="#ffb7c8"/>' +
        '<path d="M142 78 L172 96 L146 108 Z" fill="#ffd0b0" ' + INK + '/>' +
        '<path d="M136 84 L160 96 L140 102 Z" fill="#ffb7c8"/>' +
        limb(72, 128, 38, 176, 9, 'url(#' + g + 'green)') +
        limb(128, 128, 162, 176, 9, 'url(#' + g + 'green)') +
        '<path d="M70 168 q-6 46 8 62 q20 8 22 -6 q4 -28 -8 -52 z" fill="#fff" ' + INK + '/>' +
        '<path d="M76 182 l10 14 M80 200 l10 14 M84 218 l8 12" stroke="#e82429" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M112 168 q16 44 24 58 q18 8 10 -12 q-8 -32 -16 -48 z" fill="url(#' + g + 'green)" ' + INK + '/>' +
        '<path d="M62 228 q-8 8 6 16 q28 10 34 -2 q-14 -10 -24 -6 q-12 2 -16 -8 z" fill="#c4121c" ' + INK + '/>' +
        '<path d="M118 224 q30 6 40 0 q8 12 -14 16 q-30 4 -28 -12 z" fill="#14924a" ' + INK + '/>' +
        '<circle cx="66" cy="236" r="5" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<path d="M78 118 q22 16 44 0 v28 q-22 16 -44 0 z" fill="#ffd7b8" ' + INK + '/>' +
        '<path d="M64 124 Q58 168 70 196 Q100 214 130 196 Q142 168 136 124 Q118 142 100 144 Q82 142 64 124 Z" fill="url(#' + g + 'green)" ' + INK + '/>' +
        gloss(92, 150, 16, 22) +
        scallop(66, 118, 68, 6, 8) +
        '<path d="M72 176 h56" stroke="#5c3418" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M74 186 H126 M78 196 H122" fill="none" stroke="#fff8ea" stroke-width="2" stroke-dasharray="3 4"/>' +
        buckle(g, 88, 168);
      var front = '<path d="M70 62 Q64 8 108 6 Q146 2 150 40 Q132 28 100 30 Q78 28 70 62 Z" fill="url(#' + g + 'green)" ' + INK + '/>' +
        gloss(96, 28, 14, 10) +
        scallop(62, 52, 78, 7, 9) +
        '<circle cx="148" cy="28" r="9" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<ellipse cx="145" cy="25" rx="3" ry="2" fill="#fff" opacity="0.85"/>' +
        ring('elf', '#0b5a30') +
        '<circle cx="100" cy="158" r="4" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<circle cx="100" cy="172" r="4" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        hand(38, 180, g) + hand(162, 180, g);
      return { back: back, front: front };
    },

    reindeer: function (g) {
      var back = defs(g) + shadow() +
        '<ellipse cx="46" cy="96" rx="14" ry="20" fill="url(#' + g + 'fur)" ' + INK + '/>' +
        '<ellipse cx="154" cy="96" rx="14" ry="20" fill="url(#' + g + 'fur)" ' + INK + '/>' +
        '<ellipse cx="42" cy="100" rx="6" ry="10" fill="#ffd0b0" opacity="0.7"/>' +
        '<ellipse cx="158" cy="100" rx="6" ry="10" fill="#ffd0b0" opacity="0.7"/>' +
        limb(74, 140, 40, 186, 10, '#a86a3c') +
        limb(126, 140, 160, 186, 10, '#a86a3c') +
        '<ellipse cx="78" cy="214" rx="16" ry="28" fill="url(#' + g + 'fur)" ' + INK + '/>' +
        '<ellipse cx="122" cy="214" rx="16" ry="28" fill="url(#' + g + 'fur)" ' + INK + '/>' +
        '<ellipse cx="74" cy="240" rx="18" ry="8" fill="#3a2414" ' + INK + '/>' +
        '<ellipse cx="126" cy="240" rx="18" ry="8" fill="#3a2414" ' + INK + '/>' +
        '<path d="M148 168 q18 8 10 20 q-16 6 -18 -6 z" fill="#8a5428" ' + INK + '/>' +
        '<ellipse cx="100" cy="92" rx="40" ry="34" fill="#e7c09a" ' + INK + '/>' +
        '<ellipse cx="100" cy="172" rx="48" ry="40" fill="url(#' + g + 'fur)" ' + INK + '/>' +
        '<ellipse cx="100" cy="180" rx="28" ry="24" fill="#f3d7b4"/>' +
        gloss(86, 156, 14, 16) +
        '<circle cx="82" cy="160" r="5" fill="#e7b98a"/><circle cx="122" cy="174" r="4" fill="#e7b98a"/><circle cx="96" cy="192" r="4" fill="#d7a878"/>';
      var front =
        '<path d="M78 58 Q52 8 70 18 Q78 0 92 22" fill="none" stroke="#4a2a14" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M78 58 Q52 8 70 18 Q78 0 92 22" fill="none" stroke="#a86a3c" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M70 28 Q54 18 66 10" fill="none" stroke="#4a2a14" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M70 28 Q54 18 66 10" fill="none" stroke="#c48a58" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M122 58 Q148 8 130 18 Q122 0 108 22" fill="none" stroke="#4a2a14" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M122 58 Q148 8 130 18 Q122 0 108 22" fill="none" stroke="#a86a3c" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M130 28 Q146 18 134 10" fill="none" stroke="#4a2a14" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M130 28 Q146 18 134 10" fill="none" stroke="#c48a58" stroke-width="3" stroke-linecap="round"/>' +
        ring('reindeer', '#5c3418') +
        '<circle cx="100" cy="114" r="9" fill="url(#' + g + 'nose)" filter="url(#' + g + 'glow)" ' + INK + '/>' +
        '<ellipse cx="97" cy="111" rx="3" ry="2" fill="#fff" opacity="0.8"/>' +
        hand(40, 190, g) + hand(160, 190, g);
      return { back: back, front: front };
    },

    santa: function (g) {
      var back = defs(g) + shadow() +
        limb(74, 132, 40, 178, 10, '#d0121c') +
        limb(126, 132, 160, 178, 10, '#d0121c') +
        '<path d="M68 176 h24 v52 q-4 16 -18 14 q-16 -4 -12 -20 z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        '<path d="M108 176 h24 v48 q16 10 8 20 q-22 4 -24 -16 z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        boot(78, 242, '#1c2430') + boot(124, 242, '#1c2430') +
        '<path d="M76 116 q24 18 48 0 v22 q-24 14 -48 0 z" fill="#ffd7b8" ' + INK + '/>' +
        '<path d="M60 126 Q54 176 68 198 Q100 216 132 198 Q146 176 140 126 Q120 146 100 148 Q80 146 60 126 Z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        gloss(88, 154, 16, 24) +
        scallop(58, 120, 84, 7, 9) +
        scallop(62, 188, 76, 7, 8) +
        '<path d="M64 178 H136" stroke="#1c2430" stroke-width="10" stroke-linecap="round"/>' +
        buckle(g, 88, 170) +
        '<path d="M66 196 H134 M70 206 H130" fill="none" stroke="#fff8ea" stroke-width="2" stroke-dasharray="3 4"/>';
      var front =
        '<path d="M62 64 Q74 6 112 12 Q156 4 150 66 Q126 46 100 48 Q76 46 62 64 Z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        gloss(96, 30, 16, 12) +
        '<circle cx="152" cy="28" r="11" fill="#fff" ' + INK + '/>' +
        '<ellipse cx="148" cy="25" rx="4" ry="2.5" fill="#fff" opacity="0.4"/>' +
        scallop(58, 56, 92, 8, 8) +
        '<path d="M64 108 Q72 146 100 156 Q128 146 136 108 Q118 128 100 132 Q82 128 64 108 Z" fill="#fff" ' + INK + '/>' +
        '<path d="M78 112 q10 8 18 2 q6 10 16 -2 q8 12 20 0" fill="none" stroke="#f4f7fb" stroke-width="3" opacity="0.7"/>' +
        ring('santa', '#7a0c14') +
        '<ellipse cx="40" cy="182" rx="13" ry="11" fill="#fff" ' + INK + '/>' +
        '<ellipse cx="160" cy="182" rx="13" ry="11" fill="#fff" ' + INK + '/>';
      return { back: back, front: front };
    },

    snowman: function (g) {
      var back = defs(g) + shadow() +
        '<path d="M36 150 Q14 132 26 112" fill="none" stroke="#6b3e1f" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M26 112 L18 104 M26 112 L22 120" stroke="#6b3e1f" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M164 150 Q186 132 174 112" fill="none" stroke="#6b3e1f" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M174 112 L182 104 M174 112 L178 120" stroke="#6b3e1f" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="100" cy="198" r="40" fill="url(#' + g + 'snow)" ' + INK + '/>' +
        '<circle cx="100" cy="140" r="36" fill="url(#' + g + 'snow)" ' + INK + '/>' +
        '<circle cx="100" cy="68" r="44" fill="url(#' + g + 'snow)" ' + INK + '/>' +
        gloss(84, 48, 14, 10) +
        '<circle cx="100" cy="130" r="5" fill="#2a241c"/><circle cx="100" cy="154" r="5" fill="#2a241c"/><circle cx="100" cy="186" r="5" fill="#2a241c"/>' +
        '<path d="M62 92 Q100 78 138 92 Q148 108 100 114 Q52 108 62 92 Z" fill="url(#' + g + 'knit)" ' + INK + '/>' +
        '<path d="M132 100 l22 10 -18 8 z" fill="#c4121c" ' + INK + '/>' +
        '<path d="M136 104 l12 4" stroke="#fff" stroke-width="2"/>';
      var front =
        '<rect x="78" y="2" width="44" height="28" rx="3" fill="#1c2430" ' + INK + '/>' +
        '<rect x="86" y="8" width="28" height="6" fill="#e82429"/>' +
        '<path d="M70 26 h60 v12 q-8 8 -30 8 q-22 0 -30 -8 z" fill="#1c2430" ' + INK + '/>' +
        '<path d="M74 30 h52" stroke="#fff" stroke-width="2" opacity="0.25"/>' +
        ring('snowman', '#b7d0e4') +
        cheeks(100, 62, 28) +
        '<path d="M96 86 l18 8 -16 5 z" fill="#f08a3c" ' + INK + '/>' +
        '<path d="M68 96 q6 3 8 -2 M76 100 q6 3 8 -2 M128 98 q6 3 8 -2" fill="none" stroke="#ffb0b8" stroke-width="2"/>';
      return { back: back, front: front };
    },

    gingerbread: function (g) {
      var back = defs(g) + shadow() +
        limb(74, 132, 36, 176, 11, '#d4893a') +
        limb(126, 132, 164, 176, 11, '#d4893a') +
        '<path d="M72 176 q-4 48 12 60 q16 6 16 -8 q2 -30 -8 -50 z" fill="url(#' + g + 'cookie)" ' + INK + '/>' +
        '<path d="M112 176 q14 46 24 56 q16 6 8 -12 q-8 -32 -16 -46 z" fill="url(#' + g + 'cookie)" ' + INK + '/>' +
        '<ellipse cx="78" cy="240" rx="16" ry="8" fill="#8a4e22" ' + INK + '/>' +
        '<ellipse cx="126" cy="240" rx="16" ry="8" fill="#8a4e22" ' + INK + '/>' +
        '<ellipse cx="100" cy="74" rx="42" ry="36" fill="url(#' + g + 'cookie)" ' + INK + '/>' +
        '<path d="M66 120 Q60 168 74 196 Q100 214 126 196 Q140 168 134 120 Q116 140 100 142 Q84 140 66 120 Z" fill="url(#' + g + 'cookie)" ' + INK + '/>' +
        gloss(88, 150, 14, 18) +
        '<path d="M78 150 Q100 166 122 150" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M84 166 q16 12 32 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M80 158 q4 -6 8 0 M112 162 q4 -6 8 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="86" cy="158" r="6" fill="#e82429" ' + INK + '/><circle cx="86" cy="156" r="2" fill="#fff" opacity="0.7"/>' +
        '<circle cx="114" cy="166" r="6" fill="#3dce73" ' + INK + '/><circle cx="114" cy="164" r="2" fill="#fff" opacity="0.7"/>' +
        '<circle cx="100" cy="180" r="6" fill="#6fd4ff" ' + INK + '/><circle cx="100" cy="178" r="2" fill="#fff" opacity="0.7"/>' +
        '<circle cx="78" cy="192" r="5" fill="#f5c518" ' + INK + '/>' +
        '<circle cx="122" cy="188" r="5" fill="#ff7ab8" ' + INK + '/>';
      var front =
        '<path d="M66 52 Q100 36 134 52 Q128 70 100 74 Q72 70 66 52 Z" fill="#fff" opacity="0.95"/>' +
        '<path d="M70 50 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 12 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
        ring('gingerbread', '#fff') +
        cheeks(100, 78, 26) +
        hand(36, 180, g) + hand(164, 180, g) +
        '<path d="M30 176 q8 -8 14 2 M166 174 q-6 -8 -12 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
      return { back: back, front: front };
    },

    penguin: function (g) {
      var back = defs(g) + shadow() +
        '<ellipse cx="42" cy="168" rx="16" ry="32" fill="url(#' + g + 'inkb)" ' + INK + ' transform="rotate(-16 42 168)"/>' +
        '<ellipse cx="158" cy="168" rx="16" ry="32" fill="url(#' + g + 'inkb)" ' + INK + ' transform="rotate(16 158 168)"/>' +
        '<path d="M34 150 q8 -16 18 -4" fill="none" stroke="#9fd4ff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>' +
        '<path d="M166 150 q-8 -16 -18 -4" fill="none" stroke="#9fd4ff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>' +
        '<ellipse cx="100" cy="168" rx="50" ry="62" fill="url(#' + g + 'inkb)" ' + INK + '/>' +
        '<ellipse cx="100" cy="178" rx="30" ry="42" fill="#f7fbff" ' + INK + '/>' +
        gloss(86, 150, 12, 20) +
        '<ellipse cx="100" cy="78" rx="42" ry="38" fill="url(#' + g + 'inkb)" ' + INK + '/>' +
        '<ellipse cx="74" cy="240" rx="18" ry="8" fill="url(#' + g + 'beak)" ' + INK + '/>' +
        '<ellipse cx="126" cy="240" rx="18" ry="8" fill="url(#' + g + 'beak)" ' + INK + '/>' +
        '<path d="M64 240 q6 3 10 0 M74 240 q6 3 10 0 M116 240 q6 3 10 0 M126 240 q6 3 10 0" fill="none" stroke="#c47a12" stroke-width="1.5"/>';
      var front = ring('penguin', '#121820') +
        '<ellipse cx="100" cy="96" rx="14" ry="9" fill="url(#' + g + 'beak)" ' + INK + '/>' +
        '<path d="M90 94 h20" stroke="#c47a12" stroke-width="1.5"/>' +
        '<ellipse cx="96" cy="93" rx="3" ry="2" fill="#fff" opacity="0.65"/>' +
        cheeks(100, 74, 24) +
        '<ellipse cx="100" cy="186" rx="10" ry="6" fill="#ffb7c8" opacity="0.55"/>';
      return { back: back, front: front };
    },

    nutcracker: function (g) {
      var back = defs(g) + shadow() +
        limb(74, 132, 42, 176, 9, '#d0121c') +
        limb(126, 132, 158, 176, 9, '#d0121c') +
        '<path d="M72 176 h22 v58 h-26 q-4 -8 0 -16 z" fill="#1c2430" ' + INK + '/>' +
        '<path d="M106 176 h22 v58 h-26 z" fill="#1c2430" ' + INK + '/>' +
        '<path d="M80 176 v58 M118 176 v58" stroke="#f0c14a" stroke-width="4"/>' +
        boot(80, 246, '#111') + boot(122, 246, '#111') +
        '<path d="M76 118 q24 16 48 0 v16 q-24 12 -48 0 z" fill="#ffd7b8" ' + INK + '/>' +
        '<path d="M58 122 L70 196 Q100 214 130 196 L142 122 Q120 142 100 144 Q80 142 58 122 Z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        '<path d="M86 128 h28 v62 h-28 z" fill="#fff"/>' +
        '<path d="M86 128 h28 v62 h-28 z" fill="none" stroke="#f0c14a" stroke-width="3"/>' +
        '<circle cx="100" cy="146" r="4.5" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<circle cx="100" cy="164" r="4.5" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<circle cx="100" cy="182" r="4.5" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<path d="M56 124 h24 l-8 14 h-10 z" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<path d="M144 124 h-24 l8 14 h10 z" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        gloss(84, 150, 10, 16);
      var front =
        '<path d="M74 8 h52 v30 q-8 10 -26 10 q-18 0 -26 -10 z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        '<rect x="86" y="4" width="28" height="10" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        '<rect x="70" y="36" width="60" height="12" fill="#1c2430" ' + INK + '/>' +
        '<rect x="84" y="36" width="32" height="12" fill="url(#' + g + 'gold)"/>' +
        '<path d="M68 108 Q100 132 132 108 Q120 124 100 126 Q80 124 68 108 Z" fill="#f7f1e8" ' + INK + '/>' +
        '<path d="M80 112 q8 4 12 0 M108 112 q8 4 12 0" fill="none" stroke="#e7eef5" stroke-width="2"/>' +
        ring('nutcracker', '#7a0c14') +
        hand(42, 180, g) + hand(158, 180, g);
      return { back: back, front: front };
    },

    tudi: function (g) {
      var back = defs(g) + shadow() +
        limb(74, 136, 40, 180, 10, '#d0121c') +
        limb(126, 136, 160, 180, 10, '#d0121c') +
        '<path d="M72 178 h22 v50 q-2 14 -16 14 q-14 0 -12 -16 z" fill="url(#' + g + 'navy)" ' + INK + '/>' +
        '<path d="M106 178 h22 v50 q2 14 -12 14 q-16 0 -14 -16 z" fill="url(#' + g + 'navy)" ' + INK + '/>' +
        '<path d="M62 230 h30 v10 q-4 8 -16 6 q-14 -2 -14 -10 z" fill="#5a3a22" ' + INK + '/>' +
        '<path d="M108 230 h30 v8 q0 10 -16 10 q-16 0 -14 -10 z" fill="#5a3a22" ' + INK + '/>' +
        '<path d="M78 120 q22 16 44 0 v18 q-22 12 -44 0 z" fill="#ffd7b8" ' + INK + '/>' +
        '<path d="M64 128 Q58 170 70 196 Q100 212 130 196 Q142 170 136 128 Q118 146 100 148 Q82 146 64 128 Z" fill="url(#' + g + 'red)" ' + INK + '/>' +
        '<path d="M70 146 h60 v14 h-60 z" fill="url(#' + g + 'vest)" ' + INK + '/>' +
        '<path d="M70 164 h60 v10 h-60 z" fill="#f7fbff" opacity="0.92" ' + INK + '/>' +
        '<path d="M74 150 h52 M74 168 h52" stroke="#fff" stroke-width="3" opacity="0.8"/>' +
        '<path d="M92 132 l8 10 8 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M66 176 h68 v16 h-68 z" fill="#6b3e1f" ' + INK + '/>' +
        '<rect x="72" y="172" width="14" height="20" rx="2" fill="#d5dde8" ' + INK + '/>' +
        '<rect x="76" y="168" width="8" height="8" fill="#9aa7b5" ' + INK + '/>' +
        '<path d="M112 174 h16 v16 h-4 l-2 4 h-6 l-2 -4 h-2 z" fill="#e7eef2" ' + INK + '/>' +
        '<rect x="132" y="174" width="10" height="14" rx="2" fill="#f5c518" ' + INK + '/>' +
        buckle(g, 90, 176) +
        gloss(88, 150, 12, 10);
      var front =
        '<path d="M62 58 Q70 22 100 20 Q130 22 138 58 L130 70 H70 Z" fill="url(#' + g + 'gold)" ' + INK + '/>' +
        gloss(96, 36, 16, 8) +
        '<path d="M54 62 h92 q-6 14 -46 16 q-40 -2 -46 -16 z" fill="#e2b000" ' + INK + '/>' +
        '<path d="M62 66 h76" stroke="#fff6c2" stroke-width="3" opacity="0.7"/>' +
        '<rect x="92" y="28" width="16" height="12" rx="2" fill="#c99400" ' + INK + '/>' +
        ring('tudi', '#8a6200') +
        hand(40, 184, g) + hand(160, 184, g);
      return { back: back, front: front };
    },

    chiller: function (g) {
      var back = defs(g) + shadow() +
        '<rect x="44" y="18" width="16" height="36" rx="5" fill="#c5d0d8" ' + INK + '/>' +
        '<rect x="140" y="22" width="14" height="32" rx="5" fill="#c5d0d8" ' + INK + '/>' +
        '<circle cx="52" cy="14" r="9" fill="#e82429" filter="url(#' + g + 'glow)" ' + INK + '/>' +
        '<circle cx="49" cy="11" r="3" fill="#fff" opacity="0.7"/>' +
        '<path d="M152 24 q20 -10 10 14" fill="none" stroke="#9aa7b5" stroke-width="6" stroke-linecap="round"/>' +
        limb(70, 156, 34, 196, 10, '#2c629c') +
        limb(130, 156, 166, 196, 10, '#2c629c') +
        '<rect x="52" y="78" width="96" height="120" rx="18" fill="url(#' + g + 'navy)" ' + INK + '/>' +
        '<rect x="64" y="86" width="72" height="58" rx="12" fill="#102033" ' + INK + '/>' +
        '<path d="M60 86 h80" stroke="#6fd4ff" stroke-width="4" opacity="0.5"/>' +
        gloss(78, 100, 16, 10) +
        '<rect x="66" y="156" width="68" height="28" rx="6" fill="#0c1828" ' + INK + '/>' +
        '<circle cx="86" cy="170" r="8" fill="#6fd4ff" ' + INK + '/>' +
        '<circle cx="114" cy="170" r="8" fill="#f5c518" ' + INK + '/>' +
        '<path d="M74 190 h52 M74 198 h52" stroke="#6fd4ff" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M70 206 h18 v28 q-2 10 -12 8 q-8 -2 -8 -10 z" fill="#1c2430" ' + INK + '/>' +
        '<path d="M112 206 h18 v28 q2 10 -10 8 q-12 -2 -10 -10 z" fill="#1c2430" ' + INK + '/>' +
        '<ellipse cx="80" cy="244" rx="16" ry="8" fill="#111" ' + INK + '/>' +
        '<ellipse cx="124" cy="244" rx="16" ry="8" fill="#111" ' + INK + '/>';
      var front = ring('chiller', '#6fd4ff') +
        '<ellipse cx="100" cy="107" rx="46" ry="40" fill="none" stroke="#fff" stroke-width="2" opacity="0.35"/>' +
        hand(34, 200, g) + hand(166, 200, g);
      return { back: back, front: front };
    },

    inflatable: function (g) {
      var back = defs(g) + shadow() +
        '<path d="M38 158 q-10 22 6 38 q12 8 16 -6 q4 -22 -8 -32 z" fill="#ffb0b0" ' + INK + '/>' +
        '<path d="M162 158 q10 22 -6 38 q-12 8 -16 -6 q-4 -22 8 -32 z" fill="#ffb0b0" ' + INK + '/>' +
        '<ellipse cx="76" cy="214" rx="18" ry="28" fill="#ff9a9a" ' + INK + '/>' +
        '<ellipse cx="124" cy="214" rx="18" ry="28" fill="#ff9a9a" ' + INK + '/>' +
        '<ellipse cx="72" cy="242" rx="16" ry="8" fill="#222" ' + INK + '/>' +
        '<ellipse cx="128" cy="242" rx="16" ry="8" fill="#222" ' + INK + '/>' +
        '<ellipse cx="100" cy="176" rx="60" ry="54" fill="url(#' + g + 'red)" ' + INK + '/>' +
        '<ellipse cx="100" cy="188" rx="30" ry="32" fill="#fff" ' + INK + '/>' +
        '<path d="M72 182 H128" stroke="#1c2430" stroke-width="10" stroke-linecap="round"/>' +
        buckle(g, 88, 174) +
        gloss(78, 150, 18, 28) +
        '<path d="M68 160 q32 18 64 0 M64 196 q36 16 72 0" fill="none" stroke="#fff" stroke-width="2" opacity="0.75" stroke-dasharray="5 6"/>' +
        '<ellipse cx="100" cy="72" rx="50" ry="42" fill="#ff6b6b" ' + INK + '/>' +
        gloss(84, 52, 16, 12);
      var front =
        '<path d="M68 40 Q100 12 132 40 Q120 56 100 58 Q80 56 68 40 Z" fill="#fff" ' + INK + '/>' +
        '<path d="M78 42 q10 6 16 0 q8 6 14 0" fill="none" stroke="#f4f7fb" stroke-width="2"/>' +
        '<path d="M62 108 Q100 150 138 108 Q122 128 100 132 Q78 128 62 108 Z" fill="#fff" ' + INK + '/>' +
        ring('inflatable', '#fff') +
        '<ellipse cx="40" cy="176" rx="10" ry="8" fill="#fff" opacity="0.45"/>' +
        '<ellipse cx="160" cy="176" rx="10" ry="8" fill="#fff" opacity="0.45"/>';
      return { back: back, front: front };
    },

    monster: function (g) {
      var bump = '';
      var i;
      for (i = 0; i < 7; i++) {
        var a = Math.PI * (0.12 + i / 8);
        bump += '<circle cx="' + (100 + Math.cos(a) * 52).toFixed(1) + '" cy="' + (176 + Math.sin(a) * 46).toFixed(1) + '" r="9" fill="#217a34" ' + INK + '/>';
      }
      var back = defs(g) + shadow() + bump +
        '<path d="M72 62 Q58 18 86 40" fill="#1d5c28" ' + INK + '/>' +
        '<path d="M128 62 Q142 18 114 40" fill="#1d5c28" ' + INK + '/>' +
        '<ellipse cx="46" cy="100" rx="13" ry="16" fill="#3f8f46" ' + INK + '/>' +
        '<ellipse cx="154" cy="100" rx="13" ry="16" fill="#3f8f46" ' + INK + '/>' +
        limb(74, 150, 34, 192, 11, '#3f8f46') +
        limb(126, 150, 166, 192, 11, '#3f8f46') +
        '<ellipse cx="76" cy="214" rx="18" ry="28" fill="url(#' + g + 'green)" ' + INK + '/>' +
        '<ellipse cx="124" cy="214" rx="18" ry="28" fill="url(#' + g + 'green)" ' + INK + '/>' +
        '<ellipse cx="72" cy="242" rx="18" ry="9" fill="#214c28" ' + INK + '/>' +
        '<ellipse cx="128" cy="242" rx="18" ry="9" fill="#214c28" ' + INK + '/>' +
        '<path d="M62 242 l-8 10 M74 246 l0 8 M86 246 l4 8 M118 246 l-4 8 M130 246 l0 8 M142 242 l8 10" stroke="#e7f8d8" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="100" cy="96" rx="46" ry="40" fill="url(#' + g + 'green)" ' + INK + '/>' +
        '<ellipse cx="100" cy="176" rx="52" ry="46" fill="url(#' + g + 'green)" ' + INK + '/>' +
        '<ellipse cx="100" cy="186" rx="30" ry="26" fill="#c6ee9a"/>' +
        gloss(84, 156, 14, 16) +
        '<circle cx="78" cy="166" r="6" fill="#2f7a38"/><circle cx="124" cy="178" r="5" fill="#2f7a38"/><circle cx="96" cy="198" r="5" fill="#2f7a38"/>';
      var front = ring('monster', '#145c28') +
        cheeks(100, 98, 30) +
        '<path d="M30 198 l-10 8 12 2 z" fill="#e7f8d8" ' + INK + '/>' +
        '<path d="M170 198 l10 8 -12 2 z" fill="#e7f8d8" ' + INK + '/>' +
        hand(34, 196, g) + hand(166, 196, g);
      return { back: back, front: front };
    },

    tree: function (g) {
      var back = defs(g) + shadow() +
        '<path d="M100 18 L132 70 H114 L150 122 H118 L162 184 H38 L82 122 H50 L86 70 H68 Z" fill="url(#' + g + 'leaf)" ' + INK + '/>' +
        '<path d="M100 28 L118 70 H104 L132 112 H92 Z" fill="#d8ff9a" opacity="0.45"/>' +
        '<path d="M86 78 Q100 70 114 86 Q100 96 86 78 Z" fill="#0d5a28" opacity="0.25"/>' +
        '<rect x="86" y="184" width="28" height="40" rx="6" fill="#6b3e1f" ' + INK + '/>' +
        '<path d="M92 190 v28 M100 186 v34 M108 190 v28" stroke="#4a2a14" stroke-width="2" opacity="0.45"/>' +
        '<ellipse cx="84" cy="230" rx="16" ry="8" fill="#5a3a22" ' + INK + '/>' +
        '<ellipse cx="118" cy="230" rx="16" ry="8" fill="#5a3a22" ' + INK + '/>' +
        '<path d="M48 150 Q70 140 78 158 Q96 150 110 166 Q130 150 154 162" fill="none" stroke="#f5c518" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' +
        bulb(62, 118, '#ff4d4d', 0) +
        bulb(138, 132, '#ffe14a', 0.3) +
        bulb(70, 162, '#49e07a', 0.6) +
        bulb(132, 168, '#6fd4ff', 0.2) +
        bulb(100, 176, '#e07aff', 0.5) +
        '<rect x="70" y="214" width="22" height="16" rx="3" fill="#e82429" ' + INK + '/>' +
        '<path d="M81 214 v16" stroke="#f5c518" stroke-width="3"/>' +
        '<rect x="112" y="218" width="18" height="14" rx="2" fill="#1a4f86" ' + INK + '/>' +
        '<path d="M121 218 v14" stroke="#fff" stroke-width="2"/>';
      var front = star(100, 16, 16, 'url(#' + g + 'gold)') +
        '<circle cx="100" cy="12" r="2.5" fill="#fff" opacity="0.8"/>' +
        ring('tree', '#0d5a28') +
        bulb(48, 96, '#ffe14a', 0.4) +
        bulb(154, 104, '#ff4d4d', 0.1);
      return { back: back, front: front };
    }
  };

  Tudi.costumeArt = {
    draw: function (id, gid) {
      var fn = DRAW[id];
      if (!fn) return null;
      return fn(gid);
    }
  };
})(window.Tudi = window.Tudi || {});
