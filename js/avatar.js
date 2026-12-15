(function (Tudi) {
  'use strict';

  /**
   * Illustrated avatars from DiceBear Avataaars (Pablo Stanley), vendored in
   * js/vendor/dicebear-avataaars.js. Tudi hard hat, Santa hat, safety vest,
   * and holiday sweater are extra layers drawn on top. See the license file
   * next to the vendor bundle.
   */
  var SKINS = ['ffdbb4', 'edb98a', 'f8d25c', 'fd9841', 'd08b5b', 'ae5d29', '8d5524', '614335'];
  var HAIR = [
    { id: 'shortRound', label: 'Crop', g: 'b' },
    { id: 'shortWaved', label: 'Wave', g: 'b' },
    { id: 'shortCurly', label: 'Curly crop', g: 'b' },
    { id: 'shortFlat', label: 'Flat top', g: 'b' },
    { id: 'theCaesar', label: 'Caesar', g: 'b' },
    { id: 'theCaesarAndSidePart', label: 'Side part', g: 'b' },
    { id: 'sides', label: 'Sides', g: 'b' },
    { id: 'shavedSides', label: 'Fade', g: 'b' },
    { id: 'shaggy', label: 'Shag', g: 'b' },
    { id: 'dreads01', label: 'Locs', g: 'x' },
    { id: 'fro', label: 'Fro', g: 'x' },
    { id: 'bob', label: 'Bob', g: 'g' },
    { id: 'longButNotTooLong', label: 'Long', g: 'g' },
    { id: 'straight01', label: 'Straight', g: 'g' },
    { id: 'straight02', label: 'Straight 2', g: 'g' },
    { id: 'straightAndStrand', label: 'Strand', g: 'g' },
    { id: 'curvy', label: 'Curvy', g: 'g' },
    { id: 'curly', label: 'Curls', g: 'g' },
    { id: 'bun', label: 'Bun', g: 'g' },
    { id: 'bigHair', label: 'Volume', g: 'g' },
    { id: 'frida', label: 'Flower', g: 'g' },
    { id: 'froBand', label: 'Fro band', g: 'g' },
    { id: 'miaWallace', label: 'Bangs', g: 'g' }
  ];
  function hairFor(gender) {
    return HAIR.filter(function (h) { return h.g === 'x' || h.g === (gender === 'girl' ? 'g' : 'b'); });
  }
  var HAIR_COLORS = ['2c1b14', '4a3128', '8d5524', 'c45c26', 'e6c36a', 'e8e4de', 'e82429', '1a4f86'];
  var EYES = [
    { id: 'happy', label: 'Happy' },
    { id: 'default', label: 'Open' },
    { id: 'squint', label: 'Squint' },
    { id: 'wink', label: 'Wink' },
    { id: 'surprised', label: 'Wide' },
    { id: 'hearts', label: 'Hearts' }
  ];
  var BROWS = [
    { id: 'defaultNatural', label: 'Soft' },
    { id: 'raisedExcited', label: 'Lifted' },
    { id: 'flatNatural', label: 'Flat' },
    { id: 'angryNatural', label: 'Stern' },
    { id: 'sadConcernedNatural', label: 'Soft frown' }
  ];
  var MOUTHS = [
    { id: 'smile', label: 'Smile' },
    { id: 'twinkle', label: 'Grin' },
    { id: 'tongue', label: 'Tongue' },
    { id: 'serious', label: 'Serious' },
    { id: 'screamOpen', label: 'Surprised' }
  ];
  var FACIAL = [
    { id: 'none', label: 'None' },
    { id: 'beardLight', label: 'Stubble' },
    { id: 'beardMedium', label: 'Beard' },
    { id: 'beardMajestic', label: 'Full' },
    { id: 'moustacheFancy', label: 'Moustache' }
  ];
  var GLASSES = [
    { id: 'none', label: 'None' },
    { id: 'star', label: 'Star shades' },
    { id: 'heart', label: 'Heart glasses' },
    { id: 'sunglasses', label: 'Sunglasses' },
    { id: 'round', label: 'Round' },
    { id: 'prescription02', label: 'Frames' },
    { id: 'wayfarers', label: 'Wayfarers' }
  ];
  var HATS = [
    { id: 'none', label: 'No hat' },
    { id: 'crown', label: 'Gold crown' },
    { id: 'antlers', label: 'Antlers' },
    { id: 'elf', label: 'Elf hat' },
    { id: 'santa', label: 'Santa hat' },
    { id: 'hardhat', label: 'Hard hat' },
    { id: 'catears', label: 'Cat ears' },
    { id: 'wizard', label: 'Wizard hat' },
    { id: 'bow', label: 'Bow' },
    { id: 'beanie', label: 'Beanie' },
    { id: 'cap', label: 'Cap' }
  ];
  var OUTFITS = [
    { id: 'sweater', label: 'Holiday sweater' },
    { id: 'vest', label: 'Safety vest' },
    { id: 'polo', label: 'Tudi polo' },
    { id: 'hoodie', label: 'Hoodie' },
    { id: 'cape', label: 'Superhero cape' }
  ];
  var BACKDROPS = [
    { id: 'midnight', label: 'Midnight Snow' },
    { id: 'northpole', label: 'North Pole' },
    { id: 'candy', label: 'Candy Swirl' },
    { id: 'starry', label: 'Starry Gold' },
    { id: 'tudiglow', label: 'Tudi Glow' },
    { id: 'aurora', label: 'Aurora Rainbow' }
  ];
  var BACKGROUNDS = ['10233f', 'e82429', '1a4f86', '12352a', '3a2158', 'f4efe6', '1c2430', '6fd4ff'];

  var DEFAULTS = {
    v: 2,
    gender: 'boy',
    skin: 'edb98a',
    hair: 'shortRound',
    hairColor: '4a3128',
    eyes: 'happy',
    brows: 'defaultNatural',
    mouth: 'smile',
    facialHair: 'none',
    glasses: 'none',
    hat: 'hardhat',
    outfit: 'polo',
    background: '10233f',
    backdrop: 'midnight'
  };

  function ids(list) {
    return list.map(function (item) { return item.id; });
  }

  function has(list, id) {
    return list.indexOf(id) !== -1;
  }

  function hex6(value) {
    var raw = String(value || '').replace('#', '').toLowerCase();
    return /^[0-9a-f]{6}$/.test(raw) ? raw : '';
  }

  function nearest(hex, choices) {
    var src = hex6(hex);
    if (!src) return choices[0];
    if (has(choices, src)) return src;
    var best = choices[0];
    var bestDist = Infinity;
    var sr = parseInt(src.slice(0, 2), 16);
    var sg = parseInt(src.slice(2, 4), 16);
    var sb = parseInt(src.slice(4, 6), 16);
    choices.forEach(function (choice) {
      var dr = sr - parseInt(choice.slice(0, 2), 16);
      var dg = sg - parseInt(choice.slice(2, 4), 16);
      var db = sb - parseInt(choice.slice(4, 6), 16);
      var dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = choice;
      }
    });
    return best;
  }

  function sanitize(src) {
    return {
      v: 2,
      gender: src.gender === 'girl' ? 'girl' : 'boy',
      skin: has(SKINS, src.skin) ? src.skin : nearest(src.skin, SKINS),
      hair: has(ids(HAIR), src.hair) ? src.hair : DEFAULTS.hair,
      hairColor: has(HAIR_COLORS, src.hairColor) ? src.hairColor : nearest(src.hairColor, HAIR_COLORS),
      eyes: has(ids(EYES), src.eyes) ? src.eyes : DEFAULTS.eyes,
      brows: has(ids(BROWS), src.brows) ? src.brows : DEFAULTS.brows,
      mouth: has(ids(MOUTHS), src.mouth) ? src.mouth : DEFAULTS.mouth,
      facialHair: 'none',
      glasses: has(ids(GLASSES), src.glasses) ? src.glasses : 'none',
      hat: has(ids(HATS), src.hat) ? src.hat : 'none',
      outfit: has(ids(OUTFITS), src.outfit) ? src.outfit : 'polo',
      background: has(BACKGROUNDS, src.background) ? src.background : nearest(src.background, BACKGROUNDS),
      backdrop: has(ids(BACKDROPS), src.backdrop) ? src.backdrop : 'midnight'
    };
  }

  function migrate(src) {
    var hairMap = {
      bald: 'theCaesar',
      short: 'shortRound',
      side: 'theCaesarAndSidePart',
      long: 'longButNotTooLong',
      curly: 'curly',
      puff: 'fro',
      bun: 'bun'
    };
    var faceMap = {
      smile: { eyes: 'happy', brows: 'defaultNatural', mouth: 'smile' },
      grin: { eyes: 'happy', brows: 'raisedExcited', mouth: 'twinkle' },
      wink: { eyes: 'wink', brows: 'defaultNatural', mouth: 'smile' },
      oh: { eyes: 'surprised', brows: 'raisedExcited', mouth: 'screamOpen' }
    };
    var hatMap = { none: 'none', hardhat: 'hardhat', santa: 'santa', cap: 'cap', beanie: 'beanie' };
    var shirt = String(src.shirt || '').toLowerCase();
    var outfit = 'polo';
    if (shirt.indexOf('3768a0') !== -1 || shirt.indexOf('2a1c1c') !== -1) outfit = 'hoodie';
    if (shirt.indexOf('f5c518') !== -1 || shirt.indexOf('f08a5d') !== -1) outfit = 'vest';
    var face = faceMap[src.face] || faceMap.smile;
    return sanitize({
      v: 2,
      skin: src.skin,
      hair: hairMap[src.hair] || 'shortRound',
      hairColor: src.hairColor,
      eyes: face.eyes,
      brows: face.brows,
      mouth: face.mouth,
      facialHair: 'none',
      glasses: 'none',
      hat: hatMap[src.hat] || 'hardhat',
      outfit: outfit,
      background: '10233f',
      backdrop: 'midnight'
    });
  }

  var COSTUME_IDS = ['avatar', 'elf', 'reindeer', 'santa', 'snowman', 'gingerbread', 'penguin', 'nutcracker', 'tudi', 'chiller', 'inflatable', 'monster', 'tree'];

  function normalize(input) {
    var base;
    if (!input) base = sanitize(DEFAULTS);
    else if (input.v === 2) base = sanitize(input);
    else if (input.skin || input.hair || input.hat || input.shirt || input.face) base = migrate(input);
    else base = sanitize(DEFAULTS);
    var costume = input && input.costume;
    base.costume = COSTUME_IDS.indexOf(costume) === -1 ? 'avatar' : costume;
    var photo = input && typeof input.photo === 'string' ? input.photo : '';
    base.photo = photo.indexOf('data:image/') === 0 && photo.length < 300000 ? photo : '';
    return base;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function randomAvatar() {
    var gender = Math.random() < 0.5 ? 'girl' : 'boy';
    return sanitize({
      v: 2,
      gender: gender,
      skin: pick(SKINS),
      hair: pick(hairFor(gender)).id,
      hairColor: pick(HAIR_COLORS),
      eyes: pick(EYES).id,
      brows: pick(BROWS).id,
      mouth: pick(MOUTHS).id,
      facialHair: 'none',
      glasses: Math.random() < 0.75 ? 'none' : pick(GLASSES).id,
      hat: pick(HATS).id,
      outfit: pick(OUTFITS).id,
      background: pick(BACKGROUNDS),
      backdrop: pick(BACKDROPS).id
    });
  }

  function surprise(current) {
    var next = randomAvatar();
    next.gender = current && current.gender ? current.gender : next.gender;
    next.hair = pick(hairFor(next.gender)).id;
    next.costume = pick(COSTUME_IDS);
    next.photo = current && current.photo ? current.photo : '';
    return normalize(next);
  }

  var gearSeq = 0;

  function starPoints(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = (Math.PI / 5) * i - Math.PI / 2;
      var rr = i % 2 === 0 ? r : r * 0.42;
      pts.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
    }
    return pts.join(' ');
  }

  function heartPath(cx, cy, s) {
    return 'M' + cx + ' ' + (cy + s * 0.55) +
      ' C' + (cx - s) + ' ' + (cy - s * 0.05) + ' ' + (cx - s * 0.85) + ' ' + (cy - s * 0.95) + ' ' + cx + ' ' + (cy - s * 0.32) +
      ' C' + (cx + s * 0.85) + ' ' + (cy - s * 0.95) + ' ' + (cx + s) + ' ' + (cy - s * 0.05) + ' ' + cx + ' ' + (cy + s * 0.55) + ' Z';
  }

  function overlay(avatar) {
    var g = 'av' + (++gearSeq);
    var parts = '<defs>' +
      '<linearGradient id="' + g + 'gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset="0.5" stop-color="#f0c14a"/><stop offset="1" stop-color="#b8860b"/></linearGradient>' +
      '<linearGradient id="' + g + 'hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#a10e18"/></linearGradient>' +
      '<linearGradient id="' + g + 'elf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffb4"/><stop offset="1" stop-color="#0e7a3a"/></linearGradient>' +
      '<linearGradient id="' + g + 'wiz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a8cff"/><stop offset="1" stop-color="#2a1d78"/></linearGradient>' +
      '<linearGradient id="' + g + 'vest" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#f5c518"/><stop offset="0.7" stop-color="#fff6c2"/><stop offset="1" stop-color="#e2b000"/></linearGradient>' +
      '<filter id="' + g + 'glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
    parts += '<ellipse cx="98" cy="150" rx="13" ry="8" fill="#ff6b81" opacity="0.32"/><ellipse cx="182" cy="150" rx="13" ry="8" fill="#ff6b81" opacity="0.32"/>';
    if (avatar.hat === 'hardhat') {
      parts += '<g>' +
        '<path d="M86 88 C90 34 118 18 140 18 C162 18 190 34 194 88" fill="url(#' + g + 'gold)" stroke="#8a6200" stroke-width="3"/>' +
        '<path d="M104 70 C118 40 162 40 176 70" fill="#fff" opacity="0.35"/>' +
        '<rect x="56" y="80" width="168" height="16" rx="7" fill="#e2b000" stroke="#8a6200" stroke-width="3"/>' +
        '<path d="M68 86 H212" stroke="#fff6c2" stroke-width="3" opacity="0.75"/>' +
        '<rect x="126" y="28" width="28" height="14" rx="3" fill="#c99400" stroke="#8a6200" stroke-width="2"/>' +
        '</g>';
    } else if (avatar.hat === 'santa') {
      parts += '<g>' +
        '<path d="M72 90 C104 62 156 18 220 58" fill="url(#' + g + 'hat)" stroke="#7a1020" stroke-width="3"/>' +
        '<path d="M120 48 C150 30 190 36 214 56" fill="#fff" opacity="0.22"/>' +
        '<circle cx="220" cy="56" r="14" fill="#fff" stroke="#d5dee8" stroke-width="2"/>' +
        '<ellipse cx="215" cy="52" rx="4" ry="2.5" fill="#fff" opacity="0.5"/>' +
        '<path d="M62 82 Q140 108 216 74" fill="#fff" stroke="#d5dee8" stroke-width="2"/>' +
        '<path d="M78 84 Q140 74 196 82" fill="none" stroke="#f4f7fb" stroke-width="3" opacity="0.7"/>' +
        '</g>';
    } else if (avatar.hat === 'crown') {
      parts += '<g>' +
        '<path d="M66 94 L84 40 L112 74 L140 24 L168 74 L196 40 L214 94 Z" fill="url(#' + g + 'gold)" stroke="#8a6200" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="62" y="88" width="156" height="16" rx="5" fill="#e6b422" stroke="#8a6200" stroke-width="3"/>' +
        '<path d="M72 94 H208" stroke="#fff6c2" stroke-width="3" opacity="0.8"/>' +
        '<circle cx="140" cy="50" r="6" fill="#e82429" stroke="#fff" stroke-width="1.5"/>' +
        '<circle cx="108" cy="76" r="5" fill="#6fd4ff" stroke="#fff" stroke-width="1"/>' +
        '<circle cx="172" cy="76" r="5" fill="#7dffb0" stroke="#fff" stroke-width="1"/>' +
        '</g>';
    } else if (avatar.hat === 'antlers') {
      parts += '<g fill="none" stroke-linecap="round">' +
        '<path d="M112 86 Q78 28 98 16" stroke="#4a2a14" stroke-width="10"/>' +
        '<path d="M112 86 Q78 28 98 16" stroke="#c48a58" stroke-width="5"/>' +
        '<path d="M96 48 Q72 36 84 18" stroke="#4a2a14" stroke-width="7"/>' +
        '<path d="M96 48 Q72 36 84 18" stroke="#e0b080" stroke-width="3"/>' +
        '<path d="M108 62 Q128 40 118 24" stroke="#4a2a14" stroke-width="6"/>' +
        '<path d="M108 62 Q128 40 118 24" stroke="#e0b080" stroke-width="3"/>' +
        '<path d="M168 86 Q202 28 182 16" stroke="#4a2a14" stroke-width="10"/>' +
        '<path d="M168 86 Q202 28 182 16" stroke="#c48a58" stroke-width="5"/>' +
        '<path d="M184 48 Q208 36 196 18" stroke="#4a2a14" stroke-width="7"/>' +
        '<path d="M184 48 Q208 36 196 18" stroke="#e0b080" stroke-width="3"/>' +
        '<path d="M172 62 Q152 40 162 24" stroke="#4a2a14" stroke-width="6"/>' +
        '<path d="M172 62 Q152 40 162 24" stroke="#e0b080" stroke-width="3"/>' +
        '</g>';
    } else if (avatar.hat === 'elf') {
      parts += '<g>' +
        '<path d="M76 98 Q96 18 154 28 Q214 6 224 54" fill="url(#' + g + 'elf)" stroke="#0c5a30" stroke-width="3"/>' +
        '<path d="M130 36 Q160 24 200 42" fill="#fff" opacity="0.22"/>' +
        '<circle cx="224" cy="52" r="12" fill="url(#' + g + 'gold)" stroke="#8a6200" stroke-width="2"/>' +
        '<ellipse cx="220" cy="48" rx="3.5" ry="2" fill="#fff" opacity="0.85"/>' +
        '<path d="M64 90 Q140 114 210 84" fill="#fff" stroke="#d5dee8" stroke-width="2"/>' +
        '</g>';
    } else if (avatar.hat === 'catears') {
      parts += '<g>' +
        '<path d="M78 104 L98 26 L130 94 Z" fill="#3a2a22" stroke="#2a1c16" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M92 90 L104 44 L118 84 Z" fill="#ffb7c8"/>' +
        '<path d="M202 104 L182 26 L150 94 Z" fill="#3a2a22" stroke="#2a1c16" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M188 90 L176 44 L162 84 Z" fill="#ffb7c8"/>' +
        '</g>';
    } else if (avatar.hat === 'wizard') {
      parts += '<g>' +
        '<path d="M140 4 L202 100 H78 Z" fill="url(#' + g + 'wiz)" stroke="#1a1048" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M140 4 L170 72 H140 Z" fill="#fff" opacity="0.2"/>' +
        '<ellipse cx="140" cy="102" rx="80" ry="16" fill="#3a2a8a" stroke="#1a1048" stroke-width="3"/>' +
        '<circle cx="124" cy="46" r="3.5" fill="#ffe27a"/>' +
        '<circle cx="152" cy="62" r="2.5" fill="#fff"/>' +
        '<circle cx="136" cy="78" r="2.2" fill="#ffe27a"/>' +
        '<path d="M118 102 H162" stroke="#c9b6ff" stroke-width="2" opacity="0.7"/>' +
        '</g>';
    } else if (avatar.hat === 'bow') {
      parts += '<g transform="translate(198 86)">' +
        '<path d="M0 8 Q-32 -10 -20 16 Q-34 36 0 22 Q34 36 20 16 Q32 -10 0 8 Z" fill="#ff5a8a" stroke="#a01848" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M-16 6 Q-8 2 -4 10" fill="none" stroke="#fff" stroke-width="2" opacity="0.65"/>' +
        '<circle r="6" fill="#ffe27a" stroke="#a01848" stroke-width="2"/>' +
        '</g>';
    }
    if (avatar.glasses === 'star') {
      parts += '<g>' +
        '<path d="M118 118 H162" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>' +
        '<polygon points="' + starPoints(100, 118, 22) + '" fill="#1a1a1a" stroke="url(#' + g + 'gold)" stroke-width="3"/>' +
        '<polygon points="' + starPoints(180, 118, 22) + '" fill="#1a1a1a" stroke="url(#' + g + 'gold)" stroke-width="3"/>' +
        '<polygon points="' + starPoints(94, 112, 7) + '" fill="#fff" opacity="0.35"/>' +
        '<polygon points="' + starPoints(174, 112, 7) + '" fill="#fff" opacity="0.35"/>' +
        '</g>';
    } else if (avatar.glasses === 'heart') {
      parts += '<g>' +
        '<path d="M118 112 H162" stroke="#a01848" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="' + heartPath(100, 114, 18) + '" fill="#ff4d7a" stroke="#a01848" stroke-width="2"/>' +
        '<path d="' + heartPath(180, 114, 18) + '" fill="#ff4d7a" stroke="#a01848" stroke-width="2"/>' +
        '<ellipse cx="94" cy="106" rx="4" ry="2" fill="#fff" opacity="0.7"/>' +
        '<ellipse cx="174" cy="106" rx="4" ry="2" fill="#fff" opacity="0.7"/>' +
        '</g>';
    }
    if (avatar.outfit === 'polo') {
      parts += '<path d="M124 198 l16 16 16-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    } else if (avatar.outfit === 'vest') {
      parts += '<path d="M102 210 L140 226 L178 210 L190 272 L90 272 Z" fill="url(#' + g + 'vest)" stroke="#8a6200" stroke-width="2"/>' +
        '<rect x="98" y="230" width="84" height="8" rx="2" fill="#f7fbff"/>' +
        '<rect x="98" y="248" width="84" height="8" rx="2" fill="#f7fbff"/>' +
        '<path d="M104 232 H176 M104 250 H176" stroke="#fff" stroke-width="3" opacity="0.85"/>';
    } else if (avatar.outfit === 'sweater') {
      parts += '<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round">' +
        '<path d="M118 232 v16 M110 240 h16 M112 234 l12 12 M124 234 l-12 12"/>' +
        '<path d="M160 246 v14 M152 253 h16 M154 248 l10 10 M164 248 l-10 10"/>' +
        '<circle cx="140" cy="258" r="3" fill="#e82429" stroke="#fff"/>' +
        '</g>';
    } else if (avatar.outfit === 'cape') {
      parts += '<path d="M96 204 Q32 246 58 280 L114 244 Z" fill="#c4121c" stroke="#7a0c14" stroke-width="3"/>' +
        '<path d="M184 204 Q248 246 222 280 L166 244 Z" fill="#e23b3b" stroke="#7a0c14" stroke-width="3"/>' +
        '<path d="M108 214 Q70 236 64 262" fill="none" stroke="#ff8d8d" stroke-width="4" opacity="0.45"/>' +
        '<path d="M110 212 Q140 228 170 212" fill="none" stroke="#f0c14a" stroke-width="4"/>' +
        '<circle cx="140" cy="208" r="8" fill="url(#' + g + 'gold)" stroke="#8a6200" stroke-width="2" filter="url(#' + g + 'glow)"/>';
    }
    return parts;
  }

  function render(avatar) {
    avatar = normalize(avatar);
    if (!window.DiceBearAvataaars || !DiceBearAvataaars.createAvatar) {
      return '<svg viewBox="0 0 280 280" class="avatar-svg"><rect width="280" height="280" fill="#10233f"/><text x="140" y="146" text-anchor="middle" fill="#e8f4ff" font-size="16">Avatar library missing</text></svg>';
    }
    var clothing = 'shirtCrewNeck';
    var clothes = 'e82429';
    var top = avatar.hair;
    var hatColor = 'e82429';
    if (avatar.outfit === 'hoodie') {
      clothing = 'hoodie';
      clothes = '1d3f73';
    } else if (avatar.outfit === 'vest') {
      clothing = 'shirtCrewNeck';
      clothes = '243044';
    } else if (avatar.outfit === 'sweater') {
      clothing = 'collarAndSweater';
      clothes = 'a41935';
    } else if (avatar.outfit === 'cape') {
      clothing = 'shirtCrewNeck';
      clothes = '1a3a8a';
    }
    if (avatar.hat === 'cap') {
      top = 'hat';
      hatColor = 'e82429';
    } else if (avatar.hat === 'beanie') {
      top = 'winterHat02';
      hatColor = 'a41935';
    }
    var fancyGlasses = avatar.glasses === 'star' || avatar.glasses === 'heart';
    var svg = DiceBearAvataaars.createAvatar(DiceBearAvataaars.style, {
      seed: 'tudi-player',
      backgroundColor: ['transparent'],
      skinColor: [avatar.skin],
      top: [top],
      hairColor: [avatar.hairColor],
      hatColor: [hatColor],
      eyes: [avatar.eyes],
      eyebrows: [avatar.brows],
      mouth: [avatar.mouth],
      facialHair: [avatar.facialHair === 'none' ? 'beardLight' : avatar.facialHair],
      facialHairProbability: avatar.facialHair === 'none' ? 0 : 100,
      facialHairColor: [avatar.hairColor],
      accessories: [fancyGlasses || avatar.glasses === 'none' ? 'round' : avatar.glasses],
      accessoriesProbability: fancyGlasses || avatar.glasses === 'none' ? 0 : 100,
      accessoriesColor: ['262e33'],
      clothing: [clothing],
      clothesColor: [clothes],
      style: ['default']
    }).toString();
    return svg.replace('<svg ', '<svg class="avatar-svg" aria-hidden="true" ').replace('</svg>', overlay(avatar) + '</svg>');
  }

  function mount(el, avatar) {
    if (Tudi.cast && Tudi.cast.mount) Tudi.cast.mount(el, avatar, 'idle');
    else el.innerHTML = render(avatar);
  }

  function chip(label, key, value) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.setAttribute('data-avatar-key', key);
    btn.setAttribute('data-avatar-value', value);
    btn.textContent = label;
    return btn;
  }

  function colorChip(key, color) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip chip-color';
    btn.style.background = '#' + color;
    btn.setAttribute('data-avatar-key', key);
    btn.setAttribute('data-avatar-value', color);
    btn.setAttribute('aria-label', color);
    return btn;
  }

  function section(label, nodes) {
    var wrap = document.createElement('div');
    wrap.className = 'opt-block';
    var title = document.createElement('p');
    title.className = 'opt-label';
    title.textContent = label;
    var row = document.createElement('div');
    row.className = 'chips';
    nodes.forEach(function (node) { row.appendChild(node); });
    wrap.appendChild(title);
    wrap.appendChild(row);
    return wrap;
  }

  function appendStylePickers(host) {
    var rows = [
      ['Skin tone', SKINS.map(function (color) { return colorChip('skin', color); })],
      ['Hair style', HAIR.map(function (item) { return chip(item.label, 'hair', item.id); })],
      ['Hair color', HAIR_COLORS.map(function (color) { return colorChip('hairColor', color); })],
      ['Eyes', EYES.map(function (item) { return chip(item.label, 'eyes', item.id); })],
      ['Mouth', MOUTHS.map(function (item) { return chip(item.label, 'mouth', item.id); })],
      ['Facial hair', FACIAL.map(function (item) { return chip(item.label, 'facialHair', item.id); })],
      ['Glasses', GLASSES.map(function (item) { return chip(item.label, 'glasses', item.id); })],
      ['Hat', HATS.map(function (item) { return chip(item.label, 'hat', item.id); })],
      ['Outfit', OUTFITS.map(function (item) { return chip(item.label, 'outfit', item.id); })]
    ];
    rows.forEach(function (pair) {
      pair[1].forEach(function (node) {
        if (node.classList.contains('chip-color')) {
          node.setAttribute('aria-label', pair[0] + ' #' + node.getAttribute('data-avatar-value'));
        }
      });
      host.appendChild(section(pair[0], pair[1]));
    });
  }

  function markChoices(root, avatar) {
    if (!root || !avatar) return;
    var buttons = root.querySelectorAll('[data-avatar-key]');
    for (var n = 0; n < buttons.length; n++) {
      var btn = buttons[n];
      var key = btn.getAttribute('data-avatar-key');
      if (key === 'preset' || key === 'random') continue;
      var on = String(avatar[key]) === btn.getAttribute('data-avatar-value');
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function mountBuilder(container, initial, onChange) {
    var current = normalize(initial);
    container.innerHTML = '';
    container.classList.add('avatar-builder');

    var previewRow = document.createElement('div');
    previewRow.className = 'avatar-preview-row';
    var preview = document.createElement('div');
    preview.className = 'avatar-frame avatar-frame-lg avatar-live';
    var presets = document.createElement('div');
    presets.className = 'chips';
    [
      ['tech', 'Hard hat'],
      ['santa', 'Santa'],
      ['vest', 'Safety'],
      ['sweater', 'Sweater']
    ].forEach(function (pair) {
      presets.appendChild(chip(pair[1], 'preset', pair[0]));
    });
    presets.appendChild(chip('Randomize', 'random', '1'));
    previewRow.appendChild(preview);
    previewRow.appendChild(presets);

    var presetAvatars = {
      tech: sanitize(DEFAULTS),
      santa: sanitize({
        v: 2, skin: 'ffdbb4', hair: 'shortRound', hairColor: 'e8e4de', eyes: 'happy',
        brows: 'defaultNatural', mouth: 'twinkle', facialHair: 'beardMajestic', glasses: 'none',
        hat: 'santa', outfit: 'sweater', background: '10233f'
      }),
      vest: sanitize({
        v: 2, skin: 'd08b5b', hair: 'shortCurly', hairColor: '2c1b14', eyes: 'default',
        brows: 'flatNatural', mouth: 'smile', facialHair: 'none', glasses: 'wayfarers',
        hat: 'hardhat', outfit: 'vest', background: '12352a'
      }),
      sweater: sanitize({
        v: 2, skin: 'edb98a', hair: 'bob', hairColor: '4a3128', eyes: 'hearts',
        brows: 'raisedExcited', mouth: 'smile', facialHair: 'none', glasses: 'round',
        hat: 'beanie', outfit: 'sweater', background: '3a2158'
      })
    };

    container.appendChild(previewRow);
    container.appendChild(section('Skin', SKINS.map(function (color) { return colorChip('skin', color); })));
    container.appendChild(section('Hair', HAIR.map(function (item) { return chip(item.label, 'hair', item.id); })));
    container.appendChild(section('Hair color', HAIR_COLORS.map(function (color) { return colorChip('hairColor', color); })));
    container.appendChild(section('Eyes', EYES.map(function (item) { return chip(item.label, 'eyes', item.id); })));
    container.appendChild(section('Brows', BROWS.map(function (item) { return chip(item.label, 'brows', item.id); })));
    container.appendChild(section('Mouth', MOUTHS.map(function (item) { return chip(item.label, 'mouth', item.id); })));
    container.appendChild(section('Facial hair', FACIAL.map(function (item) { return chip(item.label, 'facialHair', item.id); })));
    container.appendChild(section('Glasses', GLASSES.map(function (item) { return chip(item.label, 'glasses', item.id); })));
    container.appendChild(section('Hat', HATS.map(function (item) { return chip(item.label, 'hat', item.id); })));
    container.appendChild(section('Outfit', OUTFITS.map(function (item) { return chip(item.label, 'outfit', item.id); })));
    container.appendChild(section('Background', BACKGROUNDS.map(function (color) { return colorChip('background', color); })));

    function paint() {
      var view = normalize(current);
      preview.classList.add('is-swap');
      window.setTimeout(function () {
        if (Tudi.cast && Tudi.cast.mount) Tudi.cast.mount(preview, view, 'idle');
        else preview.innerHTML = render(view);
        preview.classList.remove('is-swap');
      }, 60);
      var buttons = container.querySelectorAll('[data-avatar-key]');
      for (var n = 0; n < buttons.length; n++) {
        var btn = buttons[n];
        var key = btn.getAttribute('data-avatar-key');
        var value = btn.getAttribute('data-avatar-value');
        var on = key !== 'preset' && key !== 'random' && String(current[key]) === value;
        btn.classList.toggle('is-on', on);
        if (key !== 'preset' && key !== 'random') btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (Tudi.cast && Tudi.cast.paintTiles) Tudi.cast.paintTiles(view);
      if (onChange) onChange(view);
    }

    container.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-avatar-key]');
      if (!btn || !container.contains(btn)) return;
      var key = btn.getAttribute('data-avatar-key');
      var value = btn.getAttribute('data-avatar-value');
      if (key === 'preset') {
        var keptPhoto = current.photo;
        var keptCostume = current.costume;
        current = sanitize(presetAvatars[value]);
        current.photo = keptPhoto || '';
        current.costume = keptCostume || 'avatar';
      } else if (key === 'random') {
        var photo = current.photo;
        var costume = current.costume;
        current = randomAvatar();
        current.photo = photo || '';
        current.costume = costume || 'avatar';
      } else current[key] = value;
      paint();
    });

    if (Tudi.cast && Tudi.cast.enhanceBuilder) {
      Tudi.cast.enhanceBuilder(container, {
        get: function () { return current; },
        set: function (next) {
          current = normalize(next);
          paint();
        }
      });
    }

    preview.innerHTML = render(current);
    paint();
    return { getValue: function () { return normalize(current); } };
  }


  // A small running kid: big round head (from the avatar) on a drawn body with swinging arms and legs.
  // No backdrop. Poses are switched with CSS classes (is-ground / is-air) on the wrapper.
  var COSTUME_LOOK = {
    elf: { shirt: '#1f9d55', pants: '#c4162e', shoes: '#ffd24a', hat: 'elf' },
    reindeer: { shirt: '#9a6334', pants: '#6b3e1f', shoes: '#3a2312', hat: 'antlers' },
    santa: { shirt: '#d6203a', pants: '#d6203a', shoes: '#222', hat: 'santa' },
    snowman: { shirt: '#f4f9ff', pants: '#dbe8f5', shoes: '#333', hat: 'none' },
    gingerbread: { shirt: '#b5703a', pants: '#8a5226', shoes: '#fff', hat: 'none' },
    penguin: { shirt: '#1c2434', pants: '#1c2434', shoes: '#ff8a1f', hat: 'none' },
    nutcracker: { shirt: '#c4162e', pants: '#2a4aa8', shoes: '#222', hat: 'crown' },
    tudi: { shirt: '#8E1838', pants: '#1c2430', shoes: '#ffd24a', hat: 'hardhat' }
  };
  var OUTFIT_LOOK = {
    sweater: { shirt: '#a41935', pants: '#4a6fc0', shoes: '#fff' },
    vest: { shirt: '#f5c518', pants: '#3f6ab0', shoes: '#3a2a22' },
    polo: { shirt: '#8E1838', pants: '#4a6fc0', shoes: '#fff' },
    hoodie: { shirt: '#2f6fd0', pants: '#5a6580', shoes: '#fff' },
    cape: { shirt: '#1a3a8a', pants: '#c4121c', shoes: '#c4121c', cape: true }
  };

  function runner(avatar) {
    var a = normalize(avatar);
    var look = COSTUME_LOOK[a.costume] || OUTFIT_LOOK[a.outfit] || OUTFIT_LOOK.polo;
    var view = JSON.parse(JSON.stringify(a));
    if (COSTUME_LOOK[a.costume]) view.hat = COSTUME_LOOK[a.costume].hat;
    var head = render(view).replace('viewBox="0 0 280 280"', 'viewBox="46 4 188 178"');
    var skin = '#' + a.skin;
    var cape = look.cape ? '<path class="kr-cape" d="M20 4 L8 36 L26 30 L34 6Z" fill="#c4121c" stroke="#7a0c14" stroke-width="1.5"/>' : '';
    var body =
      '<svg class="kr-body" viewBox="0 0 60 50" aria-hidden="true">' + cape +
      '<g class="kr-leg kr-leg-b" style="transform-origin:26px 24px"><rect x="23" y="22" width="7" height="22" rx="3.5" fill="' + look.pants + '" stroke="#fff" stroke-opacity="0.55" stroke-width="1.2"/><ellipse cx="27" cy="46" rx="6.5" ry="3.6" fill="' + look.shoes + '" stroke="#0004" stroke-width="1"/></g>' +
      '<g class="kr-arm kr-arm-b" style="transform-origin:22px 8px"><rect x="19" y="6" width="6" height="18" rx="3" fill="' + look.shirt + '" stroke="#0003" stroke-width="1"/><circle cx="22" cy="25" r="3.6" fill="' + skin + '"/></g>' +
      '<rect x="17" y="4" width="26" height="24" rx="9" fill="' + look.shirt + '" stroke="#0003" stroke-width="1.2"/>' +
      '<g class="kr-leg kr-leg-f" style="transform-origin:34px 24px"><rect x="31" y="22" width="7" height="22" rx="3.5" fill="' + look.pants + '" stroke="#fff" stroke-opacity="0.55" stroke-width="1.2"/><ellipse cx="35" cy="46" rx="6.5" ry="3.6" fill="' + look.shoes + '" stroke="#0004" stroke-width="1"/></g>' +
      '<g class="kr-arm kr-arm-f" style="transform-origin:38px 8px"><rect x="35" y="6" width="6" height="18" rx="3" fill="' + look.shirt + '" stroke="#0003" stroke-width="1"/><circle cx="38" cy="25" r="3.6" fill="' + skin + '"/></g>' +
      '</svg>';
    return '<div class="kid-runner"><div class="kr-head">' + head + '</div>' + body + '</div>';
  }

  Tudi.avatar = {
    runner: runner,
    normalize: normalize,
    render: render,
    mount: mount,
    mountBuilder: mountBuilder,
    appendStylePickers: appendStylePickers,
    markChoices: markChoices,
    surprise: surprise,
    options: {
      skins: SKINS,
      hair: HAIR,
      hairFor: hairFor,
      hairColors: HAIR_COLORS,
      eyes: EYES,
      brows: BROWS,
      mouths: MOUTHS,
      facial: FACIAL,
      glasses: GLASSES,
      hats: HATS,
      outfits: OUTFITS,
      backdrops: BACKDROPS
    }
  };
})(window.Tudi = window.Tudi || {});
