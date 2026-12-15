(function (Tudi) {
  'use strict';

  var games = [];

  function register(game) {
    if (!game || !game.id || typeof game.start !== 'function') {
      throw new Error('A game needs an id and a start function.');
    }
    games.push(game);
  }

  Tudi.games = {
    register: register,
    all: function () { return games.slice(); },
    get: function (id) {
      for (var i = 0; i < games.length; i++) {
        if (games[i].id === id) return games[i];
      }
      return null;
    }
  };
})(window.Tudi = window.Tudi || {});
