(function (Tudi) {
  'use strict';

  // TODO: export the real chiller plant as a .glb, drop it at
  // assets/models/chiller-plant.glb, and set this path. The box room hides
  // itself once the model loads. Move ITEMS positions so they sit on the model.
  var CHILLER_MODEL_URL = '';

  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';
  var ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js';
  var GLTF_URL = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';

  var ITEMS = [
    { id: 'wrench', name: 'Golden wrench', emoji: '🔧', pos: [0.2, 2.55, -0.6], hint: 'On top of the big blue machine' },
    { id: 'filter', name: 'Air filter', emoji: '🧽', pos: [-2.4, 0.55, -2.8], hint: 'Low, behind the chiller' },
    { id: 'gauge', name: 'Round gauge', emoji: '🌡️', pos: [5.6, 1.8, -5.4], hint: 'On the right-hand wall' },
    { id: 'valve', name: 'Valve wheel', emoji: '⚙️', pos: [-5.3, 1.45, 2.4], hint: 'On the left side of the room' },
    { id: 'clipboard', name: 'Clipboard', emoji: '📋', pos: [3.3, 0.95, 3.1], hint: 'By the orange pump' }
  ];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-tudi-src="' + src + '"]');
      if (existing && existing.getAttribute('data-loaded') === 'yes') {
        resolve();
        return;
      }
      if (existing) {
        existing.addEventListener('load', function () { resolve(); });
        existing.addEventListener('error', function () { reject(new Error(src)); });
        return;
      }
      var script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.setAttribute('data-tudi-src', src);
      script.onload = function () {
        script.setAttribute('data-loaded', 'yes');
        resolve();
      };
      script.onerror = function () { reject(new Error(src)); };
      document.head.appendChild(script);
    });
  }

  function loadThree() {
    var chain = loadScript(THREE_URL).then(function () { return loadScript(ORBIT_URL); });
    if (CHILLER_MODEL_URL) chain = chain.then(function () { return loadScript(GLTF_URL); });
    return chain.then(function () { return window.THREE; });
  }

  function emojiSprite(THREE, emoji) {
    var canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    var g = canvas.getContext('2d');
    g.font = '96px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(emoji, 64, 72);
    var material = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true });
    var sprite = new THREE.Sprite(material);
    sprite.scale.set(0.72, 0.72, 1);
    return sprite;
  }

  function mount(THREE, container, ctx) {
    var ui = Tudi.ui;
    var params = ctx.params || { items: ctx.difficulty.itemCount || 4, seconds: 80, tapMove: ctx.difficulty.hints, hints: ctx.difficulty.hints, glow: ctx.difficulty.hints, hit: 0.4 };
    var count = Math.max(1, Math.min(ITEMS.length, params.items || ITEMS.length));
    var hunt = ITEMS.slice(0, count);
    var found = {};
    var done = false;
    var walkTarget = null;
    var huntTimer = null;
    var pending = [];
    var keys = { w: false, a: false, s: false, d: false };
    var stick = { x: 0, y: 0 };
    var clickables = [];
    var alive = true;

    container.innerHTML = '';
    var hud = ui.el('div', { class: 'hunt-hud' });
    var stage = ui.el('div', { class: 'hunt-stage' });
    var hint = ui.el('p', { class: 'hint' });
    var list = ui.el('div', { class: 'item-list' });
    var endBtn = ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'End hunt' });
    hud.appendChild(ui.el('p', { class: 'hunt-count', text: '0 / ' + hunt.length + ' found' }));
    hud.appendChild(endBtn);

    hunt.forEach(function (item) {
      list.appendChild(ui.el('span', { class: 'item-chip', 'data-id': item.id, text: item.emoji + ' ' + item.name }));
    });

    var joy = ui.el('div', { class: 'joystick', 'aria-label': 'Move joystick' });
    var knob = ui.el('div', { class: 'joystick-knob' });
    joy.appendChild(knob);
    var joyPointer = null;
    function moveStick(event) {
      var rect = joy.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = event.clientX - cx;
      var dy = event.clientY - cy;
      var max = rect.width / 2 - 16;
      var dist = Math.hypot(dx, dy) || 1;
      var scale = Math.min(1, max / dist);
      stick.x = (dx * scale) / max;
      stick.y = (dy * scale) / max;
      knob.style.transform = 'translate(' + (dx * scale) + 'px,' + (dy * scale) + 'px)';
    }
    function resetStick() {
      stick.x = 0;
      stick.y = 0;
      knob.style.transform = 'translate(0, 0)';
      joyPointer = null;
    }
    joy.addEventListener('pointerdown', function (event) {
      joyPointer = event.pointerId;
      joy.setPointerCapture(event.pointerId);
      moveStick(event);
    });
    joy.addEventListener('pointermove', function (event) {
      if (event.pointerId !== joyPointer) return;
      moveStick(event);
    });
    joy.addEventListener('pointerup', resetStick);
    joy.addEventListener('pointercancel', resetStick);

    if (params.tapMove) joy.classList.add('is-hidden');
    var help = params.tapMove
      ? 'Tap the floor to walk. Tap a glowing part.'
      : 'Drag to look. Use the joystick or WASD. Tap a glowing part.';

    stage.appendChild(joy);
    container.appendChild(ui.el('div', { class: 'stack' }, [
      ui.todo('TODO: set CHILLER_MODEL_URL in js/games/chiller-hunt.js and drop the plant at assets/models/chiller-plant.glb. This room is a stand-in.'),
      hud,
      ui.el('p', { class: 'fine', text: help }),
      stage,
      hint,
      list
    ]));

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch (err) {
      renderer = null;
    }
    if (!renderer || !renderer.getContext()) {
      stage.appendChild(ui.el('p', { class: 'feedback', text: 'This browser can’t show the 3D plant. Try another device.' }));
      return function () {};
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    stage.insertBefore(renderer.domElement, joy);
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb7d4ea);
    var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 80);
    camera.position.set(0.4, 2.5, 6.4);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.3, -0.4);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.minDistance = 1.4;
    controls.maxDistance = 14;
    if (controls.touches && THREE.TOUCH) {
      controls.touches.ONE = THREE.TOUCH.ROTATE;
      controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    }

    scene.add(new THREE.HemisphereLight(0xfff6ee, 0x6a849c, 0.62));
    var sun = new THREE.DirectionalLight(0xffffff, 0.72);
    sun.position.set(4, 10, 6);
    scene.add(sun);

    var placeholder = new THREE.Group();
    placeholder.userData.placeholder = true;
    scene.add(placeholder);

    function box(w, h, d, x, y, z, color) {
      var mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color: color })
      );
      mesh.position.set(x, y, z);
      placeholder.add(mesh);
      return mesh;
    }

    var floorTex = document.createElement('canvas');
    floorTex.width = floorTex.height = 64;
    var fg = floorTex.getContext('2d');
    fg.fillStyle = '#f6e7da';
    fg.fillRect(0, 0, 64, 64);
    fg.strokeStyle = '#e7cbb8';
    fg.lineWidth = 3;
    fg.strokeRect(2, 2, 60, 60);
    var tex = new THREE.CanvasTexture(floorTex);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    var floor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.4, 16),
      new THREE.MeshLambertMaterial({ map: tex })
    );
    floor.position.y = -0.2;
    floor.userData.floor = true;
    scene.add(floor);
    box(16, 5, 0.35, 0, 2.5, -8, 0xf0d2c4);
    box(16, 5, 0.35, 0, 2.5, 8, 0xf0d2c4);
    box(0.35, 5, 16, -8, 2.5, 0, 0xf0d2c4);
    box(0.35, 5, 16, 8, 2.5, 0, 0xf0d2c4);
    box(10, 0.18, 0.08, 0, 1.15, -7.8, 0xE82429);
    box(3.4, 2.2, 1.7, 0, 1.1, -1, 0x2c629c);
    box(3.5, 0.18, 1.8, 0, 2.22, -1, 0x2d567f);
    var pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 2.4, 12),
      new THREE.MeshLambertMaterial({ color: 0xd5dde3 })
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 2.45, -1);
    placeholder.add(pipe);
    box(1.3, 1.1, 1.1, 3.2, 0.55, 2.2, 0xE07A3D);

    if (CHILLER_MODEL_URL && THREE.GLTFLoader) {
      var loader = new THREE.GLTFLoader();
      loader.load(CHILLER_MODEL_URL, function (gltf) {
        if (!alive) return;
        scene.add(gltf.scene);
        placeholder.visible = false;
      });
    }

    hunt.forEach(function (item, index) {
      var group = new THREE.Group();
      group.position.set(item.pos[0], item.pos[1], item.pos[2]);
      var orb = new THREE.Mesh(
        new THREE.SphereGeometry(params.hit || 0.4, 18, 14),
        new THREE.MeshLambertMaterial({ color: 0xF5C518, emissive: 0xF5C518, emissiveIntensity: params.glow ? 0.95 : 0.45 })
      );
      orb.userData.itemId = item.id;
      var sprite = emojiSprite(THREE, item.emoji);
      sprite.position.y = 0.55;
      group.add(orb);
      group.add(sprite);
      if (params.glow) {
        var ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.62, 0.045, 8, 28),
          new THREE.MeshBasicMaterial({ color: 0x6fd4ff })
        );
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        group.userData.hintRing = ring;
        group.userData.itemId = item.id;
      }
      group.userData.baseY = item.pos[1];
      group.userData.phase = index;
      scene.add(group);
      clickables.push(orb);
    });

    function refreshHud() {
      var n = Object.keys(found).length;
      hud.querySelector('.hunt-count').textContent = n + ' / ' + hunt.length + ' found';
      var chips = list.querySelectorAll('.item-chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('is-found', !!found[chips[i].getAttribute('data-id')]);
      }
      hint.textContent = '';
      if (params.hints) {
        for (var j = 0; j < hunt.length; j++) {
          if (!found[hunt[j].id]) {
            hint.textContent = 'Hint: ' + hunt[j].hint;
            break;
          }
        }
      }
    }

    function scoreNow() {
      var ratio = Object.keys(found).length / hunt.length;
      var left = huntTimer ? huntTimer.fractionLeft() : 0;
      return Tudi.score.fromRatio(ratio, left);
    }

    function finish() {
      if (done) return;
      done = true;
      ctx.onFinish(scoreNow());
    }

    endBtn.addEventListener('click', finish);
    refreshHud();

    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2();
    var down = null;
    function pickAt(clientX, clientY) {
      if (done) return false;
      scene.updateMatrixWorld(true);
      var rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      var hits = raycaster.intersectObjects(clickables, false);
      if (hits.length) {
        var id = hits[0].object.userData.itemId;
        if (!id || found[id]) return true;
        found[id] = true;
        hits[0].object.material.emissiveIntensity = 0;
        hits[0].object.material.color.setHex(0xb9c4c4);
        if (hits[0].object.parent && hits[0].object.parent.userData.hintRing) {
          hits[0].object.parent.userData.hintRing.visible = false;
        }
        Tudi.audio.play('ok');
        refreshHud();
        if (Object.keys(found).length === hunt.length) pending.push(setTimeout(finish, 700));
        return true;
      }
      if (params.tapMove) {
        var floorHits = raycaster.intersectObject(floor, false);
        if (floorHits.length) walkTarget = floorHits[0].point.clone();
      }
      return false;
    }
    function onPointerDown(event) {
      down = { x: event.clientX, y: event.clientY };
    }
    function onPointerUp(event) {
      if (!down || done) return;
      var moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
      down = null;
      if (moved > 12) return;
      pickAt(event.clientX, event.clientY);
    }
    function onCanvasClick(event) {
      pickAt(event.clientX, event.clientY);
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('click', onCanvasClick);

    function onKey(event, isDown) {
      if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
      var map = { w: 'w', a: 'a', s: 's', d: 'd', arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' };
      var key = map[event.key.toLowerCase()];
      if (!key) return;
      keys[key] = isDown;
      event.preventDefault();
    }
    function keyDown(event) { onKey(event, true); }
    function keyUp(event) { onKey(event, false); }
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);

    var clock = new THREE.Clock();
    var raf = 0;
    function resize() {
      var w = stage.clientWidth || 1;
      var h = stage.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (Tudi.clock.isPaused()) {
        clock.getDelta();
        return;
      }
      var dt = Math.min(0.05, clock.getDelta());
      if (walkTarget && params.tapMove) {
        var dx = walkTarget.x - camera.position.x;
        var dz = walkTarget.z - camera.position.z;
        var dist = Math.hypot(dx, dz);
        if (dist < 0.25) walkTarget = null;
        else {
          var step = Math.min(dist, 3.5 * dt);
          var mx = dx / dist * step;
          var mz = dz / dist * step;
          camera.position.x = Math.max(-6.3, Math.min(6.3, camera.position.x + mx));
          camera.position.z = Math.max(-6.3, Math.min(6.3, camera.position.z + mz));
          controls.target.x += mx;
          controls.target.z += mz;
        }
      }
      var forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
      forward.normalize();
      var right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      var move = new THREE.Vector3();
      if (keys.w) move.add(forward);
      if (keys.s) move.sub(forward);
      if (keys.d) move.add(right);
      if (keys.a) move.sub(right);
      if (Math.hypot(stick.x, stick.y) > 0.18) {
        move.add(right.clone().multiplyScalar(stick.x));
        move.add(forward.clone().multiplyScalar(-stick.y));
      }
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(3.4 * dt);
        var next = camera.position.clone().add(move);
        next.x = Math.max(-6.3, Math.min(6.3, next.x));
        next.z = Math.max(-6.3, Math.min(6.3, next.z));
        next.y = Math.max(1.3, Math.min(4.4, next.y));
        var delta = next.clone().sub(camera.position);
        camera.position.copy(next);
        controls.target.add(delta);
      }
      var t = clock.elapsedTime;
      scene.traverse(function (obj) {
        if (obj.userData && typeof obj.userData.baseY === 'number') {
          obj.position.y = obj.userData.baseY + Math.sin(t * 2 + obj.userData.phase) * 0.12;
          if (obj.userData.hintRing && obj.userData.itemId && !found[obj.userData.itemId]) {
            var pulse = 1 + Math.sin(t * 4 + obj.userData.phase) * 0.08;
            obj.userData.hintRing.scale.set(pulse, pulse, pulse);
          }
        }
      });
      controls.update();
      renderer.render(scene, camera);
    }
    resize();
    window.addEventListener('resize', resize);
    huntTimer = ctx.arm(params.seconds, function () { finish(); });
    frame();

    return function () {
      alive = false;
      if (huntTimer) huntTimer.stop();
      cancelAnimationFrame(raf);
      pending.forEach(clearTimeout);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      if (controls.dispose) controls.dispose();
      scene.traverse(function (obj) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(function (m) {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }

  Tudi.games.register({
    id: 'chiller-hunt',
    listed: false,
    title: 'Chiller Plant Scavenger Hunt',
    tag: 'action',
    description: 'Walk the plant and tap the hidden parts.',
    icon: '❄️',
    accent: '#1F9D7A',
    start: function (container, ctx) {
      var dead = false;
      var cleanup = function () { dead = true; };
      container.innerHTML = '';
      container.appendChild(Tudi.ui.el('p', { class: 'fine', text: 'Loading the plant…' }));
      loadThree().then(function (THREE) {
        if (dead) return;
        container.innerHTML = '';
        cleanup = mount(THREE, container, ctx) || function () {};
      }).catch(function () {
        if (dead) return;
        container.innerHTML = '';
        container.appendChild(Tudi.ui.el('p', {
          class: 'feedback',
          text: 'Could not load the 3D library. Check the connection and try again.'
        }));
      });
      return function () {
        dead = true;
        cleanup();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
