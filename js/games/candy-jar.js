(function (Tudi) {
  'use strict';

  function jarSvg() {
    return '<svg class="jar-svg" viewBox="0 0 200 240" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f7fdff"/><stop offset="1" stop-color="#b9e4f7"/></linearGradient>' +
      '<linearGradient id="jarRibbon" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ff5a5e"/><stop offset="1" stop-color="#a41018"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="100" cy="214" rx="58" ry="9" fill="#000" opacity="0.14"/>' +
      '<path d="M62 78 h76 l10 14 v92 q0 26 -48 26 q-48 0 -48 -26 V92 z" fill="url(#jarGlass)" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M78 96 q8 70 4 108" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.55"/>' +
      '<rect x="74" y="52" width="52" height="28" rx="6" fill="url(#jarRibbon)" stroke="#3a2a22" stroke-width="3"/>' +
      '<rect x="88" y="36" width="24" height="20" rx="4" fill="#F5C518" stroke="#3a2a22" stroke-width="3"/>' +
      '<path d="M74 66 h52" stroke="#fff" stroke-width="3" opacity="0.45"/>' +
      '<rect x="48" y="118" width="104" height="46" rx="8" fill="#fffaf2" stroke="#3a2a22" stroke-width="3"/>' +
      '<text x="100" y="137" text-anchor="middle" fill="#3a2a22" font-size="11" font-family="Segoe UI, sans-serif">How many in</text>' +
      '<text x="100" y="153" text-anchor="middle" fill="#3a2a22" font-size="11" font-family="Segoe UI, sans-serif">the real jar?</text>' +
      '</svg>';
  }

  Tudi.games.register({
    id: 'candy-jar',
    title: 'Candy Jar Guess',
    tag: 'event',
    description: 'One guess for the jar on the table. The host reveals later.',
    icon: '🍬',
    accent: '#E82429',
    start: function (container, ctx) {
      var candy = Tudi.storage.candy.get();
      var mine = null;
      candy.guesses.forEach(function (guess) {
        if (guess.playerId === ctx.player.id) mine = guess;
      });
      var stage = Tudi.ui.el('div', { class: 'jar-wrap' });
      stage.innerHTML = jarSvg();
      var note = Tudi.ui.el('p', { class: 'prompt', text: 'The real jar is on the table!' });
      var feedback = Tudi.ui.el('p', { class: 'feedback', 'aria-live': 'polite' });
      var saved = Tudi.ui.el('p', { class: 'jar-saved', hidden: true });
      var form = Tudi.ui.el('form', { class: 'stack' });
      var input = Tudi.ui.el('input', {
        class: 'text-input',
        type: 'number',
        min: '0',
        max: '9999',
        step: '1',
        inputmode: 'numeric',
        'aria-label': 'How many candies'
      });
      var button = Tudi.ui.el('button', { type: 'submit', class: 'btn btn-primary btn-xl', text: 'Lock in my guess' });
      form.appendChild(input);
      form.appendChild(button);

      function showGuess(value, canEdit) {
        saved.hidden = false;
        saved.textContent = '✓ Guess: ' + value;
        if (canEdit) {
          feedback.textContent = 'Saved on this device. You can update it before the reveal.';
          input.value = String(value);
          button.textContent = 'Update my guess';
          form.hidden = false;
        } else {
          form.hidden = true;
        }
      }

      if (candy.revealed) {
        var score = Tudi.storage.candyPoints(mine ? mine.value : NaN, candy.actual);
        feedback.textContent = mine
          ? 'Your guess: ' + mine.value + '. The jar had ' + candy.actual + '. Score ' + score + '.'
          : 'The jar had ' + candy.actual + '.';
        if (mine) showGuess(mine.value, false);
        else form.hidden = true;
      } else if (mine) {
        showGuess(mine.value, true);
      }

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var result = Tudi.storage.candy.submit(ctx.player, input.value === '' ? NaN : Number(input.value));
        if (result.error) {
          feedback.textContent = result.error;
          return;
        }
        Tudi.audio.play('ok');
        if (ctx.player) ctx.player.candyGuess = result.value;
        showGuess(result.value, true);
      });

      container.appendChild(Tudi.ui.el('div', { class: 'stack jar-game' }, [
        note,
        stage,
        saved,
        Tudi.ui.el('p', { class: 'fine', text: 'One whole number for the jar on the table.' }),
        feedback,
        form
      ]));
      return function () {};
    }
  });
})(window.Tudi = window.Tudi || {});
