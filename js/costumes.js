(function (Tudi) {
  'use strict';

  var COSTUMES = [
    { id: 'avatar', name: 'My avatar' },
    { id: 'elf', name: 'Elf', face: { l: 34, t: 18, w: 32, h: 22 } },
    { id: 'reindeer', name: 'Reindeer', face: { l: 33, t: 22, w: 34, h: 22 } },
    { id: 'santa', name: 'Santa', face: { l: 34, t: 20, w: 32, h: 20 } },
    { id: 'snowman', name: 'Snowman', face: { l: 32, t: 10, w: 36, h: 24 } },
    { id: 'gingerbread', name: 'Gingerbread', face: { l: 33, t: 16, w: 34, h: 22 } },
    { id: 'penguin', name: 'Penguin', face: { l: 34, t: 16, w: 32, h: 20 } },
    { id: 'nutcracker', name: 'Nutcracker', face: { l: 36, t: 18, w: 28, h: 18 } },
    { id: 'tudi', name: 'Tudi Tech', face: { l: 34, t: 20, w: 32, h: 22 } },
    { id: 'chiller', name: 'Walking Chiller', face: { l: 30, t: 28, w: 40, h: 26 } },
    { id: 'inflatable', name: 'Yard Santa', face: { l: 32, t: 16, w: 36, h: 22 } },
    { id: 'monster', name: 'Green Monster', face: { l: 30, t: 22, w: 40, h: 26 } },
    { id: 'tree', name: 'Christmas Tree', face: { l: 36, t: 36, w: 28, h: 18 } }
  ];

  function fallbackDefs(id) {
    return '<defs>' +
      '<linearGradient id="fb' + id + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d5e4f0"/></linearGradient>' +
      '<linearGradient id="fb' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8d8d"/><stop offset="1" stop-color="#9a1020"/></linearGradient>' +
      '<linearGradient id="fb' + id + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dffb4"/><stop offset="1" stop-color="#0d6a34"/></linearGradient>' +
      '<linearGradient id="fb' + id + 'd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#c48a00"/></linearGradient>' +
      '<radialGradient id="fb' + id + 'n" cx="35%" cy="35%" r="65%"><stop offset="0" stop-color="#fff"/><stop offset="0.4" stop-color="#ff4d4d"/><stop offset="1" stop-color="#8a0000"/></radialGradient>' +
      '</defs><ellipse cx="100" cy="250" rx="46" ry="8" fill="#000" opacity="0.16"/>';
  }

  var BODY = {
    elf: fallbackDefs('elf') +
      '<path d="M62 78 L30 98 L58 110 Z" fill="#ffd0b0" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M138 78 L170 98 L142 110 Z" fill="#ffd0b0" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M68 130 Q60 190 74 210 Q100 226 126 210 Q140 190 132 130 Q116 148 100 150 Q84 148 68 130 Z" fill="url(#fbelfc)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M70 128 q8 -12 12 0 q8 -12 12 0 q8 -12 12 0 q8 -12 12 0 q8 -12 12 0" fill="#fff"/>' +
      '<path d="M74 176 h52" stroke="#6b3e1f" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="88" y="168" width="24" height="16" rx="3" fill="url(#fbelfd)" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M72 188 q-4 40 10 52" fill="url(#fbelfb)" stroke="#3a2a22" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M128 188 q4 40 18 48" fill="none" stroke="#14924a" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M66 58 Q70 8 108 10 Q148 6 146 58" fill="url(#fbelfc)" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="58" rx="40" ry="10" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<circle cx="146" cy="28" r="8" fill="url(#fbelfd)" stroke="#3a2a22" stroke-width="2"/>',
    reindeer: fallbackDefs('deer') +
      '<path d="M78 60 Q50 8 72 20 M122 60 Q150 8 128 20" fill="none" stroke="#6b3e1f" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M78 60 Q50 8 72 20 M122 60 Q150 8 128 20" fill="none" stroke="#c48a58" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="46" cy="96" rx="14" ry="18" fill="#a86a3c" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="154" cy="96" rx="14" ry="18" fill="#a86a3c" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="168" rx="48" ry="40" fill="#c4844a" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="176" rx="26" ry="22" fill="#f0d2a8"/>' +
      '<ellipse cx="78" cy="214" rx="16" ry="26" fill="#a86a3c" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="122" cy="214" rx="16" ry="26" fill="#a86a3c" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="74" cy="240" rx="16" ry="8" fill="#3a2414"/><ellipse cx="126" cy="240" rx="16" ry="8" fill="#3a2414"/>' +
      '<circle cx="100" cy="114" r="9" fill="url(#fbdeern)"/>',
    santa: fallbackDefs('santa') +
      '<path d="M64 128 Q56 190 72 208 Q100 224 128 208 Q144 190 136 128 Q116 148 100 150 Q84 148 64 128 Z" fill="url(#fbsantab)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M66 126 q10 -14 14 0 q10 -14 14 0 q10 -14 14 0 q10 -14 12 0" fill="#fff"/>' +
      '<path d="M68 196 q32 16 64 0" fill="#fff"/>' +
      '<rect x="88" y="168" width="24" height="16" rx="3" fill="url(#fbsantad)" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M72 186 h20 v48 q-16 8 -18 -8 z" fill="url(#fbsantab)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M108 186 h20 v48 q16 8 -4 8 q-16 -4 -16 -16 z" fill="url(#fbsantab)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M62 62 Q78 8 116 14 Q156 8 148 66" fill="url(#fbsantab)" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="64" rx="44" ry="12" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<circle cx="150" cy="28" r="11" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M66 108 Q100 156 134 108 Q118 132 100 134 Q82 132 66 108 Z" fill="#fff" stroke="#3a2a22" stroke-width="3"/>',
    snowman: fallbackDefs('snow') +
      '<circle cx="100" cy="206" r="38" fill="url(#fbsnowa)" stroke="#3a2a22" stroke-width="3"/>' +
      '<circle cx="100" cy="152" r="32" fill="#fff" stroke="#3a2a22" stroke-width="3"/>' +
      '<circle cx="100" cy="58" r="40" fill="#fff" stroke="#3a2a22" stroke-width="3"/>' +
      '<circle cx="100" cy="146" r="5" fill="#2a241c"/><circle cx="100" cy="166" r="5" fill="#2a241c"/><circle cx="100" cy="186" r="5" fill="#2a241c"/>' +
      '<path d="M62 96 Q100 80 138 96 L132 112 Q100 122 68 112 Z" fill="#c4121c" stroke="#3a2a22" stroke-width="3"/>' +
      '<rect x="80" y="4" width="40" height="26" fill="#1c2430" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M70 28 h60 v10 h-60 z" fill="#1c2430" stroke="#3a2a22" stroke-width="2"/>' +
      '<ellipse cx="72" cy="62" rx="7" ry="4" fill="#ff9aab"/><ellipse cx="128" cy="62" rx="7" ry="4" fill="#ff9aab"/>' +
      '<path d="M34 148 Q16 128 28 112" fill="none" stroke="#6b3e1f" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M166 148 Q184 128 172 112" fill="none" stroke="#6b3e1f" stroke-width="5" stroke-linecap="round"/>',
    gingerbread: fallbackDefs('cook') +
      '<ellipse cx="100" cy="74" rx="42" ry="36" fill="#e0a05a" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M68 124 Q62 190 78 208 Q100 224 122 208 Q138 190 132 124 Q116 144 100 146 Q84 144 68 124 Z" fill="#d4893a" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M78 150 Q100 168 122 150 M84 168 q16 10 32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="86" cy="160" r="6" fill="#e82429"/><circle cx="114" cy="168" r="6" fill="#3dce73"/><circle cx="100" cy="182" r="6" fill="#6fd4ff"/>' +
      '<path d="M66 48 Q100 34 134 48 Q126 68 100 72 Q74 68 66 48 Z" fill="#fff"/>' +
      '<path d="M40 150 q-16 8 -8 24" fill="none" stroke="#d4893a" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M160 150 q16 8 8 24" fill="none" stroke="#d4893a" stroke-width="16" stroke-linecap="round"/>',
    penguin: fallbackDefs('peng') +
      '<ellipse cx="42" cy="170" rx="16" ry="30" fill="#1c2430" stroke="#3a2a22" stroke-width="3" transform="rotate(-16 42 170)"/>' +
      '<ellipse cx="158" cy="170" rx="16" ry="30" fill="#1c2430" stroke="#3a2a22" stroke-width="3" transform="rotate(16 158 170)"/>' +
      '<path d="M36 150 q10 -18 16 0" fill="none" stroke="#9fd4ff" stroke-width="4"/>' +
      '<ellipse cx="100" cy="170" rx="50" ry="60" fill="#1c2430" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="180" rx="28" ry="40" fill="#f7fbff" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="190" rx="10" ry="6" fill="#ffb7c8" opacity="0.7"/>' +
      '<ellipse cx="100" cy="78" rx="40" ry="36" fill="#1c2430" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="98" rx="12" ry="8" fill="#f5a524" stroke="#3a2a22" stroke-width="2"/>' +
      '<ellipse cx="74" cy="62" rx="7" ry="4" fill="#ff9aab"/><ellipse cx="126" cy="62" rx="7" ry="4" fill="#ff9aab"/>' +
      '<ellipse cx="74" cy="240" rx="16" ry="8" fill="#f5a524"/><ellipse cx="126" cy="240" rx="16" ry="8" fill="#f5a524"/>',
    nutcracker: fallbackDefs('nut') +
      '<path d="M60 124 L72 200 Q100 216 128 200 L140 124 Q118 144 100 146 Q82 144 60 124 Z" fill="url(#fbnutb)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M88 130 h24 v60 h-24 z" fill="#fff" stroke="#f0c14a" stroke-width="3"/>' +
      '<circle cx="100" cy="150" r="4" fill="url(#fbnutd)"/><circle cx="100" cy="168" r="4" fill="url(#fbnutd)"/><circle cx="100" cy="186" r="4" fill="url(#fbnutd)"/>' +
      '<path d="M56 126 h22 l-6 12 h-10 z" fill="url(#fbnutd)" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M144 126 h-22 l6 12 h10 z" fill="url(#fbnutd)" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M74 10 h52 v28 q-8 10 -26 10 q-18 0 -26 -10 z" fill="url(#fbnutb)" stroke="#3a2a22" stroke-width="3"/>' +
      '<rect x="72" y="36" width="56" height="12" fill="#1c2430"/>' +
      '<path d="M70 108 Q100 130 130 108 Q118 122 100 124 Q82 122 70 108 Z" fill="#f4efe6" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M74 186 h20 v50 h-20 z" fill="#1c2430"/><path d="M106 186 h20 v50 h-20 z" fill="#1c2430"/>',
    tudi: fallbackDefs('tudi') +
      '<path d="M66 130 Q58 190 74 208 Q100 224 126 208 Q142 190 134 130 Q116 148 100 150 Q84 148 66 130 Z" fill="url(#fbtudib)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M72 148 h56 v12 h-56 z" fill="url(#fbtudid)" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M72 164 h56 v8 h-56 z" fill="#f7fbff" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M76 152 h48 M76 168 h48" stroke="#fff" stroke-width="3"/>' +
      '<path d="M68 178 h64 v14 h-64 z" fill="#6b3e1f" stroke="#3a2a22" stroke-width="2"/>' +
      '<rect x="74" y="174" width="12" height="16" fill="#d5dde3" stroke="#3a2a22" stroke-width="2"/>' +
      '<rect x="114" y="174" width="14" height="16" fill="#f5c518" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M74 190 h18 v44 h-18 z" fill="#243044"/><path d="M108 190 h18 v44 h-18 z" fill="#243044"/>' +
      '<path d="M64 58 Q74 22 100 20 Q126 22 136 58 L128 70 H72 Z" fill="url(#fbtudid)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M56 62 h88 v12 h-88 z" fill="#e2b000" stroke="#3a2a22" stroke-width="2"/>',
    chiller: fallbackDefs('chill') +
      '<rect x="48" y="16" width="14" height="30" rx="4" fill="#c5d0d8" stroke="#3a2a22" stroke-width="2"/>' +
      '<circle cx="55" cy="14" r="8" fill="#e82429"/>' +
      '<rect x="54" y="70" width="92" height="130" rx="16" fill="#2c629c" stroke="#3a2a22" stroke-width="3"/>' +
      '<rect x="66" y="84" width="68" height="56" rx="8" fill="#102033" stroke="#6fd4ff" stroke-width="4"/>' +
      '<circle cx="88" cy="168" r="8" fill="#6fd4ff"/><circle cx="116" cy="168" r="8" fill="#f5c518"/>' +
      '<path d="M72 206 h16 v28 h-16 z" fill="#1c2430"/><path d="M112 206 h16 v28 h-16 z" fill="#1c2430"/>' +
      '<ellipse cx="80" cy="242" rx="14" ry="7" fill="#111"/><ellipse cx="124" cy="242" rx="14" ry="7" fill="#111"/>',
    inflatable: fallbackDefs('blow') +
      '<ellipse cx="100" cy="176" rx="58" ry="52" fill="url(#fbblowb)" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="78" cy="156" rx="16" ry="24" fill="#fff" opacity="0.28"/>' +
      '<ellipse cx="100" cy="188" rx="28" ry="30" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M70 160 q30 16 60 0" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/>' +
      '<ellipse cx="100" cy="70" rx="48" ry="40" fill="#ff6b6b" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M70 42 Q100 16 130 42 Q118 56 100 58 Q82 56 70 42 Z" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M64 110 Q100 146 136 110 Q120 128 100 130 Q80 128 64 110 Z" fill="#fff" stroke="#3a2a22" stroke-width="2"/>' +
      '<ellipse cx="74" cy="240" rx="16" ry="8" fill="#222"/><ellipse cx="126" cy="240" rx="16" ry="8" fill="#222"/>',
    monster: fallbackDefs('mon') +
      '<path d="M72 64 Q58 20 88 42" fill="#1d5c28" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M128 64 Q142 20 112 42" fill="#1d5c28" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="96" rx="46" ry="40" fill="#3f8f46" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="176" rx="52" ry="46" fill="#3f8f46" stroke="#3a2a22" stroke-width="3"/>' +
      '<ellipse cx="100" cy="186" rx="28" ry="24" fill="#c6ee9a"/>' +
      '<ellipse cx="76" cy="62" rx="7" ry="4" fill="#ff9aab"/><ellipse cx="124" cy="62" rx="7" ry="4" fill="#ff9aab"/>' +
      '<ellipse cx="74" cy="240" rx="16" ry="8" fill="#214c28"/><ellipse cx="126" cy="240" rx="16" ry="8" fill="#214c28"/>' +
      '<path d="M34 190 l-8 8 10 2 z" fill="#e7f8d8" stroke="#3a2a22" stroke-width="2"/>' +
      '<path d="M166 190 l8 8 -10 2 z" fill="#e7f8d8" stroke="#3a2a22" stroke-width="2"/>',
    tree: fallbackDefs('tree') +
      '<path d="M100 16 L132 68 H114 L152 120 H118 L164 182 H36 L82 120 H48 L86 68 H68 Z" fill="url(#fbtreec)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M100 28 L120 68 H100 Z" fill="#d8ff9a" opacity="0.5"/>' +
      '<rect x="86" y="182" width="28" height="40" rx="5" fill="#6b3e1f" stroke="#3a2a22" stroke-width="3"/>' +
      '<circle cx="64" cy="120" r="7" fill="#e82429" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="140" cy="136" r="6" fill="#f5c518" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="72" cy="164" r="6" fill="#6fd4ff" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="132" cy="168" r="6" fill="#fff" stroke="#3a2a22" stroke-width="1.5"/>' +
      '<polygon points="100,2 108,18 126,18 112,28 118,46 100,34 82,46 88,28 74,18 92,18" fill="url(#fbtreed)" stroke="#8a6200" stroke-width="2"/>'
  };

  function byId(id) {
    for (var i = 0; i < COSTUMES.length; i++) {
      if (COSTUMES[i].id === id) return COSTUMES[i];
    }
    return COSTUMES[0];
  }

  function valid(id) {
    return byId(id).id;
  }

  var poseTimer = 0;
  var castSeq = 0;
  var tileRoot = null;

  function faceNode(avatar, costume) {
    var face = document.createElement('div');
    face.className = 'cast-face';
    if (costume && costume.face) {
      face.style.left = costume.face.l + '%';
      face.style.top = costume.face.t + '%';
      face.style.width = costume.face.w + '%';
      face.style.height = costume.face.h + '%';
    }
    if (avatar.photo) {
      var img = document.createElement('img');
      img.alt = '';
      img.src = avatar.photo;
      face.appendChild(img);
    } else {
      var art = document.createElement('div');
      art.className = 'cast-face-art';
      art.innerHTML = Tudi.avatar.render(avatar);
      face.appendChild(art);
    }
    return face;
  }

  function build(avatar, pose, opts) {
    avatar = Tudi.avatar.normalize(avatar);
    var costume = byId(avatar.costume);
    var root = document.createElement('div');
    root.className = 'cast cast-' + (pose || 'idle') + (costume.id === 'avatar' ? ' cast-plain' : ' cast-' + costume.id);
    root.setAttribute('data-cast', '1');
    if (!opts || opts.self !== false) root.classList.add('cast-self');
    if (!opts || opts.scene !== false) {
      var scene = document.createElement('div');
      scene.className = 'cast-backdrop scene-' + (avatar.backdrop || 'midnight');
      scene.setAttribute('aria-hidden', 'true');
      root.appendChild(scene);
    }
    var body = document.createElement('div');
    body.className = 'cast-body';
    if (costume.id === 'avatar') {
      var art = document.createElement('div');
      art.className = 'cast-plain-art';
      art.innerHTML = Tudi.avatar.render(avatar);
      body.appendChild(art);
      if (avatar.photo) {
        var photo = document.createElement('img');
        photo.className = 'cast-plain-photo';
        photo.alt = '';
        photo.src = avatar.photo;
        body.appendChild(photo);
      }
    } else {
      var gid = 'g' + (++castSeq);
      var drawn = Tudi.costumeArt && Tudi.costumeArt.draw(costume.id, gid);
      function layer(className, markup) {
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 200 260');
        svg.setAttribute('class', 'cast-svg ' + className);
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = markup || '';
        return svg;
      }
      if (drawn) {
        body.appendChild(layer('cast-svg-back', drawn.back));
        var face = faceNode(avatar, costume);
        body.appendChild(face);
        body.appendChild(layer('cast-svg-front', drawn.front));
      } else {
        body.appendChild(layer('cast-svg-back', BODY[costume.id] || ''));
      }
    }
    var spark = document.createElement('div');
    spark.className = 'cast-spark';
    spark.innerHTML = '<i></i><i></i><i></i><i></i>';
    root.appendChild(body);
    root.appendChild(spark);
    return root;
  }

  function mount(el, avatar, pose, opts) {
    el.innerHTML = '';
    el.appendChild(build(avatar, pose, opts));
  }

  function pose(name) {
    var nodes = document.querySelectorAll('.cast-self');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.remove('cast-idle', 'cast-cheer', 'cast-flop', 'cast-combo', 'cast-dance', 'cast-disco', 'cast-robot', 'cast-floss', 'cast-jazz', 'cast-belly', 'cast-slip', 'cast-hop', 'cast-jig');
      nodes[i].classList.add('cast-' + name);
    }
    clearTimeout(poseTimer);
    var held = { idle: 1, dance: 1, disco: 1, robot: 1, floss: 1, jazz: 1, belly: 1, slip: 1, hop: 1, jig: 1 };
    if (!held[name]) poseTimer = setTimeout(function () { pose('idle'); }, 900);
  }

  function cropToPhoto(img, view) {
    var size = 256;
    var out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    var ctx = out.getContext('2d');
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    var k = size / view.stage;
    ctx.drawImage(img, view.x * k, view.y * k, img.width * view.scale * k, img.height * view.scale * k);
    var url = '';
    try { url = out.toDataURL('image/webp', 0.72); } catch (err) { url = ''; }
    if (!url || url.indexOf('data:image/webp') !== 0) url = out.toDataURL('image/jpeg', 0.72);
    return url;
  }

  function storageOk(sample) {
    try {
      localStorage.setItem('tudi.photo.probe', sample);
      localStorage.removeItem('tudi.photo.probe');
      return true;
    } catch (err) {
      try { localStorage.removeItem('tudi.photo.probe'); } catch (ignore) { /* full */ }
      return false;
    }
  }

  function openCrop(img, host, onReady) {
    var inline = !!(host && host.nodeType === 1);
    var stageSize = inline ? 220 : 280;
    var radius = Math.round(stageSize * 0.39);
    var center = stageSize / 2;
    var cover = (radius * 2) / Math.min(img.width, img.height);
    var focus = img.height > img.width * 1.05 ? 0.36 : 0.46;
    var startScale = cover * 1.28;
    var view = {
      stage: stageSize,
      scale: startScale,
      x: center - (img.width * startScale) / 2,
      y: center - img.height * startScale * focus
    };
    var stage = document.createElement('div');
    stage.className = 'crop-stage';
    var wrap = document.createElement('div');
    wrap.className = 'crop-wrap';
    var canvas = document.createElement('canvas');
    canvas.width = stageSize;
    canvas.height = stageSize;
    canvas.className = 'crop-canvas';
    var note = document.createElement('p');
    note.className = 'fine';
    note.textContent = 'Drag the face, or tap the arrows. Slide to zoom.';
    var warn = document.createElement('p');
    warn.className = 'error-text';
    var actions = document.createElement('div');
    actions.className = 'lock-row';
    var use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn btn-primary';
    use.textContent = 'Use this photo';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-ghost';
    cancel.textContent = 'Cancel';
    actions.appendChild(use);
    actions.appendChild(cancel);
    var slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'zoom-slider';
    slider.min = '1';
    slider.max = '4';
    slider.step = '0.01';
    slider.value = '1.28';
    slider.setAttribute('aria-label', 'Zoom');
    var zoomRow = document.createElement('div');
    zoomRow.className = 'zoom-row';
    var zoomOut = document.createElement('button');
    zoomOut.type = 'button';
    zoomOut.className = 'btn btn-ghost nudge-btn';
    zoomOut.textContent = '−';
    zoomOut.setAttribute('aria-label', 'Zoom out');
    var zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.className = 'btn btn-ghost nudge-btn';
    zoomIn.textContent = '+';
    zoomIn.setAttribute('aria-label', 'Zoom in');
    zoomRow.appendChild(zoomOut);
    zoomRow.appendChild(slider);
    zoomRow.appendChild(zoomIn);
    var pad = document.createElement('div');
    pad.className = 'nudge-pad';
    function nudgeBtn(label, name, dx, dy) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-ghost nudge-btn';
      btn.textContent = label;
      btn.setAttribute('aria-label', name);
      btn.addEventListener('click', function () {
        view.x += dx;
        view.y += dy;
        draw();
      });
      return btn;
    }
    pad.appendChild(document.createElement('span'));
    pad.appendChild(nudgeBtn('↑', 'Move up', 0, 14));
    pad.appendChild(document.createElement('span'));
    pad.appendChild(nudgeBtn('←', 'Move left', 14, 0));
    pad.appendChild(document.createElement('span'));
    pad.appendChild(nudgeBtn('→', 'Move right', -14, 0));
    pad.appendChild(document.createElement('span'));
    pad.appendChild(nudgeBtn('↓', 'Move down', 0, -14));
    pad.appendChild(document.createElement('span'));
    wrap.appendChild(canvas);
    wrap.appendChild(zoomRow);
    wrap.appendChild(pad);
    wrap.appendChild(note);
    wrap.appendChild(warn);
    wrap.appendChild(actions);
    if (inline) {
      wrap.classList.add('crop-inline');
      host.innerHTML = '';
      host.appendChild(wrap);
    } else {
      stage.appendChild(wrap);
      document.body.appendChild(stage);
      if (host) host.innerHTML = '';
    }

    var ctx = canvas.getContext('2d');
    function draw() {
      ctx.clearRect(0, 0, stageSize, stageSize);
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, view.x, view.y, img.width * view.scale, img.height * view.scale);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#6fd4ff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    draw();

    var pointers = {};
    var lastDist = 0;
    function pinch() {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return 0;
      var a = pointers[ids[0]];
      var b = pointers[ids[1]];
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    }
    canvas.addEventListener('pointerdown', function (event) {
      canvas.setPointerCapture(event.pointerId);
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      lastDist = pinch();
    });
    canvas.addEventListener('pointermove', function (event) {
      var prev = pointers[event.pointerId];
      if (!prev) return;
      var ids = Object.keys(pointers);
      if (ids.length >= 2) {
        pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
        var dist = pinch();
        if (lastDist) zoom(dist / lastDist);
        lastDist = dist;
        return;
      }
      view.x += event.clientX - prev.x;
      view.y += event.clientY - prev.y;
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      draw();
    });
    function endPointer(event) {
      delete pointers[event.pointerId];
      lastDist = pinch();
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', function (event) {
      event.preventDefault();
      zoom(event.deltaY < 0 ? 1.06 : 0.94);
    }, { passive: false });

    function zoom(factor) {
      var next = Math.max(cover, Math.min(cover * 4, view.scale * factor));
      var cx = center;
      var cy = center;
      var px = (cx - view.x) / view.scale;
      var py = (cy - view.y) / view.scale;
      view.scale = next;
      view.x = cx - px * view.scale;
      view.y = cy - py * view.scale;
      slider.value = String(view.scale / cover);
      draw();
    }
    slider.addEventListener('input', function () {
      var target = cover * parseFloat(slider.value || '1');
      if (!view.scale) return;
      zoom(target / view.scale);
    });

    zoomOut.addEventListener('click', function () { zoom(0.9); });
    zoomIn.addEventListener('click', function () { zoom(1.12); });

    function closeCrop() {
      if (inline) {
        if (wrap.parentNode) wrap.remove();
      } else if (stage.parentNode) stage.remove();
    }
    cancel.addEventListener('click', closeCrop);
    use.addEventListener('click', function () {
      use.disabled = true;
      warn.textContent = 'Cutting out the background…';
      var cropped = cropCanvas(img, view);
      cutout(cropped).then(function (url) {
        if (!url || url.length > 220000) {
          warn.textContent = 'That crop is too heavy for this browser. Zoom in a little and try again.';
          use.disabled = false;
          return;
        }
        if (!storageOk(url)) {
          warn.textContent = 'This device’s storage is full. Your photo stays unsaved. The illustrated look is still here.';
          use.disabled = false;
          return;
        }
        closeCrop();
        onReady(url);
      });
    });
  }

  function cropCanvas(img, view) {
    var size = 512;
    var out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    var ctx = out.getContext('2d');
    var k = size / view.stage;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, view.x * k, view.y * k, img.width * view.scale * k, img.height * view.scale * k);
    return out;
  }

  function circleUrl(source) {
    var out = document.createElement('canvas');
    out.width = 256;
    out.height = 256;
    var ctx = out.getContext('2d');
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(source, 0, 0, 256, 256);
    return out.toDataURL('image/png');
  }

  function fitSubject(source) {
    var size = 256;
    var tmp = document.createElement('canvas');
    tmp.width = size;
    tmp.height = size;
    var tctx = tmp.getContext('2d');
    tctx.drawImage(source, 0, 0, size, size);
    var data = tctx.getImageData(0, 0, size, size).data;
    var minX = size;
    var minY = size;
    var maxX = 0;
    var maxY = 0;
    var opaque = 0;
    var transparent = 0;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var a = data[(y * size + x) * 4 + 3];
        if (a > 24) {
          opaque += 1;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        } else transparent += 1;
      }
    }
    if (transparent < size * size * 0.08 || opaque < 400) return circleUrl(source);
    var bw = Math.max(8, maxX - minX);
    var bh = Math.max(8, maxY - minY);
    var scale = Math.max(size / bw, size / bh);
    var dw = bw * scale;
    var dh = bh * scale;
    var out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    var ctx = out.getContext('2d');
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(tmp, minX, minY, bw, bh, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return out.toDataURL('image/png');
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.SelfieSegmentation) {
        resolve();
        return;
      }
      var script = document.createElement('script');
      script.src = src;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error('script')); };
      document.head.appendChild(script);
    });
  }

  function cutout(source) {
    var framed = circleUrl(source);
    var timed = new Promise(function (resolve) {
      setTimeout(function () { resolve(framed); }, 5000);
    });
    var attempt = loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/selfie_segmentation.js').then(function () {
      if (!window.SelfieSegmentation) return framed;
      return new Promise(function (resolve) {
        var seg = new window.SelfieSegmentation({
          locateFile: function (file) {
            return 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/' + file;
          }
        });
        var settled = false;
        function finish(url) {
          if (settled) return;
          settled = true;
          try { if (seg.close) seg.close(); } catch (err) {}
          resolve(url || framed);
        }
        seg.onResults(function (results) {
          try {
            var out = document.createElement('canvas');
            out.width = 256;
            out.height = 256;
            var ctx = out.getContext('2d');
            ctx.drawImage(source, 0, 0, 256, 256);
            ctx.globalCompositeOperation = 'destination-in';
            if (results.segmentationMask) ctx.drawImage(results.segmentationMask, 0, 0, 256, 256);
            finish(fitSubject(out));
          } catch (err) {
            finish(framed);
          }
        });
        seg.setOptions({ modelSelection: 1 });
        seg.send({ image: source }).catch(function () { finish(framed); });
      });
    }).catch(function () { return framed; });
    return Promise.race([attempt, timed]);
  }

  function enhanceBuilder(container, api) {
    var block = document.createElement('div');
    block.className = 'opt-block photo-block';
    var label = document.createElement('p');
    label.className = 'opt-label';
    label.textContent = 'Photo and costume';
    var note = document.createElement('p');
    note.className = 'fine';
    note.textContent = 'Your photo stays on this device.';
    var row = document.createElement('div');
    row.className = 'lock-row';
    var fileLabel = document.createElement('label');
    fileLabel.className = 'btn btn-ghost';
    fileLabel.textContent = 'Use my photo';
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'user');
    input.className = 'photo-file';
    fileLabel.appendChild(input);
    var clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'btn btn-ghost';
    clear.textContent = 'Remove photo';
    row.appendChild(fileLabel);
    row.appendChild(clear);
    var cropHost = document.createElement('div');
    var costumes = document.createElement('div');
    costumes.className = 'costume-grid';
    tileRoot = costumes;
    COSTUMES.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'costume-tile';
      btn.setAttribute('data-avatar-key', 'costume');
      btn.setAttribute('data-avatar-value', item.id);
      var art = document.createElement('div');
      art.className = 'costume-tile-art';
      var name = document.createElement('span');
      name.textContent = item.name;
      btn.appendChild(art);
      btn.appendChild(name);
      costumes.appendChild(btn);
    });
    paintTiles(api.get());
    block.appendChild(label);
    block.appendChild(note);
    block.appendChild(row);
    block.appendChild(cropHost);
    block.appendChild(costumes);
    var preview = container.querySelector('.avatar-preview-row');
    if (preview && preview.nextSibling) container.insertBefore(block, preview.nextSibling);
    else container.appendChild(block);

    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type)) {
        cropHost.innerHTML = '<p class="error-text">Choose a picture.</p>';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          openCrop(img, cropHost, function (url) {
            var next = api.get();
            next.photo = url;
            api.set(next);
          });
        };
        img.onerror = function () {
          cropHost.innerHTML = '<p class="error-text">That picture could not be opened.</p>';
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    clear.addEventListener('click', function () {
      var next = api.get();
      next.photo = '';
      api.set(next);
    });
  }

  function paintTiles(avatar) {
    if (!tileRoot || !avatar) return;
    var buttons = tileRoot.querySelectorAll('.costume-tile');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var art = btn.querySelector('.costume-tile-art');
      var sample = Tudi.avatar.normalize(avatar);
      sample.costume = btn.getAttribute('data-avatar-value');
      mount(art, sample, 'idle', { self: false });
    }
  }

  var STAGE_DANCES = ['disco', 'robot', 'floss', 'jazz', 'belly', 'slip', 'hop', 'jig'];

  function preparePhoto(file, host, onReady) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () { openCrop(img, host, onReady); };
      img.onerror = function () {
        host.innerHTML = '<p class="error-text">That picture could not be opened.</p>';
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function openStage(avatar) {
    var existing = document.querySelector('.avatar-stage');
    if (existing) existing.remove();
    var root = document.createElement('div');
    root.className = 'avatar-stage';
    var frame = document.createElement('div');
    frame.className = 'avatar-stage-frame';
    mount(frame, avatar, 'disco', { self: true });
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn btn-primary';
    close.textContent = 'Close';
    var scale = 1;
    function apply() { frame.style.transform = 'scale(' + scale + ')'; }
    var pointers = {};
    var last = 0;
    root.addEventListener('pointerdown', function (event) {
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]];
        var b = pointers[ids[1]];
        last = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      }
    });
    root.addEventListener('pointermove', function (event) {
      if (!pointers[event.pointerId]) return;
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      var ids = Object.keys(pointers);
      if (ids.length < 2 || !last) return;
      var a = pointers[ids[0]];
      var b = pointers[ids[1]];
      var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      scale = Math.max(1, Math.min(3, scale * (dist / last)));
      last = dist;
      apply();
    });
    function end(event) { delete pointers[event.pointerId]; last = 0; }
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    var taps = 0;
    frame.addEventListener('click', function () {
      taps += 1;
      setTimeout(function () { taps = 0; }, 280);
      if (taps >= 2) {
        scale = scale > 1.2 ? 1 : 1.8;
        apply();
      }
    });
    close.addEventListener('click', function () { root.remove(); clearInterval(timer); });
    var step = 0;
    var timer = setInterval(function () {
      step = (step + 1) % STAGE_DANCES.length;
      pose(STAGE_DANCES[step]);
    }, 1600);
    root.appendChild(frame);
    root.appendChild(close);
    document.body.appendChild(root);
  }

  Tudi.cast = {
    list: function () { return COSTUMES.map(function (item) { return { id: item.id, name: item.name }; }); },
    valid: valid,
    mount: mount,
    pose: pose,
    paintTiles: paintTiles,
    preparePhoto: preparePhoto,
    openStage: openStage,
    enhanceBuilder: enhanceBuilder
  };
})(window.Tudi = window.Tudi || {});
