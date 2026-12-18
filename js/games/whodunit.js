(function (Tudi) {
  'use strict';

  function who(id, name, emoji, tag) {
    return { id: id, name: name, emoji: emoji, tag: tag || '' };
  }

  var CASES_ALL = [
    {
      min: 1, max: 2,
      question: 'Who ate Santa\'s cookies?',
      guilty: 'ellie',
      mark: 'ellie',
      punch: 'Ellie tried to wipe the frosting off. She made a bigger spot.',
      suspects: [who('ellie', 'Ellie', '🧝'), who('rudy', 'Rudy', '🦌'), who('sam', 'Sam', '⛄')],
      clues: [
        { icon: '👃', title: 'Nose', text: 'The cookie thief has white frosting on their nose.' },
        { icon: '🍪', title: 'The tin', text: 'One frosted cookie is gone. The rest are still neat.' }
      ]
    },
    {
      min: 1, max: 2,
      question: 'Who cranked the thermostat to 90°?',
      guilty: 'cosy',
      punch: 'Cosy wanted a nap on the vent. Everyone else wanted a window.',
      suspects: [who('pete', 'Pete', '🐧', '🥵'), who('cosy', 'Cosy', '🐈', '🐾'), who('gus', 'Gus', '🍪', '🥛')],
      clues: [
        { icon: '🌡️', title: 'The dial', text: 'Tiny paw prints circle the dial.' },
        { icon: '🥵', title: 'Too hot', text: 'Pete is sweating. He wanted it colder, not hotter.' }
      ]
    },
    {
      min: 2, max: 2,
      question: 'Who wrapped the cat?',
      guilty: 'kai',
      punch: 'Kai says the cat looked cold. The cat disagrees.',
      suspects: [who('kai', 'Kai', '🧒', '⭐'), who('ugo', 'Ugo', '🎅', '🎀'), who('dot', 'Dot', '🐕', '🦴')],
      clues: [
        { icon: '⭐', title: 'The bow', text: 'The bow is covered in star stickers.' },
        { icon: '🧃', title: 'The straw', text: 'A juice-box straw is stuck in the ribbon. Dot cannot work a straw.' }
      ]
    },
    {
      min: 3, max: 5,
      question: 'Who parked the reindeer in the loading dock?',
      guilty: 'ivy',
      punch: 'Ivy followed the reindeer. The reindeer followed a donut.',
      suspects: [who('casey', 'Casey', '🚚', '🗺️'), who('ivy', 'Ivy', '🧒', '🪪'), who('frank', 'Frank', '👷', '☕'), who('ren', 'Ren', '🧰', '🧤')],
      clues: [
        { icon: '👢', title: 'Boots', text: 'Straw is stuck in small boots. Frank\'s boots are huge and clean.' },
        { icon: '🪪', title: 'Permit', text: 'A learner permit is on the clipboard. Casey\'s license is for the big truck.' },
        { icon: '☕', title: 'Mug', text: 'Frank\'s cocoa is still full in the break room, across the building.' }
      ]
    },
    {
      min: 3, max: 5,
      question: 'Who put googly eyes on the chiller?',
      guilty: 'mo',
      punch: 'The chiller looks friendlier. It does not cool any better.',
      suspects: [who('mo', 'Mo', '🧑‍🔧', '👓'), who('bea', 'Bea', '🐧', '❄️'), who('luz', 'Luz', '🧝', '✨'), who('ned', 'Ned', '🦌', '🥕')],
      clues: [
        { icon: '🧴', title: 'Glue', text: 'The glue stick is in Mo\'s pouch, and the cap is off.' },
        { icon: '❄️', title: 'Freezer', text: 'Bea counted frozen peas the whole time and never left the freezer.' },
        { icon: '✨', title: 'Roof', text: 'Luz was on the roof with the lights. Ned was outside with the carrots.' }
      ]
    },
    {
      min: 4, max: 5,
      question: 'Who switched the cocoa for gravy?',
      guilty: 'sal',
      punch: 'Sal calls it savory cocoa. Nobody asked for seconds.',
      suspects: [who('sal', 'Sal', '🧑‍🍳', '🥣'), who('nia', 'Nia', '🧝', '🍪'), who('bo', 'Bo', '🦌', '🌟'), who('tess', 'Tess', '👷', '📋')],
      clues: [
        { icon: '🥣', title: 'Ladle', text: 'The cocoa urn has a gravy ladle. Sal is the only one who uses a ladle.' },
        { icon: '🌟', title: 'Glitter', text: 'Bo is covered in glitter from the wreath table, which is upstairs.' },
        { icon: '📋', title: 'Desk', text: 'Tess\'s clipboard says she greeted visitors at the front desk.' }
      ]
    },
    {
      min: 6, max: 8,
      question: 'Who hid the office keys in the wreath?',
      guilty: 'jun',
      punch: 'Jun wanted a festive hiding place. Everyone heard it jingle.',
      suspects: [who('jun', 'Jun', '🧝', '🔔'), who('cal', 'Cal', '🎅', '🧦'), who('ora', 'Ora', '🐧', '🧊'), who('wes', 'Wes', '🧰', '🔧'), who('pam', 'Pam', '🧒', '🖍️')],
      clues: [
        { icon: '🔔', title: 'Bell', text: 'A jingle bell is tied to the key ring. Jun is the only one who wears bells.' },
        { icon: '🧦', title: 'Camera', text: 'Cal stuffed stockings in the lobby, on camera, the whole hour.' },
        { icon: '🧊', title: 'Ice', text: 'Ora refilled the ice bin. The wreath is dry, not drippy.' },
        { icon: '🖍️', title: 'Pipe cleaner', text: 'The hiding spot used a green pipe cleaner. Pam\'s crayon box is still sealed.' }
      ]
    },
    {
      min: 6, max: 8,
      question: 'Who filled the ducts with tinsel?',
      guilty: 'cam',
      punch: 'The airflow is fabulous and extremely sparkly.',
      suspects: [who('cam', 'Cam', '🎅', '☕'), who('ash', 'Ash', '👷', '🪜'), who('ren', 'Ren', '🧰', '🧤'), who('dee', 'Dee', '🐧', '❄️'), who('bo', 'Bo', '🦌', '🌟')],
      clues: [
        { icon: '🪜', title: 'Stool', text: 'Tinsel went in from a short step stool. Ash\'s tall ladder is still on the truck.' },
        { icon: '🧤', title: 'Gloves', text: 'The screws were turned by bare hands. Ren\'s gloves stayed on during a video call.' },
        { icon: '☕', title: 'Cocoa ring', text: 'The duct door has a warm cocoa ring. Dee was in the freezer with ice water.' },
        { icon: '🌟', title: 'Room', text: 'The tinsel pack was opened in the mechanical room, next to Cam\'s cocoa mug.' }
      ]
    },
    {
      min: 6, max: 9,
      question: 'Who set the alarm for 3 a.m. carols?',
      guilty: 'vee',
      punch: 'Vee called it a sunrise surprise. It was not sunrise.',
      suspects: [who('vee', 'Vee', '🧝', '🎵'), who('hod', 'Hod', '🦌', '🌙'), who('gil', 'Gil', '🧰', '⏰'), who('sue', 'Sue', '🐧', '😴'), who('kit', 'Kit', '🧒', '🥛')],
      clues: [
        { icon: '🎵', title: 'Ringtone', text: 'The alarm plays Jingle Bells in an elf-high key. That is Vee\'s ringtone.' },
        { icon: '🌙', title: 'Sleigh', text: 'Hod was asleep in the sleigh by 8. The alarm was set at 9.' },
        { icon: '⏰', title: 'Watch', text: 'Gil\'s watch has been stuck on 12:00 all week.' },
        { icon: '😴', title: 'Shelf', text: 'Sue wears earmuffs and never sets alarms. Kit cannot reach the high shelf.' }
      ]
    },
    {
      min: 7, max: 10,
      question: 'Who ate the snowman\'s carrot nose?',
      guilty: 'kit',
      punch: 'Kit left a cookie on the face. It slid off. The carrot did not come back.',
      suspects: [who('pip', 'Pip', '🦌', '🥕'), who('kit', 'Kit', '🧒', '🍪'), who('sue', 'Sue', '🐧', '🐟'), who('gil', 'Gil', '🧰', '🔧'), who('vee', 'Vee', '🧝', '🔔'), who('nan', 'Nan', '⛄', '🧣')],
      clues: [
        { icon: '🥕', title: 'The bite', text: 'The bite is tiny. Pip would have taken the whole carrot.' },
        { icon: '🐟', title: 'Pool', text: 'Sue was at the penguin pool. Fish crumbs are Sue\'s, and there are none here.' },
        { icon: '⛄', title: 'Nan', text: 'Nan is the snowman. A snowman cannot eat his own nose.' },
        { icon: '🍪', title: 'Mitten', text: 'Orange smudge on a cookie mitten. Kit\'s mitten. Vee wears bells. Gil\'s hands are black with grease.' }
      ]
    },
    {
      min: 8, max: 10,
      question: 'Who replaced the fire extinguisher with eggnog?',
      guilty: 'sal',
      punch: 'Sal says eggnog puts out gingerbread fires. Please do not test this.',
      suspects: [who('sal', 'Sal', '🧑‍🍳', '🥣'), who('frank', 'Frank', '👷', '🚒'), who('ivy', 'Ivy', '🧒', '🪪'), who('cam', 'Cam', '🎅', '☕'), who('dee', 'Dee', '🐧', '❄️'), who('jun', 'Jun', '🧝', '🔔')],
      clues: [
        { icon: '🥣', title: 'Label', text: 'The canister is labeled in sauce-pen. Sal labels every pot that way.' },
        { icon: '🚒', title: 'Tag', text: 'Frank signed the extinguisher tag yesterday. Today\'s tag was never opened by him.' },
        { icon: '🪪', title: 'Elsewhere', text: 'Ivy\'s permit was at the dock. Cam was on the roof. Dee was in the freezer.' },
        { icon: '🔔', title: 'Lobby', text: 'Jun jingled in the lobby all afternoon. The visitor log shows it.' }
      ]
    },
    {
      min: 8, max: 10,
      question: 'Who let the snowman inside?',
      guilty: 'wes',
      punch: 'Wes felt bad for the snowman. The lobby is now a puddle.',
      suspects: [who('wes', 'Wes', '🧰', '🚪'), who('ora', 'Ora', '🐧', '🧊'), who('pam', 'Pam', '🧒', '🖍️'), who('tess', 'Tess', '👷', '📋'), who('cal', 'Cal', '🎅', '🧦'), who('luz', 'Luz', '🧝', '✨')],
      clues: [
        { icon: '🔧', title: 'The prop', text: 'The door was propped with an engraved wrench. Only Wes carries that wrench.' },
        { icon: '🧊', title: 'Ice log', text: 'Ora was already inside filling ice before the snowman moved, and never went out.' },
        { icon: '🖍️', title: 'Tables', text: 'Pam drew at the kids\' table. Tess never left the front desk. Cal was on a video call.' },
        { icon: '✨', title: 'Roof', text: 'Luz was on the roof. The roof hatch was locked from the inside.' }
      ]
    },
    {
      min: 9, max: 10,
      question: 'Who hid the boss\'s hard hat?',
      guilty: 'mo',
      punch: 'Mo said the boss looks taller without it. The boss did not agree.',
      suspects: [who('mo', 'Mo', '🧑‍🔧', '🎩'), who('nia', 'Nia', '🧝', '🎀'), who('hod', 'Hod', '🦌', '🌙'), who('pam', 'Pam', '🧒', '🖍️'), who('ash', 'Ash', '👷', '🪜'), who('ren', 'Ren', '🧰', '🧤')],
      clues: [
        { icon: '🎀', title: 'The bow', text: 'The hat has a fresh bell-ribbon bow, not a star sticker. Pam only has star stickers.' },
        { icon: '🪜', title: 'The shelf', text: 'The shelf is high. Nia is too short. Ash\'s ladder is still strapped to the truck.' },
        { icon: '🌙', title: 'Sleigh nap', text: 'Hod was asleep in the sleigh and cannot reach the shelf anyway.' },
        { icon: '🎩', title: 'Grease', text: 'The stool has black grease. Ren\'s gloves are clean. Mo\'s pouch has that grease, and Mo was last in the tool cage.' }
      ]
    }
  ];
  var CASES_EASY = CASES_ALL.filter(function (c) { return c.max <= 2; });
  // Harder cases (levels 3-10). No single clue names the culprit: you clear people with the
  // evidence and the last one standing did it. One clue in each case is a red herring.
  var HARD = [
    { min: 3, max: 6, question: 'Who unplugged the Christmas tree lights?', guilty: 'mia', punch: 'Mia wanted to see if the tree would still glow. It did not.',
      suspects: [who('mia', 'Mia', '🧒', '🧦'), who('joe', 'Joe', '👷', '🚚'), who('pip', 'Pip', '🐧', '🐟'), who('ana', 'Ana', '🧝', '🧶')],
      clues: [
        { icon: '🔑', title: 'Badge door', text: 'The tree room opens only with a badge. Pip is a penguin and has no badge.' },
        { icon: '🚚', title: 'Dispatch log', text: 'The dispatch log has Joe in his truck from 8 until noon.' },
        { icon: '👢', title: 'Footprints', text: 'Small boot prints by the plug, about a kid size 5. Ana wears an adult size 9.' },
        { icon: '🍬', title: 'Smell', text: 'The room smells like peppermint. Everybody has been eating candy canes today.' },
        { icon: '🧦', title: 'Sock', text: 'One striped sock is by the outlet.' }] },
    { min: 3, max: 6, question: 'Who ate the last gingerbread man?', guilty: 'bo', punch: 'Bo said it jumped into his mouth. Nobody believed him.',
      suspects: [who('bo', 'Bo', '🦌', '🥛'), who('lee', 'Lee', '🧑‍🍳', '🍰'), who('uma', 'Uma', '🧝', '🎵'), who('zed', 'Zed', '⛄', '🧣')],
      clues: [
        { icon: '⛄', title: 'Zed', text: 'Zed is a snowman. He stayed outside because he melts indoors.' },
        { icon: '🍰', title: 'Lee', text: 'Lee was frosting a cake in front of 12 people the whole time.' },
        { icon: '🎵', title: 'Singers', text: 'Uma led the carols at the other end of the building.' },
        { icon: '🍪', title: 'Crumbs', text: 'Cookie crumbs lead from the tray to the reindeer stable.' },
        { icon: '📸', title: 'Photo', text: 'A blurry photo shows a shadow with antlers near the tray.' }] },
    { min: 5, max: 8, question: 'Who set the office thermostat to 55°?', guilty: 'rex', punch: 'Rex said penguins work best when it is frosty.',
      suspects: [who('rex', 'Rex', '🧑‍🔧', '🧊'), who('flo', 'Flo', '🧝', '🧤'), who('gus', 'Gus', '🎅', '🔥'), who('ivy', 'Ivy', '🧒', '🧣'), who('ned', 'Ned', '🦌', '🥕')],
      clues: [
        { icon: '🧤', title: 'Gloves', text: 'Whoever did it wore no gloves, because the dial shows a clean fingerprint. Flo always wears mittens.' },
        { icon: '🔥', title: 'Gus', text: 'Gus is wearing a heavy coat and a scarf, and he was trying to turn the heat UP.' },
        { icon: '🧣', title: 'Ivy', text: 'Ivy was on a video call in the break room with the camera on.' },
        { icon: '🥕', title: 'Ned', text: 'Ned has hooves and cannot press the tiny buttons.' },
        { icon: '🕑', title: 'Time', text: 'The change was made at 2 PM, right after lunch.' },
        { icon: '🥶', title: 'Rumor', text: 'Someone said the office felt freezing all day.' }] },
    { min: 5, max: 8, question: 'Who hid the tape dispenser?', guilty: 'kit', punch: 'Kit was saving it for the gift-wrapping contest.',
      suspects: [who('kit', 'Kit', '🧑‍🎄', '🎁'), who('dax', 'Dax', '👷', '🪜'), who('fay', 'Fay', '🧝', '✂️'), who('moe', 'Moe', '🐧', '🧊'), who('cy', 'Cy', '🎅', '📋')],
      clues: [
        { icon: '🪜', title: 'The shelf', text: 'It is on the top shelf. Dax was up there fixing a light and had both hands full.' },
        { icon: '✂️', title: 'Scissors', text: 'Fay was sitting at the front desk all morning with scissors, ribbon and no tape.' },
        { icon: '🧊', title: 'Cold room', text: 'Moe has been in the walk-in cooler for the last hour. The door sensor confirms it.' },
        { icon: '📋', title: 'Cy', text: 'Cy signed for a delivery at the dock at the same time.' },
        { icon: '🎁', title: 'Wrapping', text: 'Several presents in the back room were wrapped with brand-new tape.' },
        { icon: '🎶', title: 'Radio', text: 'The break room radio was playing carols very loud.' }] },
    { min: 7, max: 10, question: 'Who changed every filter to the wrong size?', guilty: 'ora', punch: 'Ora said they are all "close enough". They were not.',
      suspects: [who('ora', 'Ora', '🧑‍🔧', '📏'), who('tam', 'Tam', '🧝', '🔧'), who('lu', 'Lu', '🦌', '🥕'), who('hal', 'Hal', '👷', '🪜'), who('sky', 'Sky', '🐧', '❄️'), who('bix', 'Bix', '🎅', '🎁')],
      clues: [
        { icon: '📏', title: 'Tape', text: 'The tape measure is missing. Only technicians with a toolbelt carry one.' },
        { icon: '🥕', title: 'Lu', text: 'Lu cannot hold a tool. Reindeer have hooves.' },
        { icon: '🎁', title: 'Bix', text: 'Bix was Santa in the lobby photos from 9 to 11.' },
        { icon: '❄️', title: 'Sky', text: 'Sky is a penguin and was not in the building. The sign-in sheet is blank for Sky.' },
        { icon: '🔧', title: 'Tam', text: 'Tam was at the other branch training new hires. There is a video of it.' },
        { icon: '🪜', title: 'Hal', text: 'Hal was on a ladder at the south end, and a second person confirms it.' },
        { icon: '📦', title: 'Boxes', text: 'The filter boxes were opened with a box cutter.' }] },
    { min: 7, max: 10, question: 'Who left the roof hatch open in the snow?', guilty: 'wil', punch: 'Wil said he was giving the snow a tour.',
      suspects: [who('wil', 'Wil', '🧑‍🔧', '🔦'), who('pam', 'Pam', '🧒', '🖍️'), who('ray', 'Ray', '🎅', '🍪'), who('joy', 'Joy', '🧝', '🎶'), who('tig', 'Tig', '🐧', '🐟'), who('ash', 'Ash', '👷', '☕')],
      clues: [
        { icon: '🔦', title: 'Flashlight', text: 'A work flashlight with a name tag is next to the hatch. It says W, I and L.' },
        { icon: '🍪', title: 'Ray', text: 'Ray has been in the break room in front of the camera eating cookies.' },
        { icon: '🎶', title: 'Joy', text: 'Joy was caroling in the lobby and has 30 witnesses.' },
        { icon: '☕', title: 'Ash', text: 'Ash was on a call with the supervisor, and the call log shows it.' },
        { icon: '🖍️', title: 'Pam', text: 'Pam is 9 years old and cannot reach the roof ladder.' },
        { icon: '🐟', title: 'Tig', text: 'Tig is a penguin and refuses to go anywhere warm.' },
        { icon: '❄️', title: 'Weather', text: 'It started snowing around 3 PM.' }] },
    { min: 3, max: 10, question: 'Who swapped the sugar with salt in the cocoa?', guilty: 'sol', punch: 'Sol wanted to try salted cocoa. Nobody else did.',
      suspects: [who('sol', 'Sol', '🧑‍🍳', '🧂'), who('ben', 'Ben', '🦌', '🥕'), who('tia', 'Tia', '🧝', '☃️'), who('jax', 'Jax', '👷', '🧰'), who('eli', 'Eli', '🧒', '🎮')],
      clues: [
        { icon: '🥕', title: 'Ben', text: 'Ben only drinks water, so he never goes near the cocoa station.' },
        { icon: '☃️', title: 'Tia', text: 'Tia was building a snowman outside in a coat with no gloves.' },
        { icon: '🧰', title: 'Jax', text: 'Jax was on a service call at a customer site. The GPS shows it.' },
        { icon: '🎮', title: 'Eli', text: 'Eli was playing games on a tablet in the lobby and never left.' },
        { icon: '🧂', title: 'Salt', text: 'The salt shaker is back in the kitchen, empty.' }] }
  ];
  var CASES = CASES_EASY.concat(HARD);

  function pick(level) {
    var pool = CASES.filter(function (item) { return level >= item.min && level <= item.max; });
    if (!pool.length) pool = CASES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  var BACKS = ['#7fc4ff', '#ffb36b', '#9ef0b8', '#ffa8c8', '#d2b0ff', '#ffe27a'];

  Tudi.games.register({
    id: 'whodunit',
    title: 'Holiday Whodunit',
    tag: 'quick',
    description: 'Search the crime scene, find the evidence, and accuse the culprit.',
    icon: '🔍',
    accent: '#6d4ea8',
    start: function (container, ctx) {
      var level = ctx.level || 1;
      var params = ctx.params || {};
      var mystery = pick(level);
      var showMark = !!(mystery.mark && level <= 2);
      var dead = false;
      var picked = null;
      var cleared = {};
      var opened = 0;
      var maxOpen = level >= 3 ? Math.max(3, mystery.clues.length - 1) : mystery.clues.length;
      var timer = ctx.countUp ? ctx.countUp(params.seconds || 50) : null;
      var ui = Tudi.ui;
      var status = ui.el('p', { class: 'feedback wd-status', 'aria-live': 'polite', text: 'Search the room. Tap the glowing objects.' });
      var notebook = ui.el('div', { class: 'wd-notebook' }, [ui.el('p', { class: 'wd-note-empty', text: 'Tap an evidence tag to read it. Careful: you can only read some of them.' })]);
      var suspectRow = ui.el('div', { class: 'wd-suspects' });
            var actionRow = ui.el('div', { class: 'wd-actions' });
      var clearBtn = ui.el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Rule out', disabled: 'disabled' });
      var accuseBtn = ui.el('button', { type: 'button', class: 'btn btn-primary', text: 'Accuse!', disabled: 'disabled' });
      actionRow.appendChild(clearBtn);
      actionRow.appendChild(accuseBtn);
      var cards = {};

      function culprit() {
        for (var i = 0; i < mystery.suspects.length; i++) if (mystery.suspects[i].id === mystery.guilty) return mystery.suspects[i];
        return mystery.suspects[0];
      }
      function finish(correct) {
        if (dead) return;
        dead = true;
        if (timer) timer.stop();
        var pack = Tudi.score.pack(correct ? 700 : 0, correct && timer ? Math.round(300 * timer.fractionLeft()) : 0);
        if (correct && timer) pack.timeMs = timer.elapsed();
        Tudi.audio.play(correct ? 'ok' : 'bad');
        setTimeout(function () { if (ctx.onFinish) ctx.onFinish(pack); }, 1700);
      }
      function sync() {
        Object.keys(cards).forEach(function (id) {
          cards[id].classList.toggle('is-on', picked === id);
          cards[id].classList.toggle('is-cleared', !!cleared[id]);
        });
        var has = picked && !dead;
        accuseBtn.disabled = !has;
        clearBtn.disabled = !has;
        clearBtn.textContent = picked && cleared[picked] ? 'Un-rule out' : 'Rule out';
      }
      clearBtn.addEventListener('click', function () {
        if (!picked || dead) return;
        cleared[picked] = !cleared[picked];
        Tudi.audio.play('tap');
        picked = null;
        sync();
      });
      accuseBtn.addEventListener('click', function () {
        if (!picked || dead) return;
        if (!opened && !showMark) { status.textContent = 'Inspect at least one piece of evidence first.'; Tudi.audio.play('bad'); return; }
        var person = mystery.suspects.filter(function (x) { return x.id === picked; })[0];
        var correct = person.id === mystery.guilty;
        var name = culprit().name;
        status.textContent = correct ? 'CASE CLOSED. It was ' + name + '. ' + mystery.punch : 'Not ' + person.name + '. It was ' + name + '. ' + mystery.punch;
        cards[mystery.guilty].classList.add('is-guilty');
        if (!correct) cards[person.id].classList.add('is-wrong');
        accuseBtn.disabled = true; clearBtn.disabled = true;
        finish(correct);
      });

      mystery.suspects.forEach(function (person, i) {
        var face = ui.el('span', { class: 'wd-face', text: person.emoji });
        face.style.background = 'radial-gradient(circle at 30% 25%, #fff 0, ' + BACKS[i % BACKS.length] + ' 70%)';
        if (showMark && person.id === mystery.mark) face.appendChild(ui.el('i', { class: 'wd-frost', 'aria-hidden': 'true' }));
        var card = ui.el('button', { type: 'button', class: 'wd-suspect', 'aria-label': person.name }, [
          ui.el('span', { class: 'wd-pin', 'aria-hidden': 'true' }),
          face,
          ui.el('span', { class: 'wd-name', text: person.name }),
          person.tag ? ui.el('span', { class: 'wd-tag', text: 'Seen with ' + person.tag }) : null,
          ui.el('span', { class: 'wd-stamp', 'aria-hidden': 'true', text: 'CLEARED' })
        ]);
        card.style.setProperty('--tilt', ((i % 3) - 1) * 1.6 + 'deg');
        card.addEventListener('click', function () {
          if (dead) return;
          picked = picked === person.id ? null : person.id;
          Tudi.audio.play('tap');
          sync();
        });
        cards[person.id] = card;
        suspectRow.appendChild(card);
      });

      // Crime scene: tap the objects in the room to inspect them. Yellow numbered tents mark evidence.
      var scene = ui.el('div', { class: 'wd-scene' }, [
        ui.el('div', { class: 'wd-tape wd-tape-top', text: 'CRIME SCENE · DO NOT CROSS · CRIME SCENE · DO NOT CROSS' }),
        ui.el('div', { class: 'wd-floor' }),
        ui.el('div', { class: 'wd-tape wd-tape-bot', text: 'CRIME SCENE · DO NOT CROSS · CRIME SCENE · DO NOT CROSS' })
      ]);
      var readout = ui.el('div', { class: 'wd-readout' }, [
        ui.el('b', { class: 'wd-rtitle', text: '🔍 Tap the glowing things in the room' }),
        ui.el('span', { class: 'wd-rtext', text: 'Inspect the evidence, then decide who did it.' })
      ]);
      var slots = [];
      [22, 52, 80].forEach(function (y) { [13, 36, 60, 84].forEach(function (x) { slots.push([x + (Math.random() * 6 - 3), y + (Math.random() * 6 - 3)]); }); });
      slots = ui.shuffle(slots);
      var DECOYS = ['🪴', '🧸', '🎄', '📦', '🕯️', '🛋️', '🧦', '🎁'];
      var decoyPick = ui.shuffle(DECOYS).slice(0, Math.min(3, slots.length - mystery.clues.length));
      function place(node, slot) { node.style.left = slot[0] + '%'; node.style.top = slot[1] + '%'; }
      function show(title, text) {
        readout.querySelector('.wd-rtitle').textContent = title;
        readout.querySelector('.wd-rtext').textContent = text;
        readout.classList.remove('is-new'); void readout.offsetWidth; readout.classList.add('is-new');
      }
      mystery.clues.forEach(function (clue, index) {
        var spot = ui.el('button', { type: 'button', class: 'wd-spot is-clue', 'aria-label': 'Inspect ' + clue.title }, [
          ui.el('span', { class: 'wd-spot-pic', text: clue.icon })
        ]);
        place(spot, slots[index]);
        spot.addEventListener('click', function () {
          if (dead) return;
          if (spot.classList.contains('is-open')) { show('Evidence ' + spot.dataset.num + ' · ' + clue.title, clue.text); return; }
          if (opened >= maxOpen) { status.textContent = 'You can only inspect ' + maxOpen + ' pieces of evidence. Pick your suspect!'; Tudi.audio.play('bad'); return; }
          opened += 1;
          spot.dataset.num = String(opened);
          spot.classList.add('is-open');
          spot.appendChild(ui.el('i', { class: 'wd-num', text: String(opened) }));
          show('Evidence ' + opened + ' · ' + clue.title, clue.text);
          status.textContent = opened < maxOpen ? 'Evidence left to inspect: ' + (maxOpen - opened) + '. Or pick a suspect.' : 'No more evidence. Who did it?';
          Tudi.audio.play('tap');
        });
        scene.appendChild(spot);
      });
      decoyPick.forEach(function (emoji, i) {
        var d = ui.el('button', { type: 'button', class: 'wd-spot is-decoy', 'aria-label': 'Look at ' + emoji }, [ui.el('span', { class: 'wd-spot-pic', text: emoji })]);
        place(d, slots[mystery.clues.length + i]);
        d.addEventListener('click', function () {
          if (dead) return;
          d.classList.add('is-checked');
          show('Nothing here', 'Just a ' + emoji + '. Not a clue. Keep looking!');
          Tudi.audio.play('tap');
        });
        scene.appendChild(d);
      });

      container.appendChild(ui.el('div', { class: 'stack fit-game wd-game' }, [
        ui.el('div', { class: 'wd-head' }, [ui.el('span', { class: 'wd-file', text: 'CASE FILE' }), ui.el('h2', { class: 'wd-question', text: mystery.question })]),
        scene,
        readout,
        suspectRow,
        actionRow,
        status
      ]));
      sync();

      return function () {
        dead = true;
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
