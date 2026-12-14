(function (Tudi) {
  'use strict';

  var LOOKS = [
    { id: 'tech', label: 'Tech', mark: '👷' },
    { id: 'santa', label: 'Santa', mark: '🎅' },
    { id: 'smile', label: 'Smile', mark: '😄' },
    { id: 'cool', label: 'Cool', mark: '😎' },
    { id: 'princess', label: 'Princess', mark: '👑' },
    { id: 'elf', label: 'Elf', mark: '🧝' }
  ];

  var SKIN_NAMES = {
    ffdbb4: 'Fair',
    edb98a: 'Peach',
    f8d25c: 'Gold',
    fd9841: 'Amber',
    d08b5b: 'Tan',
    ae5d29: 'Bronze',
    '8d5524': 'Brown',
    '614335': 'Deep'
  };

  function readyAvatar(id, base) {
    var next = Tudi.avatar.normalize(base);
    var photo = next.photo;
    var costume = next.costume;
    if (id === 'santa') {
      next.hat = 'santa';
      next.outfit = 'sweater';
      next.facialHair = 'beardMajestic';
      next.eyes = 'happy';
      next.mouth = 'twinkle';
      next.hairColor = 'e8e4de';
      next.glasses = 'none';
      next.backdrop = 'midnight';
    } else if (id === 'smile') {
      next.hat = 'none';
      next.eyes = 'happy';
      next.mouth = 'twinkle';
      next.outfit = 'hoodie';
      next.glasses = 'none';
      next.facialHair = 'none';
      next.backdrop = 'candy';
    } else if (id === 'cool') {
      next.glasses = 'sunglasses';
      next.hat = 'cap';
      next.outfit = 'vest';
      next.eyes = 'squint';
      next.mouth = 'smile';
      next.backdrop = 'starry';
    } else if (id === 'princess') {
      next.hat = 'crown';
      next.eyes = 'hearts';
      next.mouth = 'smile';
      next.outfit = 'cape';
      next.facialHair = 'none';
      next.glasses = 'none';
      next.hair = 'bigHair';
      next.backdrop = 'aurora';
    } else if (id === 'elf') {
      next.hat = 'elf';
      next.eyes = 'happy';
      next.mouth = 'twinkle';
      next.outfit = 'sweater';
      next.facialHair = 'none';
      next.glasses = 'none';
      next.backdrop = 'northpole';
    } else {
      next.hat = 'hardhat';
      next.outfit = 'polo';
      next.glasses = 'none';
      next.facialHair = 'none';
      next.eyes = 'default';
      next.mouth = 'smile';
      next.backdrop = 'tudiglow';
    }
    next.photo = photo;
    next.costume = costume;
    return Tudi.avatar.normalize(next);
  }

  function icon(body, box) {
    return '<svg viewBox="' + (box || '0 0 48 36') + '" aria-hidden="true">' + body + '</svg>';
  }

  function hairIcon(id) {
    var tops = {
      shortRound: 'M10 20 Q24 6 38 20 Q34 14 24 14 Q14 14 10 20',
      shortWaved: 'M8 22 Q14 8 24 12 Q34 6 40 20 Q32 14 24 16 Q16 14 8 22',
      shortCurly: 'M12 22 q-4 -8 4 -8 q0 -8 8 -6 q6 -8 10 -2 q8 -4 6 8 q-4 2 -6 0 q-4 4 -8 0 q-6 4 -8 0 z',
      theCaesar: 'M12 18 h24 v4 H12 z M14 16 h20 v3 H14 z',
      theCaesarAndSidePart: 'M12 18 h24 v4 H12 z M24 8 v10',
      sides: 'M10 16 h6 v10 h-6 z M32 16 h6 v10 h-6 z',
      shavedSides: 'M16 16 h16 v6 H16 z',
      shaggy: 'M8 24 Q12 4 24 8 Q36 2 42 22 L36 20 Q30 10 24 14 Q16 8 12 20 Z',
      bob: 'M10 14 Q24 4 38 14 V26 Q24 22 10 26 Z',
      longButNotTooLong: 'M12 12 Q24 2 36 12 V30 Q24 26 12 30 Z',
      straight01: 'M14 10 h20 v22 H14 Z',
      curly: 'M8 18 q4 -12 10 -8 q4 -10 10 -4 q8 -8 10 6 q2 8 -4 10 q-6 6 -10 2 q-6 6 -12 0 q-6 2 -8 -2 z',
      fro: 'M6 22 Q8 4 24 4 Q40 4 42 22 Q36 12 24 14 Q12 12 6 22',
      dreads01: 'M14 12 h4 v18 h-4 z M22 8 h4 v22 h-4 z M30 12 h4 v18 h-4 z',
      bun: 'M16 18 Q24 8 32 18 Q28 16 24 16 Q20 16 16 18 M20 10 a6 6 0 1 1 0.1 0',
      bigHair: 'M4 24 Q6 2 24 2 Q42 2 44 24 Q34 10 24 14 Q14 10 4 24'
    };
    return icon('<circle cx="24" cy="24" r="10" fill="#ffd7b8"/><path d="' + (tops[id] || tops.shortRound) + '" fill="#4a3128"/>');
  }

  function eyeIcon(id) {
    var pair = {
      happy: '<path d="M8 18 Q14 10 20 18 M28 18 Q34 10 40 18" fill="none" stroke="#1a1208" stroke-width="3" stroke-linecap="round"/>',
      default: '<circle cx="14" cy="16" r="5" fill="#1a1208"/><circle cx="34" cy="16" r="5" fill="#1a1208"/><circle cx="16" cy="14" r="1.5" fill="#fff"/><circle cx="36" cy="14" r="1.5" fill="#fff"/>',
      squint: '<path d="M8 16 H20 M28 16 H40" stroke="#1a1208" stroke-width="3" stroke-linecap="round"/>',
      wink: '<circle cx="14" cy="16" r="5" fill="#1a1208"/><path d="M28 16 H40" stroke="#1a1208" stroke-width="3" stroke-linecap="round"/>',
      surprised: '<circle cx="14" cy="16" r="6" fill="#fff" stroke="#1a1208" stroke-width="2"/><circle cx="34" cy="16" r="6" fill="#fff" stroke="#1a1208" stroke-width="2"/><circle cx="14" cy="16" r="2" fill="#1a1208"/><circle cx="34" cy="16" r="2" fill="#1a1208"/>',
      hearts: '<path d="M14 20 C8 12 4 16 14 24 C24 16 20 12 14 20 Z" fill="#e82429"/><path d="M34 20 C28 12 24 16 34 24 C44 16 40 12 34 20 Z" fill="#e82429"/>'
    };
    return icon(pair[id] || pair.happy);
  }

  function mouthIcon(id) {
    var mouths = {
      smile: '<path d="M12 12 Q24 28 36 12" fill="none" stroke="#1a1208" stroke-width="3" stroke-linecap="round"/>',
      twinkle: '<path d="M10 14 Q24 30 38 14 Q24 22 10 14 Z" fill="#1a1208"/>',
      tongue: '<path d="M12 12 Q24 24 36 12" fill="none" stroke="#1a1208" stroke-width="3"/><ellipse cx="24" cy="22" rx="6" ry="5" fill="#e82429"/>',
      serious: '<path d="M12 18 H36" stroke="#1a1208" stroke-width="3" stroke-linecap="round"/>',
      screamOpen: '<ellipse cx="24" cy="18" rx="8" ry="10" fill="#1a1208"/><ellipse cx="24" cy="22" rx="4" ry="3" fill="#e82429"/>'
    };
    return icon(mouths[id] || mouths.smile);
  }

  function facialIcon(id) {
    var bits = {
      none: '<circle cx="24" cy="16" r="10" fill="#ffd7b8"/><path d="M16 20 Q24 26 32 20" fill="none" stroke="#1a1208" stroke-width="2"/>',
      beardLight: '<circle cx="24" cy="14" r="10" fill="#ffd7b8"/><path d="M14 20 q2 2 2 0 q2 2 2 0 q2 2 2 0 q2 2 2 0 q2 2 2 0" fill="none" stroke="#4a3128" stroke-width="2"/>',
      beardMedium: '<circle cx="24" cy="12" r="9" fill="#ffd7b8"/><path d="M12 16 Q24 34 36 16 Q30 22 24 22 Q18 22 12 16 Z" fill="#4a3128"/>',
      beardMajestic: '<circle cx="24" cy="10" r="8" fill="#ffd7b8"/><path d="M10 14 Q24 36 38 14 Q30 20 24 18 Q18 20 10 14 Z" fill="#e8e4de"/>',
      moustacheFancy: '<circle cx="24" cy="14" r="10" fill="#ffd7b8"/><path d="M8 20 Q16 12 24 20 Q32 12 40 20 Q32 18 24 22 Q16 18 8 20 Z" fill="#4a3128"/>'
    };
    return icon(bits[id] || bits.none);
  }

  function hatIcon(id) {
    var hats = {
      none: '<circle cx="24" cy="22" r="10" fill="#ffd7b8"/><path d="M14 16 Q24 8 34 16" fill="none" stroke="#4a3128" stroke-width="3"/>',
      crown: '<path d="M8 28 L14 10 L22 22 L24 8 L26 22 L34 10 L40 28 Z" fill="#f0c14a" stroke="#8a6200" stroke-width="2"/><circle cx="24" cy="16" r="2" fill="#e82429"/>',
      antlers: '<path d="M16 28 Q8 8 16 6 M14 14 Q6 10 10 4 M32 28 Q40 8 32 6 M34 14 Q42 10 38 4" fill="none" stroke="#6b3e1f" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="26" r="8" fill="#ffd7b8"/>',
      elf: '<path d="M10 26 Q14 6 28 10 Q40 4 38 20" fill="#1f9d55" stroke="#0c5a30" stroke-width="2"/><circle cx="38" cy="16" r="4" fill="#f0c14a"/><path d="M8 24 H40" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
      santa: '<path d="M8 26 C16 16 28 6 40 16" fill="#e82429" stroke="#7a1020" stroke-width="2"/><circle cx="40" cy="14" r="4" fill="#fff"/><path d="M6 24 H36" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
      hardhat: '<path d="M12 24 C14 10 34 10 36 24" fill="#f5c518" stroke="#8a6200" stroke-width="2"/><path d="M6 24 H42" stroke="#e2b000" stroke-width="5" stroke-linecap="round"/>',
      catears: '<path d="M10 28 L16 6 L26 24 Z" fill="#3a2a22"/><path d="M38 28 L32 6 L22 24 Z" fill="#3a2a22"/><path d="M14 24 L18 12 L24 22 Z" fill="#ffb7c8"/><path d="M34 24 L30 12 L24 22 Z" fill="#ffb7c8"/>',
      wizard: '<path d="M24 2 L40 28 H8 Z" fill="#3a2a8a" stroke="#1a1048" stroke-width="2"/><ellipse cx="24" cy="28" rx="16" ry="4" fill="#2a1d78"/><circle cx="22" cy="14" r="1.5" fill="#ffe27a"/>',
      bow: '<path d="M24 18 Q10 6 8 18 Q10 30 24 20 Q38 30 40 18 Q38 6 24 18 Z" fill="#ff5a8a" stroke="#a01848" stroke-width="2"/><circle cx="24" cy="18" r="3" fill="#ffe27a"/>',
      beanie: '<path d="M10 22 Q24 4 38 22 V28 H10 Z" fill="#a41935"/><circle cx="24" cy="8" r="4" fill="#fff"/><path d="M8 26 H40" stroke="#fff" stroke-width="4"/>',
      cap: '<path d="M10 20 Q24 6 36 16 V22 H10 Z" fill="#e82429"/><path d="M8 22 H40" stroke="#7a1020" stroke-width="4" stroke-linecap="round"/>'
    };
    return icon(hats[id] || hats.none);
  }

  function glassIcon(id) {
    var bits = {
      none: '<circle cx="24" cy="18" r="8" fill="#ffd7b8"/><circle cx="21" cy="16" r="2" fill="#1a1208"/><circle cx="27" cy="16" r="2" fill="#1a1208"/>',
      star: '<polygon points="16,18 18,12 20,18 26,18 21,22 23,28 16,24 9,28 11,22 6,18" fill="#1a1208" stroke="#f0c14a" stroke-width="1.5"/><polygon points="34,18 36,12 38,18 44,18 39,22 41,28 34,24 27,28 29,22 24,18" fill="#1a1208" stroke="#f0c14a" stroke-width="1.5"/>',
      heart: '<path d="M14 20 C8 12 4 16 14 26 C24 16 20 12 14 20 Z" fill="#ff4d7a"/><path d="M34 20 C28 12 24 16 34 26 C44 16 40 12 34 20 Z" fill="#ff4d7a"/><path d="M20 16 H28" stroke="#a01848" stroke-width="2"/>',
      sunglasses: '<rect x="6" y="12" width="14" height="10" rx="2" fill="#1a1208"/><rect x="28" y="12" width="14" height="10" rx="2" fill="#1a1208"/><path d="M20 16 H28" stroke="#1a1208" stroke-width="2"/>',
      round: '<circle cx="16" cy="18" r="8" fill="none" stroke="#1a1208" stroke-width="2"/><circle cx="32" cy="18" r="8" fill="none" stroke="#1a1208" stroke-width="2"/><path d="M24 18 H24" stroke="#1a1208" stroke-width="2"/>',
      prescription02: '<rect x="6" y="10" width="14" height="12" rx="2" fill="none" stroke="#1a1208" stroke-width="2"/><rect x="28" y="10" width="14" height="12" rx="2" fill="none" stroke="#1a1208" stroke-width="2"/><path d="M20 16 H28" stroke="#1a1208" stroke-width="2"/>',
      wayfarers: '<path d="M4 14 H22 L20 24 H8 Z M26 14 H44 L40 24 H28 Z" fill="#1a1208"/><path d="M22 16 H26" stroke="#1a1208" stroke-width="2"/>'
    };
    return icon(bits[id] || bits.none);
  }

  function outfitIcon(id) {
    var bits = {
      sweater: '<path d="M16 10 L24 16 L32 10 L40 18 V32 H8 V18 Z" fill="#a41935" stroke="#7a1020" stroke-width="2"/><path d="M20 20 v6 M17 23 h6" stroke="#fff" stroke-width="1.5"/>',
      vest: '<path d="M16 8 L24 14 L32 8 V32 H16 Z" fill="#f5c518" stroke="#8a6200" stroke-width="2"/><path d="M18 18 H30 M18 24 H30" stroke="#fff" stroke-width="3"/>',
      polo: '<path d="M14 12 L24 18 L34 12 L40 20 V34 H8 V20 Z" fill="#e82429" stroke="#7a1020" stroke-width="2"/><path d="M20 16 l4 4 4 -4" fill="none" stroke="#fff" stroke-width="2"/>',
      hoodie: '<path d="M12 14 Q24 6 36 14 V34 H12 Z" fill="#1d3f73" stroke="#0c2248" stroke-width="2"/><path d="M18 14 Q24 20 30 14" fill="none" stroke="#9fd4ff" stroke-width="2"/>',
      cape: '<path d="M24 8 L40 32 H32 L24 18 L16 32 H8 Z" fill="#c4121c" stroke="#7a0c14" stroke-width="2"/><circle cx="24" cy="12" r="3" fill="#f0c14a"/>'
    };
    return icon(bits[id] || bits.polo);
  }

  function section(title, node) {
    var wrap = document.createElement('div');
    wrap.className = 'opt-block';
    var label = document.createElement('p');
    label.className = 'opt-label';
    label.textContent = title;
    wrap.appendChild(label);
    wrap.appendChild(node);
    return wrap;
  }

  function swatch(key, color, name) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.background = '#' + color;
    btn.setAttribute('data-key', key);
    btn.setAttribute('data-value', color);
    btn.setAttribute('aria-label', name);
    btn.setAttribute('aria-pressed', 'false');
    return btn;
  }

  function pill(key, value, label, picture) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-pill';
    btn.setAttribute('data-key', key);
    btn.setAttribute('data-value', value);
    btn.setAttribute('aria-label', label);
    btn.innerHTML = picture + '<span>' + label + '</span>';
    return btn;
  }

  Tudi.avatar.mountBuilder = function (container, initial, onChange) {
    var opt = Tudi.avatar.options;
    var current = Tudi.avatar.normalize(initial);
    container.innerHTML = '';
    container.classList.add('avatar-builder', 'avatar-simple', 'avatar-split');

    var hero = document.createElement('div');
    hero.className = 'avatar-hero';
    var burst = document.createElement('div');
    burst.className = 'surprise-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    var preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'avatar-frame avatar-live avatar-tap';
    preview.setAttribute('aria-label', 'Your character. Tap to dance.');
    var surpriseBtn = document.createElement('button');
    surpriseBtn.type = 'button';
    surpriseBtn.className = 'surprise-btn';
    surpriseBtn.textContent = '🎲 Surprise Me!';
    hero.appendChild(burst);
    hero.appendChild(preview);
    hero.appendChild(surpriseBtn);

    var tabs = document.createElement('div');
    tabs.className = 'avatar-tabs';
    tabs.setAttribute('role', 'tablist');
    var panes = {};
    [
      ['Costume', 'Costume'],
      ['Face', 'Face'],
      ['Gear', 'Gear'],
      ['Photo', 'Photo']
    ].forEach(function (pair) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = pair[1];
      btn.setAttribute('role', 'tab');
      btn.addEventListener('click', function () { show(pair[0]); });
      tabs.appendChild(btn);
      panes[pair[0]] = document.createElement('div');
      panes[pair[0]].className = 'picker';
    });

    function costumeCard(item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'costume-tile';
      btn.setAttribute('data-key', 'costume');
      btn.setAttribute('data-value', item.id);
      btn.setAttribute('aria-label', item.id === 'avatar' ? 'No costume, classic avatar' : item.name);
      var art = document.createElement('div');
      art.className = 'costume-tile-art';
      var name = document.createElement('span');
      name.textContent = item.id === 'avatar' ? 'Classic' : item.name;
      btn.appendChild(art);
      btn.appendChild(name);
      return btn;
    }

    var costumeGrid = document.createElement('div');
    costumeGrid.className = 'kid-grid';
    var photoGrid = document.createElement('div');
    photoGrid.className = 'kid-grid';
    Tudi.cast.list().forEach(function (item) {
      costumeGrid.appendChild(costumeCard(item));
      photoGrid.appendChild(costumeCard(item));
    });
    panes.Costume.appendChild(costumeGrid);

    var lookGrid = document.createElement('div');
    lookGrid.className = 'look-grid';
    LOOKS.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'look-tile';
      btn.setAttribute('data-look', item.id);
      btn.setAttribute('aria-label', item.label + ' look');
      btn.innerHTML = '<i>' + item.mark + '</i><span>' + item.label + '</span>';
      lookGrid.appendChild(btn);
    });
    var skinRow = document.createElement('div');
    skinRow.className = 'swatch-row';
    opt.skins.forEach(function (color) {
      skinRow.appendChild(swatch('skin', color, 'Skin ' + (SKIN_NAMES[color] || color)));
    });
    var hairColorRow = document.createElement('div');
    hairColorRow.className = 'swatch-row';
    opt.hairColors.forEach(function (color) {
      hairColorRow.appendChild(swatch('hairColor', color, 'Hair color'));
    });
    var hairRow = document.createElement('div');
    hairRow.className = 'icon-pills';
    opt.hair.forEach(function (item) {
      hairRow.appendChild(pill('hair', item.id, item.label, hairIcon(item.id)));
    });
    var eyeRow = document.createElement('div');
    eyeRow.className = 'icon-pills';
    opt.eyes.forEach(function (item) {
      eyeRow.appendChild(pill('eyes', item.id, item.label, eyeIcon(item.id)));
    });
    var mouthRow = document.createElement('div');
    mouthRow.className = 'icon-pills';
    opt.mouths.forEach(function (item) {
      mouthRow.appendChild(pill('mouth', item.id, item.label, mouthIcon(item.id)));
    });
    var facialRow = document.createElement('div');
    facialRow.className = 'icon-pills';
    opt.facial.forEach(function (item) {
      facialRow.appendChild(pill('facialHair', item.id, item.label, facialIcon(item.id)));
    });
    panes.Face.appendChild(section('Quick look', lookGrid));
    panes.Face.appendChild(section('Skin', skinRow));
    panes.Face.appendChild(section('Hair color', hairColorRow));
    panes.Face.appendChild(section('Hair style', hairRow));
    panes.Face.appendChild(section('Eyes', eyeRow));
    panes.Face.appendChild(section('Mouth', mouthRow));
    panes.Face.appendChild(section('Facial hair', facialRow));

    function gearRow(items, key, picture) {
      var row = document.createElement('div');
      row.className = 'kid-grid gear-grid';
      items.forEach(function (item) {
        row.appendChild(pill(key, item.id, item.label, picture(item.id)));
      });
      return row;
    }
    var scenes = document.createElement('div');
    scenes.className = 'kid-grid';
    opt.backdrops.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gear-tile scene-tile scene-' + item.id;
      btn.setAttribute('data-key', 'backdrop');
      btn.setAttribute('data-value', item.id);
      btn.setAttribute('aria-label', item.label);
      var span = document.createElement('span');
      span.textContent = item.label;
      btn.appendChild(span);
      scenes.appendChild(btn);
    });
    panes.Gear.appendChild(section('Hats and ears', gearRow(opt.hats, 'hat', hatIcon)));
    panes.Gear.appendChild(section('Glasses', gearRow(opt.glasses, 'glasses', glassIcon)));
    panes.Gear.appendChild(section('Outfits', gearRow(opt.outfits, 'outfit', outfitIcon)));
    panes.Gear.appendChild(section('Backdrops', scenes));

    var photoHost = document.createElement('div');
    photoHost.className = 'photo-host';
    var file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.setAttribute('capture', 'user');
    file.className = 'photo-file';
    var photoBtn = document.createElement('label');
    photoBtn.className = 'btn btn-primary photo-big';
    photoBtn.textContent = 'Take / Upload Photo';
    photoBtn.appendChild(file);
    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-ghost';
    removeBtn.textContent = 'Remove photo';
    panes.Photo.appendChild(photoBtn);
    panes.Photo.appendChild(removeBtn);
    panes.Photo.appendChild(photoHost);
    panes.Photo.appendChild(section('Put your face in a costume', photoGrid));

    var stage = document.createElement('div');
    stage.className = 'avatar-pane';
    container.appendChild(hero);
    container.appendChild(tabs);
    container.appendChild(stage);

    function show(name) {
      var buttons = tabs.querySelectorAll('button');
      for (var i = 0; i < buttons.length; i++) {
        var on = buttons[i].textContent === name;
        buttons[i].classList.toggle('is-on', on);
        buttons[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      stage.innerHTML = '';
      stage.appendChild(panes[name]);
      stage.scrollTop = 0;
    }
    show('Costume');

    function paintTiles(root) {
      var tiles = root.querySelectorAll('.costume-tile');
      for (var i = 0; i < tiles.length; i++) {
        var id = tiles[i].getAttribute('data-value');
        var on = current.costume === id;
        tiles[i].classList.toggle('is-on', on);
        tiles[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        var art = tiles[i].querySelector('.costume-tile-art');
        var sample = Tudi.avatar.normalize(current);
        sample.costume = id;
        if (art && Tudi.cast) Tudi.cast.mount(art, sample, 'idle', { self: false, scene: false });
      }
    }

    function paint() {
      current = Tudi.avatar.normalize(current);
      if (Tudi.cast) Tudi.cast.mount(preview, current, 'idle');
      paintTiles(costumeGrid);
      paintTiles(photoGrid);
      ['Costume', 'Face', 'Gear', 'Photo'].forEach(function (name) {
        var picks = panes[name].querySelectorAll('[data-key]');
        for (var n = 0; n < picks.length; n++) {
          var btn = picks[n];
          if (btn.getAttribute('data-key') === 'costume') continue;
          var on = String(current[btn.getAttribute('data-key')]) === btn.getAttribute('data-value');
          btn.classList.toggle('is-on', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      });
      removeBtn.hidden = !current.photo;
      if (onChange) onChange(current);
    }

    container.addEventListener('click', function (event) {
      var look = event.target.closest('[data-look]');
      if (look && container.contains(look)) {
        current = readyAvatar(look.getAttribute('data-look'), current);
        paint();
        return;
      }
      var btn = event.target.closest('[data-key]');
      if (!btn || !container.contains(btn)) return;
      current[btn.getAttribute('data-key')] = btn.getAttribute('data-value');
      paint();
    });

    surpriseBtn.addEventListener('click', function () {
      current = Tudi.avatar.surprise(current);
      paint();
      hero.classList.remove('is-pop');
      void hero.offsetWidth;
      hero.classList.add('is-pop');
      if (Tudi.cast && Tudi.cast.pose) Tudi.cast.pose('cheer');
    });
    preview.addEventListener('click', function () {
      if (Tudi.cast && Tudi.cast.openStage) Tudi.cast.openStage(current);
    });
    file.addEventListener('change', function () {
      var chosen = file.files && file.files[0];
      file.value = '';
      if (!chosen || !Tudi.cast.preparePhoto) return;
      show('Photo');
      Tudi.cast.preparePhoto(chosen, photoHost, function (url) {
        current.photo = url;
        paint();
      });
    });
    removeBtn.addEventListener('click', function () {
      current.photo = '';
      photoHost.innerHTML = '';
      paint();
    });

    paint();
  };
})(window.Tudi = window.Tudi || {});
