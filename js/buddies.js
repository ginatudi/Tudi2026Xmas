(function (Tudi) {
  'use strict';

  /**
   * Buddies: funny cartoon characters you pick in four taps (buddy, color, face, gear).
   * Replaces the old face-builder. Everything is drawn as SVG, so nothing is uploaded.
   * Old saved avatars are mapped to a buddy automatically.
   */
  var S = '#2a1a22';
  var DARK_MOUTH = '#5a1530';
  var TINTS = [
    { id: '#d6203a', name: 'Red' }, { id: '#8E1838', name: 'Tudi red' }, { id: '#1f9d55', name: 'Green' },
    { id: '#2f6fd0', name: 'Blue' }, { id: '#f5c518', name: 'Gold' }, { id: '#8e44c8', name: 'Purple' },
    { id: '#ff6fa3', name: 'Pink' }, { id: '#ff8a1f', name: 'Orange' }, { id: '#12b5b0', name: 'Teal' }
  ];

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(c) { return Math.max(0, Math.min(255, Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f))); }
    return '#' + ((1 << 24) | (m(r) << 16) | (m(g) << 8) | m(b)).toString(16).slice(1);
  }
  function st(w) { return ' stroke="' + S + '" stroke-width="' + (Math.round((w || 5) * 0.72 * 10) / 10) + '" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="0.85"'; }
  function circ(x, y, r, fill, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + st(w) + '/>'; }
  function ell(x, y, rx, ry, fill, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + st(w) + '/>'; }
  function path(d, fill, w) { return '<path d="' + d + '" fill="' + fill + '"' + st(w) + '/>'; }
  function shoulders(fill) { return path('M40 282 Q46 206 140 198 Q234 206 240 282Z', fill); }

  /* Each buddy: name, hand color, face anchor (x, eye y, mouth offset), draw(t) -> svg. */
  var BUDDIES = {
    snowman: { name: 'Snowy', skin: '#fff', fy: 98, md: 52, tint: '#d6203a', draw: function (t) {
      return shoulders('#fff') + circ(140, 250, 7, '#222', 3) + circ(140, 276, 7, '#222', 3) +
        path('M72 198 Q140 228 208 198 L210 224 Q140 252 70 224Z', t) + path('M170 220 l16 56 l-26 4 l-6 -50Z', shade(t, -0.15)) +
        circ(140, 116, 76, '#fff') + path('M138 122 L196 132 L140 142Z', '#ff8a1f', 4) +
        path('M96 50 H184 L180 -2 H100Z', '#25252d') + ell(140, 50, 64, 13, '#25252d') + '<rect x="97" y="30" width="86" height="11" fill="' + t + '"/>';
    } },
    elf: { name: 'Elfie', skin: '#ffd9b8', fy: 104, md: 54, tint: '#1f9d55', draw: function (t) {
      return shoulders(shade(t, -0.2)) + path('M96 202 l44 30 l44 -30', '#fff', 5) +
        path('M70 112 L12 80 L66 150Z', '#ffd9b8') + path('M210 112 L268 80 L214 150Z', '#ffd9b8') +
        circ(140, 122, 74, '#ffd9b8') + circ(92, 138, 12, 'rgba(255,100,120,.45)', 0) + circ(188, 138, 12, 'rgba(255,100,120,.45)', 0) +
        path('M64 84 Q70 26 140 22 Q212 22 216 84Z', t) + '<path d="M180 30 Q236 22 246 70" fill="none" stroke="' + t + '" stroke-width="20" stroke-linecap="round"/>' +
        circ(248, 76, 11, '#f5c518', 4) + ell(140, 86, 80, 15, '#fff');
    } },
    reindeer: { name: 'Rudy', skin: '#b87a45', fy: 100, md: 74, tint: '#d6203a', draw: function (t) {
      return '<path d="M86 60 Q52 30 58 -2 M70 40 Q44 38 34 22 M194 60 Q228 30 222 -2 M210 40 Q236 38 246 22" fill="none" stroke="#7a4a22" stroke-width="12" stroke-linecap="round"/>' +
        ell(46, 108, 20, 30, '#b87a45') + ell(234, 108, 20, 30, '#b87a45') + shoulders('#b87a45') +
        path('M78 200 Q140 228 202 200 L204 226 Q140 254 76 226Z', t) +
        ell(140, 118, 80, 78, '#b87a45') + ell(140, 156, 44, 34, '#ecd0a8') + circ(140, 144, 16, '#e5262c', 4) + circ(135, 139, 4, 'rgba(255,255,255,.8)', 0);
    } },
    gingerbread: { name: 'Ginger', skin: '#c88a4a', fy: 104, md: 54, tint: '#d6203a', draw: function (t) {
      return path('M44 282 Q44 214 100 202 L180 202 Q236 214 236 282Z', '#c88a4a') + circ(140, 238, 9, t, 4) + circ(140, 266, 9, shade(t, 0.2), 4) +
        path('M70 66 Q74 40 100 40 H180 Q206 40 210 66 V150 Q210 200 140 200 Q70 200 70 150Z', '#c88a4a') +
        '<path d="M80 72 Q84 52 104 52 H176 Q196 52 200 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>' +
        '<path d="M78 156 Q80 188 140 190 Q200 188 202 156" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>' +
        circ(98, 142, 10, 'rgba(255,255,255,.4)', 0) + circ(182, 142, 10, 'rgba(255,255,255,.4)', 0);
    } },
    penguin: { name: 'Waddles', skin: '#26324a', fy: 98, md: 70, tint: '#2f6fd0', draw: function (t) {
      return path('M36 282 Q40 206 140 198 Q240 206 244 282Z', '#26324a') + ell(140, 260, 50, 40, '#fff', 4) +
        circ(140, 118, 80, '#26324a') + path('M84 118 Q84 78 140 100 Q196 78 196 118 Q196 190 140 198 Q84 190 84 118Z', '#fff', 4) +
        path('M122 140 L158 140 L140 164Z', '#ff9a1f', 4) +
        path('M62 72 Q64 20 140 18 Q216 20 218 72Z', t) + '<rect x="60" y="66" width="160" height="20" rx="10" fill="' + shade(t, -0.25) + '"' + st(4) + '/>' + circ(140, 14, 14, '#fff', 4);
    } },
    santa: { name: 'Santa', skin: '#ffd2b0', fy: 100, md: 76, tint: '#d6203a', draw: function (t) {
      return shoulders(t) + path('M68 204 Q140 236 212 204 L214 230 Q140 262 66 230Z', '#fff') +
        circ(140, 120, 72, '#ffd2b0') + circ(140, 132, 12, '#ff8fa0', 4) +
        path('M66 128 Q56 240 140 258 Q224 240 214 128 Q196 170 140 164 Q84 170 66 128Z', '#fff') +
        path('M98 150 Q120 126 140 150 Q160 126 182 150 Q168 176 140 160 Q112 176 98 150Z', '#fff') +
        path('M62 80 Q70 10 150 12 Q226 16 224 80Z', t) + ell(142, 82, 84, 15, '#fff') + circ(222, 26, 15, '#fff', 4);
    } },
    polarbear: { name: 'Frosty', skin: '#eef4fa', fy: 100, md: 66, tint: '#2f6fd0', draw: function (t) {
      return shoulders('#eef4fa') + circ(70, 60, 28, '#eef4fa') + circ(70, 60, 14, '#f3b8c4', 0) + circ(210, 60, 28, '#eef4fa') + circ(210, 60, 14, '#f3b8c4', 0) +
        circ(140, 120, 78, '#eef4fa') + ell(140, 156, 42, 32, '#d7e4f0', 4) + ell(140, 142, 16, 11, '#2a2a35', 3) +
        '<path d="M70 96 Q140 -6 210 96" fill="none" stroke="' + t + '" stroke-width="14" stroke-linecap="round"/>' + circ(64, 122, 24, t, 5) + circ(216, 122, 24, t, 5);
    } },
    nutcracker: { name: 'Crackers', skin: '#f2c9a0', fy: 104, md: 64, tint: '#d6203a', draw: function (t) {
      return shoulders(t) + '<rect x="118" y="214" width="44" height="14" rx="4" fill="#f5c518"' + st(4) + '/>' + circ(140, 252, 9, '#f5c518', 4) +
        path('M70 70 H210 V150 Q210 214 140 214 Q70 214 70 150Z', '#f2c9a0') + circ(96, 140, 13, 'rgba(235,80,90,.5)', 0) + circ(184, 140, 13, 'rgba(235,80,90,.5)', 0) +
        path('M96 150 Q118 130 140 152 Q162 130 184 150 Q170 176 140 162 Q110 176 96 150Z', '#fff') +
        path('M80 72 L94 -4 H186 L200 72Z', t) + '<rect x="78" y="64" width="124" height="16" rx="3" fill="#f5c518"' + st(4) + '/>' + path('M94 -4 L106 -22 L124 -4 L140 -24 L156 -4 L174 -22 L186 -4Z', '#f5c518', 4);
    } },
    gremlin: { name: 'Grumbo', skin: '#7ccf4a', fy: 106, md: 56, tint: '#d6203a', draw: function (t) {
      return shoulders('#6ab83c') + path('M70 114 L6 70 L64 156Z', '#7ccf4a') + path('M210 114 L274 70 L216 156Z', '#7ccf4a') +
        circ(140, 124, 76, '#7ccf4a') + '<path d="M72 150 q6 6 0 12 M208 150 q-6 6 0 12 M110 196 q4 6 -2 10" stroke="#4b9a26" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        path('M66 82 Q74 22 148 24 L236 70 Q248 84 232 90 Q150 70 66 82Z', t) + ell(150, 84, 80, 12, '#fff') + circ(240, 74, 14, '#fff', 4);
    } },
    hvac: { name: 'Tech Tim', skin: '#ffd2b0', fy: 112, md: 54, tint: '#8E1838', draw: function (t) {
      return shoulders('#2a3f6a') + path('M104 200 L140 232 L176 200', '#fff', 5) + circ(140, 258, 12, t, 4) +
        circ(60, 128, 14, '#ffd2b0') + circ(220, 128, 14, '#ffd2b0') + circ(140, 130, 74, '#ffd2b0') +
        path('M70 110 Q70 84 140 84 Q210 84 210 110 Q180 96 140 98 Q100 96 70 110Z', '#6b4426', 4) +
        path('M62 92 Q62 24 140 22 Q218 24 218 92Z', t) + '<rect x="52" y="86" width="176" height="18" rx="9" fill="' + shade(t, 0.15) + '"' + st(5) + '/>' +
        '<rect x="126" y="24" width="28" height="62" fill="rgba(255,255,255,.5)"/>';
    } },
    puppy: { name: 'Biscuit', skin: '#d9a66b', fy: 108, md: 62, tint: '#d6203a', draw: function (t) {
      return shoulders('#d9a66b') + path('M84 204 L140 250 L196 204 Q140 222 84 204Z', t) +
        path('M58 70 Q20 80 22 150 Q26 186 62 172 Q84 140 80 96Z', '#8a5a2e') + path('M222 70 Q260 80 258 150 Q254 186 218 172 Q196 140 200 96Z', '#8a5a2e') +
        ell(140, 124, 78, 74, '#d9a66b') + ell(104, 106, 28, 26, '#8a5a2e', 0) + ell(140, 156, 40, 30, '#f3d9b4', 4) + ell(140, 142, 17, 12, '#2a2a35', 3) +
        path('M96 66 Q116 22 168 28 Q196 36 192 70Z', t) + circ(182, 24, 11, '#fff', 4);
    } },
    present: { name: 'Gifty', skin: '#fff', fy: 128, md: 52, tint: '#d6203a', draw: function (t) {
      return '<rect x="44" y="78" width="192" height="192" rx="20" fill="' + t + '"' + st(5) + '/>' +
        '<rect x="44" y="78" width="192" height="30" rx="14" fill="' + shade(t, -0.18) + '"' + st(5) + '/>' +
        '<rect x="122" y="78" width="36" height="192" fill="#f5c518"' + st(5) + '/>' +
        ell(104, 64, 40, 24, '#f5c518') + ell(176, 64, 40, 24, '#f5c518') + circ(140, 72, 15, '#ffd95a', 4);
    } },
    tree: { name: 'Treena', skin: '#2e8b4a', fy: 140, md: 46, tint: '#d6203a', draw: function (t) {
      return '<rect x="118" y="236" width="44" height="44" fill="#8a5a2e"' + st(5) + '/>' +
        path('M140 62 L232 158 Q236 170 222 170 H58 Q44 170 48 158Z', '#2e9b52') +
        path('M140 108 L250 232 Q256 246 240 246 H40 Q24 246 30 232Z', '#35ab5e') +
        path('M140 14 L152 46 L186 50 L160 72 L168 106 L140 88 L112 106 L120 72 L94 50 L128 46Z', '#f5c518', 4) +
        circ(70, 224, 11, t, 4) + circ(214, 210, 11, shade(t, 0.3), 4) + circ(176, 94, 9, '#f5c518', 3) + circ(96, 132, 9, '#2f6fd0', 3);
    } },
    mug: { name: 'Cocoa', skin: '#fff', fy: 150, md: 50, tint: '#2f6fd0', draw: function (t) {
      return '<path d="M232 126 Q282 126 276 184 Q270 232 226 230" fill="none" stroke="' + S + '" stroke-width="30" stroke-linecap="round"/>' +
        '<path d="M232 126 Q282 126 276 184 Q270 232 226 230" fill="none" stroke="' + t + '" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M52 92 H228 V214 Q228 266 176 266 H104 Q52 266 52 214Z" fill="' + t + '"' + st(5) + '/>' +
        ell(140, 92, 88, 18, '#7a4a2a') + ell(104, 80, 22, 17, '#fff') + ell(150, 74, 24, 18, '#fff') + ell(182, 88, 16, 12, '#fff') +
        '<path d="M110 52 q-12 -16 0 -28 q12 -14 0 -26 M158 50 q-12 -16 0 -28 q12 -14 0 -26" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="6" stroke-linecap="round"/>';
    } }
  };
  var ORDER = ['snowman', 'elf', 'reindeer', 'gingerbread', 'penguin', 'santa', 'polarbear', 'nutcracker', 'gremlin', 'hvac', 'puppy', 'present', 'tree', 'mug'];

  /* ---- faces (drawn around 0,0 = between the eyes; mouth offset md) ---- */
  function eye(x, r, px, py, pr) { return circ(x, 0, r, '#fff', 4) + '<circle cx="' + (x + px) + '" cy="' + py + '" r="' + pr + '" fill="#1b1224"/><circle cx="' + (x + px - pr * 0.35) + '" cy="' + (py - pr * 0.4) + '" r="' + Math.max(1.6, pr * 0.34) + '" fill="#fff"/>'; }
  function arc(x1, y1, cx, cy, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2 + '" fill="none"' + st(5) + '/>'; }
  var EYES = {
    googly: function () { return eye(-26, 17, 5, 6, 7) + eye(26, 13, -3, -4, 6); },
    happy: function () { return arc(-42, 4, -27, -16, -12, 4) + arc(12, 4, 27, -16, 42, 4); },
    wide: function () { return eye(-26, 16, 0, 0, 5) + eye(26, 16, 0, 0, 5) + arc(-42, -26, -26, -38, -10, -28) + arc(10, -28, 26, -38, 42, -26); },
    wink: function () { return eye(-26, 15, 3, 2, 6) + arc(12, 2, 27, -14, 42, 2); },
    sly: function () { return '<path d="M-44 6 Q-27 -10 -10 6 Q-27 14 -44 6Z" fill="#fff"' + st(4) + '/><circle cx="-24" cy="5" r="5" fill="' + S + '"/><path d="M10 6 Q27 -10 44 6 Q27 14 10 6Z" fill="#fff"' + st(4) + '/><circle cx="30" cy="5" r="5" fill="' + S + '"/>' + arc(-46, -12, -28, -20, -8, -8) + arc(8, -8, 28, -20, 46, -12); },
    sleepy: function () { return arc(-42, -2, -27, 14, -12, -2) + arc(12, -2, 27, 14, 42, -2) + '<text x="50" y="-14" font-size="20" font-weight="800" fill="' + S + '">z</text>'; },
    derp: function () { return eye(-26, 19, -5, -7, 4) + eye(28, 9, 2, 2, 5); }
  };
  function mouthFn(kind) {
    return {
      grin: '<path d="M-32 -4 Q0 44 32 -4Z" fill="' + DARK_MOUTH + '"' + st(4) + '/><path d="M-24 -2 H24 L20 10 H-20Z" fill="#fff"/>',
      tongue: '<path d="M-30 -4 Q0 40 30 -4Z" fill="' + DARK_MOUTH + '"' + st(4) + '/><ellipse cx="8" cy="15" rx="12" ry="10" fill="#ff6b8a"' + st(3) + '/>',
      oh: '<ellipse cx="0" cy="12" rx="13" ry="18" fill="' + DARK_MOUTH + '"' + st(4) + '/>',
      smirk: '<path d="M-26 8 Q4 24 28 -8" fill="none"' + st(5) + '/>',
      meh: '<path d="M-20 10 H20" fill="none"' + st(5) + '/>',
      laugh: '<path d="M-36 -8 Q0 62 36 -8Z" fill="' + DARK_MOUTH + '"' + st(4) + '/><ellipse cx="0" cy="22" rx="16" ry="11" fill="#ff6b8a"/>'
    }[kind];
  }
  var FACES = [
    { id: 'goofy', name: 'Goofy', eyes: 'googly', mouth: 'tongue' },
    { id: 'joy', name: 'Happy', eyes: 'happy', mouth: 'grin' },
    { id: 'shock', name: 'Shocked', eyes: 'wide', mouth: 'oh' },
    { id: 'sly', name: 'Sneaky', eyes: 'sly', mouth: 'smirk' },
    { id: 'wink', name: 'Wink', eyes: 'wink', mouth: 'grin' },
    { id: 'sleepy', name: 'Sleepy', eyes: 'sleepy', mouth: 'meh' },
    { id: 'derp', name: 'Derp', eyes: 'derp', mouth: 'meh' },
    { id: 'laugh', name: 'LOL', eyes: 'happy', mouth: 'laugh' }
  ];
  function faceById(id) { for (var i = 0; i < FACES.length; i++) if (FACES[i].id === id) return FACES[i]; return FACES[1]; }

  var GEAR = [
    { id: 'none', name: 'None' }, { id: 'shades', name: 'Shades' }, { id: 'specs', name: 'Specs' }, { id: 'hearts', name: 'Hearts' },
    { id: 'stache', name: 'Stache' }, { id: 'clown', name: 'Clown nose' }, { id: 'freckles', name: 'Freckles' }, { id: 'bowtie', name: 'Bowtie' }
  ];
  function gearSvg(id, md) {
    if (id === 'shades') return '<path d="M-52 -14 H-4 V10 Q-4 22 -18 22 H-38 Q-52 22 -52 8Z" fill="#15151c"' + st(3) + '/><path d="M4 -14 H52 V8 Q52 22 38 22 H18 Q4 22 4 10Z" fill="#15151c"' + st(3) + '/><path d="M-6 -6 H6" stroke="' + S + '" stroke-width="5"/><path d="M-40 -8 l12 0 M12 -8 l12 0" stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"/>';
    if (id === 'specs') return '<circle cx="-26" cy="0" r="21" fill="rgba(255,255,255,.28)"' + st(4) + '/><circle cx="26" cy="0" r="21" fill="rgba(255,255,255,.28)"' + st(4) + '/><path d="M-5 -2 H5" stroke="' + S + '" stroke-width="4"/>';
    if (id === 'hearts') { var h = function (x) { return '<path d="M' + x + ' 20 C' + (x - 34) + ' 0 ' + (x - 28) + ' -26 ' + x + ' -10 C' + (x + 28) + ' -26 ' + (x + 34) + ' 0 ' + x + ' 20Z" fill="#ff4f86"' + st(3) + '/>'; }; return h(-27) + h(27); }
    if (id === 'stache') return '<path d="M-38 ' + (md - 14) + ' Q-18 ' + (md - 40) + ' 0 ' + (md - 22) + ' Q18 ' + (md - 40) + ' 38 ' + (md - 14) + ' Q18 ' + (md - 2) + ' 0 ' + (md - 14) + ' Q-18 ' + (md - 2) + ' -38 ' + (md - 14) + 'Z" fill="#4a2a1a"' + st(4) + '/>';
    if (id === 'clown') return circ(0, Math.round(md / 2) + 6, 14, '#e5262c', 4) + circ(-4, Math.round(md / 2) + 1, 4, 'rgba(255,255,255,.75)', 0);
    if (id === 'freckles') return [[-44, 30], [-34, 36], [-26, 28], [26, 28], [34, 36], [44, 30]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="#a8623a"/>'; }).join('');
    return '';
  }

  /* ---- data rules ---- */
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }
  var LEGACY = { elf: 'elf', reindeer: 'reindeer', santa: 'santa', snowman: 'snowman', gingerbread: 'gingerbread', penguin: 'penguin', nutcracker: 'nutcracker', tudi: 'hvac', chiller: 'hvac', inflatable: 'snowman', monster: 'gremlin', tree: 'tree' };
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function tintOk(t) { for (var i = 0; i < TINTS.length; i++) if (TINTS[i].id === t) return true; return false; }
  function gearOk(g) { for (var i = 0; i < GEAR.length; i++) if (GEAR[i].id === g) return true; return false; }
  function faceOk(f) { for (var i = 0; i < FACES.length; i++) if (FACES[i].id === f) return true; return false; }

  function randomBuddy() {
    var id = pick(ORDER);
    return { buddy: id, tint: pick(TINTS).id, face: pick(FACES).id, gear: Math.random() < 0.55 ? 'none' : pick(GEAR).id };
  }

  var origNormalize = Tudi.avatar.normalize;
  function normalize(input) {
    var base = origNormalize(input);
    var src = input || {};
    var fresh = !input;
    var pickId = src.buddy && BUDDIES[src.buddy] ? src.buddy : null;
    if (!pickId) {
      pickId = LEGACY[src.costume] || ORDER[hash(String(src.skin || '') + String(src.hair || '') + String(src.hairColor || '')) % ORDER.length];
      if (fresh) pickId = randomBuddy().buddy;
    }
    base.buddy = pickId;
    base.tint = tintOk(src.tint) ? src.tint : (fresh ? pick(TINTS).id : BUDDIES[pickId].tint);
    base.face = faceOk(src.face) ? src.face : (fresh ? pick(FACES).id : FACES[hash(String(src.eyes || '') + String(src.mouth || '')) % FACES.length].id);
    base.gear = gearOk(src.gear) ? src.gear : 'none';
    base.photo = '';
    return base;
  }

  /* ---- drawing: shaded, glossy, on a dark neon backdrop ---- */
  var uid = 0;
  var HL = { present: [92, 116], tree: [108, 118], mug: [96, 128] };
  function shadeFills(markup, id) {
    var seen = {};
    var out = markup.replace(/fill="#([0-9a-fA-F]{3,6})"/g, function (m, hex) {
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      hex = hex.toLowerCase();
      seen[hex] = true;
      return 'fill="url(#' + id + 'g' + hex + ')"';
    });
    var defs = Object.keys(seen).map(function (hex) {
      var c = '#' + hex;
      return '<radialGradient id="' + id + 'g' + hex + '" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="' + shade(c, 0.42) + '"/><stop offset="0.45" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, -0.36) + '"/></radialGradient>';
    }).join('');
    return { markup: out, defs: defs };
  }
  function techBackdrop(id, tint) {
    var lines = '';
    for (var i = 1; i < 14; i++) lines += '<path d="M' + (i * 20) + ' 0 V280 M0 ' + (i * 20) + ' H280"/>';
    return '<rect width="280" height="280" fill="url(#' + id + 'bg)"/>' +
      '<g stroke="' + tint + '" stroke-width="0.6" opacity="0.16">' + lines + '</g>' +
      '<circle cx="140" cy="150" r="118" fill="url(#' + id + 'glow)"/>' +
      '<circle cx="140" cy="140" r="122" fill="none" stroke="' + shade(tint, 0.2) + '" stroke-width="1.6" stroke-dasharray="3 9" opacity="0.55"/>' +
      '<path d="M22 96 A128 128 0 0 1 96 22" fill="none" stroke="' + shade(tint, 0.35) + '" stroke-width="3" stroke-linecap="round" opacity="0.9"/>' +
      '<path d="M258 184 A128 128 0 0 1 184 258" fill="none" stroke="' + shade(tint, 0.35) + '" stroke-width="3" stroke-linecap="round" opacity="0.9"/>' +
      '<ellipse cx="140" cy="272" rx="104" ry="12" fill="' + tint + '" opacity="0.5"/>';
  }
  function portrait(avatar, opts) {
    opts = opts || {};
    var a = normalize(avatar);
    var b = BUDDIES[a.buddy];
    var f = faceById(a.face);
    var id = 'bd' + (uid++);
    var body = b.draw(a.tint);
    var face = '<g transform="translate(140 ' + b.fy + ')">' + EYES[f.eyes]() +
      '<g transform="translate(0 ' + b.md + ')">' + mouthFn(f.mouth) + '</g>' + gearSvg(a.gear, b.md) + '</g>';
    var bow = a.gear === 'bowtie' ? '<g transform="translate(140 214)">' + path('M0 0 L-34 -16 V16Z', '#f5c518', 4) + path('M0 0 L34 -16 V16Z', '#f5c518', 4) + circ(0, 0, 9, '#d6203a', 4) + '</g>' : '';
    var hl = HL[a.buddy] || [112, b.fy - 36];
    var gloss = '<ellipse cx="' + hl[0] + '" cy="' + hl[1] + '" rx="40" ry="19" fill="url(#' + id + 'h)" transform="rotate(-26 ' + hl[0] + ' ' + hl[1] + ')"/>';
    var shaded = shadeFills(body, id);
    var faceShaded = shadeFills(face + bow, id);
    var defs = '<defs>' + shaded.defs + faceShaded.defs +
      '<radialGradient id="' + id + 'bg" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="#1d3566"/><stop offset="1" stop-color="#060b19"/></radialGradient>' +
      '<radialGradient id="' + id + 'glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + a.tint + '" stop-opacity="0.55"/><stop offset="1" stop-color="' + a.tint + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + id + 'f" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="' + shade(a.tint, 0.1) + '" flood-opacity="0.6"/></filter></defs>';
    var bg = opts.bg === false ? '' : techBackdrop(id, a.tint);
    return '<svg viewBox="0 0 280 280" class="avatar-svg buddy-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + defs + bg +
      '<g filter="url(#' + id + 'f)"><g transform="translate(25 44) scale(0.82)">' + shaded.markup + gloss + faceShaded.markup + '</g></g></svg>';
  }

  /* ---- animated figure (replaces the old cast) ---- */
  var figures = [];
  var POSE_MAP = { disco: 'dance', robot: 'jig', floss: 'dance', jazz: 'dance', belly: 'jig', slip: 'flop', hop: 'hop', jig: 'jig', cheer: 'cheer', flop: 'flop', combo: 'combo', dance: 'dance', idle: 'idle' };
  function setPose(el, name) {
    el.className = el.className.replace(/\bbf-[a-z]+\b/g, '').trim() + ' bf-' + (POSE_MAP[name] || 'idle');
  }
  function mount(el, avatar, pose) {
    el.innerHTML = '<div class="buddy-fig">' + portrait(avatar) + '</div>';
    var fig = el.firstChild;
    setPose(fig, pose || 'idle');
    fig.classList.add('buddy-fig');
    figures = figures.filter(function (f) { return document.body.contains(f); });
    figures.push(fig);
    return fig;
  }
  var poseTimer = 0;
  function pose(name) {
    figures = figures.filter(function (f) { return document.body.contains(f); });
    figures.forEach(function (f) { setPose(f, name); });
    clearTimeout(poseTimer);
    var hold = (name === 'dance' || name === 'disco') ? 1700 : 1200;
    poseTimer = setTimeout(function () { figures.forEach(function (f) { if (document.body.contains(f)) setPose(f, 'idle'); }); }, hold);
  }

  /* ---- runner (Avatar Dash) ---- */
  function runner(avatar) {
    var a = normalize(avatar), b = BUDDIES[a.buddy];
    var shirt = shade(a.tint, -0.1), pants = '#2a3550', shoes = '#f5c518', skin = b.skin;
    var head = portrait(a, { bg: false }).replace('viewBox="0 0 280 280"', 'viewBox="10 -4 260 244"');
    var body =
      '<svg class="kr-body" viewBox="0 0 60 50" aria-hidden="true">' +
      '<g class="kr-leg kr-leg-b" style="transform-origin:26px 24px"><rect x="23" y="22" width="7" height="22" rx="3.5" fill="' + pants + '" stroke="#fff" stroke-opacity="0.55" stroke-width="1.2"/><ellipse cx="27" cy="46" rx="6.5" ry="3.6" fill="' + shoes + '" stroke="#0004" stroke-width="1"/></g>' +
      '<g class="kr-arm kr-arm-b" style="transform-origin:22px 8px"><rect x="19" y="6" width="6" height="18" rx="3" fill="' + shirt + '" stroke="#0003" stroke-width="1"/><circle cx="22" cy="25" r="3.6" fill="' + skin + '"/></g>' +
      '<rect x="17" y="4" width="26" height="24" rx="9" fill="' + shirt + '" stroke="#0003" stroke-width="1.2"/>' +
      '<g class="kr-leg kr-leg-f" style="transform-origin:34px 24px"><rect x="31" y="22" width="7" height="22" rx="3.5" fill="' + pants + '" stroke="#fff" stroke-opacity="0.55" stroke-width="1.2"/><ellipse cx="35" cy="46" rx="6.5" ry="3.6" fill="' + shoes + '" stroke="#0004" stroke-width="1"/></g>' +
      '<g class="kr-arm kr-arm-f" style="transform-origin:38px 8px"><rect x="35" y="6" width="6" height="18" rx="3" fill="' + shirt + '" stroke="#0003" stroke-width="1"/><circle cx="38" cy="25" r="3.6" fill="' + skin + '"/></g>' +
      '</svg>';
    return '<div class="kid-runner"><div class="kr-head">' + head + '</div>' + body + '</div>';
  }

  /* ---- picker: four rows, one screen ---- */
  function mountPicker(container, initial, onChange) {
    var current = normalize(initial);
    container.innerHTML = '';
    container.classList.add('buddy-picker');

    var preview = document.createElement('div');
    preview.className = 'bp-preview';
    var nameLine = document.createElement('p');
    nameLine.className = 'bp-name';
    var surprise = document.createElement('button');
    surprise.type = 'button';
    surprise.className = 'btn btn-ghost btn-small bp-surprise';
    surprise.textContent = '🎲 Surprise me';
    var top = document.createElement('div');
    top.className = 'bp-top';
    top.appendChild(preview);
    var side = document.createElement('div');
    side.className = 'bp-side';
    side.appendChild(nameLine);
    side.appendChild(surprise);
    top.appendChild(side);
    container.appendChild(top);

    function row(title) {
      var wrap = document.createElement('div');
      wrap.className = 'bp-row';
      var h = document.createElement('p');
      h.className = 'bp-label';
      h.textContent = title;
      var tiles = document.createElement('div');
      tiles.className = 'bp-tiles';
      wrap.appendChild(h);
      wrap.appendChild(tiles);
      container.appendChild(wrap);
      return tiles;
    }
    var rowBuddy = row('1. Pick a buddy');
    var rowTint = row('2. Pick a color');
    var rowFace = row('3. Pick a silly face');
    var rowGear = row('4. Add some gear');

    function opt(parent, key, value, label, inner, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bp-tile ' + (cls || '');
      b.setAttribute('data-key', key);
      b.setAttribute('data-value', value);
      b.setAttribute('aria-label', label);
      b.innerHTML = inner;
      b.addEventListener('click', function () {
        current[key] = value;
        if (key === 'buddy') current.tint = current.tint; // keep chosen color
        if (Tudi.audio) Tudi.audio.play('tap');
        paint();
        bump();
      });
      parent.appendChild(b);
    }
    ORDER.forEach(function (id) { opt(rowBuddy, 'buddy', id, BUDDIES[id].name, '<span class="bp-art"></span><span class="bp-cap">' + BUDDIES[id].name + '</span>', 'bp-big'); });
    TINTS.forEach(function (t) { opt(rowTint, 'tint', t.id, t.name, '<span class="bp-swatch" style="background:' + t.id + '"></span>', 'bp-small'); });
    FACES.forEach(function (f) { opt(rowFace, 'face', f.id, f.name, '<span class="bp-art"></span><span class="bp-cap">' + f.name + '</span>', 'bp-big'); });
    GEAR.forEach(function (g) { opt(rowGear, 'gear', g.id, g.name, '<span class="bp-art"></span><span class="bp-cap">' + g.name + '</span>', 'bp-big'); });

    function bump() {
      var fig = preview.firstChild;
      if (fig) { setPose(fig, 'hop'); setTimeout(function () { setPose(fig, 'idle'); }, 500); }
    }
    function paint() {
      preview.innerHTML = '';
      mount(preview, current, 'idle');
      nameLine.textContent = BUDDIES[current.buddy].name + ' the ' + faceById(current.face).name;
      Array.prototype.forEach.call(container.querySelectorAll('.bp-tile'), function (b) {
        var key = b.getAttribute('data-key'), val = b.getAttribute('data-value');
        b.classList.toggle('is-on', current[key] === val);
        var art = b.querySelector('.bp-art');
        if (!art) return;
        if (!art.getAttribute('data-done') || key === 'buddy' || key === 'face' || key === 'gear') {
          var sample = JSON.parse(JSON.stringify(current));
          sample[key] = val;
          if (key === 'face' || key === 'gear' || key === 'buddy') art.innerHTML = portrait(sample, { bg: false });
          art.setAttribute('data-done', '1');
        }
      });
      if (onChange) onChange(normalize(current));
    }
    surprise.addEventListener('click', function () {
      var r = randomBuddy();
      current.buddy = r.buddy; current.tint = r.tint; current.face = r.face; current.gear = r.gear;
      if (Tudi.audio) Tudi.audio.play('tap');
      paint(); bump();
    });
    preview.addEventListener('click', bump);
    paint();
    return { getValue: function () { return normalize(current); } };
  }

  Tudi.avatar.normalize = normalize;
  Tudi.avatar.render = portrait;
  Tudi.avatar.mount = mount;
  Tudi.avatar.runner = runner;
  Tudi.avatar.mountPicker = mountPicker;
  Tudi.avatar.surprise = function (current) { var r = randomBuddy(); var n = JSON.parse(JSON.stringify(current || {})); n.buddy = r.buddy; n.tint = r.tint; n.face = r.face; n.gear = r.gear; return normalize(n); };
  Tudi.avatar.buddies = { order: ORDER, data: BUDDIES, tints: TINTS, faces: FACES, gear: GEAR };
  Tudi.cast = Tudi.cast || {};
  Tudi.cast.mount = mount;
  Tudi.cast.pose = pose;
  Tudi.cast.paintTiles = function () {};
  Tudi.cast.enhanceBuilder = function () {};
})(window.Tudi = window.Tudi || {});
