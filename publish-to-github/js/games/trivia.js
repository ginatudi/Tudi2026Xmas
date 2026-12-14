(function (Tudi) {
  'use strict';

  Tudi.games.register({
    id: 'trivia',
    title: 'Tudi Trivia',
    tag: 'brain',
    description: 'Quick questions. Pictures for young players.',
    icon: '❓',
    accent: '#6fd4ff',
    start: function (container, ctx) {
      var params = ctx.params || { count: 4, bank: 'kids', seconds: 12, labels: true };
      var pictorial = params.bank === 'pictures' || params.support === 'only' || params.support === 'words';
      var showWords = params.labels !== false && params.support !== 'only';
      var bank;
      if (pictorial) bank = (Tudi.triviaBanks.pictures || []).slice();
      else if (params.bank === 'adults') bank = Tudi.triviaBanks.adults.slice();
      else if (params.bank === 'mixed') bank = (Tudi.triviaBanks.grade || Tudi.triviaBanks.kids).concat(Tudi.triviaBanks.adults);
      else if (params.bank === 'grade') bank = Tudi.triviaBanks.grade.slice();
      else bank = Tudi.triviaBanks.kids.slice();
      var howMany = Math.min(params.count, bank.length);
      var round = Tudi.ui.shuffle(bank).slice(0, howMany).map(function (item) {
        // Shuffle the choices so the right answer is not always first.
        var order = Tudi.ui.shuffle(item.choices.map(function (c, n) { return n; }));
        return {
          q: item.q,
          choices: order.map(function (n) { return item.choices[n]; }),
          answer: order.indexOf(item.answer)
        };
      });
      var index = 0;
      var accuracy = 0;
      var speed = 0;
      var done = false;
      var askedAt = Tudi.clock.now();

      var prompt = Tudi.ui.el('p', { class: 'prompt' });
      var meta = Tudi.ui.el('p', { class: 'fine' });
      var choices = Tudi.ui.el('div', { class: pictorial ? 'choice-list choice-pics' : 'choice-list' });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });

      function ask() {
        if (index >= round.length) {
          done = true;
          var pack = Tudi.score.pack(accuracy / round.length, speed / round.length);
          setTimeout(function () { ctx.onFinish(pack); }, 500);
          return;
        }
        var item = round[index];
        askedAt = Tudi.clock.now();
        prompt.textContent = item.q;
        meta.textContent = (index + 1) + ' / ' + round.length;
        feedback.textContent = '';
        choices.innerHTML = '';
        item.choices.forEach(function (choice, choiceIndex) {
          var pictorial = choice && typeof choice === 'object';
          var button = Tudi.ui.el('button', {
            type: 'button',
            class: pictorial ? 'choice choice-pic' : 'choice',
            'aria-label': pictorial ? choice.label : choice
          });
          if (pictorial) button.innerHTML = choice.svg + (showWords ? '<span>' + choice.label + '</span>' : '');
          else button.textContent = choice;
          button.addEventListener('click', function () {
            if (done) return;
            var buttons = choices.querySelectorAll('button');
            for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
            var right = choiceIndex === item.answer;
            button.classList.add(right ? 'is-correct' : 'is-wrong');
            if (!right && buttons[item.answer]) buttons[item.answer].classList.add('is-correct');
            if (right) {
              var left = Math.max(0, 1 - (Tudi.clock.now() - askedAt) / (params.seconds * 1000));
              accuracy += 700;
              speed += 300 * left;
              Tudi.audio.play('ok');
              feedback.textContent = 'Yes.';
            } else {
              Tudi.audio.play('bad');
              var answer = pictorial ? item.choices[item.answer].label : item.choices[item.answer];
              feedback.textContent = answer;
            }
            index += 1;
            setTimeout(ask, 650);
          });
          choices.appendChild(button);
        });
      }

      container.appendChild(Tudi.ui.el('div', { class: 'stack' }, [meta, prompt, choices, feedback]));
      ask();
      return function () { done = true; };
    }
  });
})(window.Tudi = window.Tudi || {});
