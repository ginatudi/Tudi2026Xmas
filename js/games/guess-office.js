(function (Tudi) {
  'use strict';

  /**
   * Office photos. The picture that zooms out is whichever entry has a src.
   * TODO: add the Pittsburgh office photo and it joins the rotation:
   *   {
   *     id: 'pittsburgh',
   *     name: 'Pittsburgh office',
   *     address: '343 Munson Ave, McKees Rocks, PA 15136',
   *     src: 'assets/offices/office-pittsburgh.jpg',
   *     originX: 50,
   *     originY: 40
   *   }
   * originX / originY are the zoom focal point, in percent.
   */
  var OFFICES = [
    {
      id: 'tampa',
      name: 'Tampa office',
      address: '5615 E Adamo Dr, Tampa, FL 33619',
      src: 'assets/offices/office-tampa.jpg',
      originX: 74,
      originY: 40
    }
  ];

  // Names used when a photo is not in the round, so the player still has choices.
  // Real branches are listed first. placeholder: true marks stand-in names.
  var DECOYS = [
    {
      id: 'pittsburgh',
      name: 'Pittsburgh office',
      address: '343 Munson Ave, McKees Rocks, PA 15136'
    },
    { id: 'lakeside', name: 'Lakeside shop', placeholder: true },
    { id: 'training', name: 'Training center', placeholder: true },
    { id: 'airport', name: 'Airport depot', placeholder: true },
    { id: 'mill', name: 'Old mill', placeholder: true }
  ];

  // Set OFFICE_VISIBLE to true to put this game back on the home list and in Play.
  var OFFICE_VISIBLE = false;

  Tudi.games.register({
    id: 'guess-office',
    title: 'Pin the Office',
    tag: 'brain',
    listed: OFFICE_VISIBLE,
    description: 'A photo starts zoomed in, then opens up. Name the office.',
    icon: '🏢',
    accent: '#E09F3E',
    start: function (container, ctx) {
      var photos = OFFICES.filter(function (office) { return office.src; });
      var office = photos[Math.floor(Math.random() * photos.length)];
      var pool = DECOYS.filter(function (item) { return item.id !== office.id; });
      pool.sort(function (a, b) { return (a.placeholder === b.placeholder) ? 0 : (a.placeholder ? 1 : -1); });
      var choices = [office];
      while (choices.length < ctx.difficulty.choiceCount && pool.length) choices.push(pool.shift());
      choices = Tudi.ui.shuffle(choices);

      var started = Date.now();
      var duration = 11000 * ctx.difficulty.timeScale;
      var picked = null;
      var done = false;
      var timer = null;
      var pending = [];

      var img = Tudi.ui.el('img', {
        class: 'zoom-photo',
        src: office.src,
        alt: 'Zoomed-in view of a building exterior'
      });
      img.style.setProperty('--ox', office.originX + '%');
      img.style.setProperty('--oy', office.originY + '%');
      img.style.setProperty('--zoom-ms', duration + 'ms');

      var fill = Tudi.ui.el('div', { class: 'timer-fill' });
      var list = Tudi.ui.el('div', { class: 'choice-list' });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var lock = Tudi.ui.el('button', {
        type: 'button',
        class: 'btn btn-primary',
        text: 'Lock in this office',
        disabled: true
      });

      choices.forEach(function (choice) {
        var button = Tudi.ui.el('button', { type: 'button', class: 'choice' });
        button.appendChild(Tudi.ui.el('span', { class: 'choice-name', text: choice.name }));
        if (choice.address) button.appendChild(Tudi.ui.el('span', { class: 'fine', text: choice.address }));
        button.addEventListener('click', function () {
          if (done) return;
          picked = choice;
          var all = list.querySelectorAll('.choice');
          for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-selected', all[i] === button);
          lock.disabled = false;
          Tudi.audio.play('tap');
        });
        list.appendChild(button);
      });

      lock.addEventListener('click', function () {
        if (done || !picked) return;
        done = true;
        if (timer) timer.stop();
        var correct = picked.id === office.id;
        var buttons = list.querySelectorAll('.choice');
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].disabled = true;
          var name = buttons[i].querySelector('.choice-name').textContent;
          if (name === office.name) buttons[i].classList.add('is-correct');
          else if (picked && name === picked.name) buttons[i].classList.add('is-wrong');
        }
        var left = timer ? timer.fractionLeft() : Math.max(0, 1 - (Tudi.clock.now() - started) / duration);
        var pack = correct ? Tudi.score.pack(700, 300 * left) : Tudi.score.pack(0, 0);
        feedback.textContent = correct
          ? 'Yes — ' + office.name + '.'
          : 'It’s the ' + office.name + '. ' + office.address;
        Tudi.audio.play(correct ? 'ok' : 'bad');
        lock.disabled = true;
        pending.push(setTimeout(function () { ctx.onFinish(pack); }, 700));
      });

      var hint = null;
      if (ctx.difficulty.hints) {
        hint = Tudi.ui.el('p', {
          class: 'hint',
          text: 'Hint: watch for a low gray warehouse and a grassy lot.'
        });
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [
        Tudi.ui.el('p', { class: 'prompt', text: 'Which office is this?' }),
        hint,
        Tudi.ui.el('div', { class: 'timer', 'aria-hidden': 'true' }, [fill]),
        Tudi.ui.el('div', { class: 'zoom-frame' }, [img]),
        list,
        feedback,
        lock
      ]));

      timer = Tudi.ui.startTimer(fill, duration, function () {});
      return function () {
        if (timer) timer.stop();
        pending.forEach(clearTimeout);
      };
    }
  });
})(window.Tudi = window.Tudi || {});
