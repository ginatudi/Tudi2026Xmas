(function (Tudi) {
  'use strict';

  // Difficulty is derived from the player's age group and passed into every game.
  // santaCount 0 means "use every Santa photo that loaded".
  // santaSeconds is the exact countdown for Guess the Santa (not scaled).
  var GROUPS = {
    under8: {
      id: 'under8',
      label: 'Ages 3–6',
      short: '3–6',
      mode: 'Helper',
      blurb: 'Fewer choices, hints, extra time.',
      level: 1,
      choiceCount: 2,
      timeScale: 1.75,
      hints: true,
      pinCount: 2,
      pinFull: 150,
      pinZero: 750,
      pinHint: 0.22,
      itemCount: 3,
      santaCount: 4,
      santaSeconds: 30,
      colorSpread: 46
    },
    '8-12': {
      id: '8-12',
      label: 'Ages 7–12',
      short: '7–12',
      mode: 'Explorer',
      blurb: 'A little help, a few more choices.',
      level: 2,
      choiceCount: 3,
      timeScale: 1.35,
      hints: true,
      pinCount: 3,
      pinFull: 80,
      pinZero: 480,
      pinHint: 0.13,
      itemCount: 4,
      santaCount: 6,
      santaSeconds: 25,
      colorSpread: 24
    },
    teen: {
      id: 'teen',
      label: 'Teen',
      short: 'Teen',
      mode: 'Standard',
      blurb: 'Regular rules. No hints.',
      level: 3,
      choiceCount: 4,
      timeScale: 1.05,
      hints: false,
      pinCount: 4,
      pinFull: 45,
      pinZero: 280,
      pinHint: 0,
      itemCount: 5,
      santaCount: 0,
      santaSeconds: 15,
      colorSpread: 12
    },
    adult: {
      id: 'adult',
      label: 'Adult',
      short: 'Adult',
      mode: 'Challenge',
      blurb: 'More choices and a tighter clock.',
      level: 4,
      choiceCount: 6,
      timeScale: 0.9,
      hints: false,
      pinCount: 8,
      pinFull: 25,
      pinZero: 160,
      pinHint: 0,
      itemCount: 5,
      santaCount: 0,
      santaSeconds: 10,
      colorSpread: 6
    }
  };

  var ORDER = ['under8', '8-12', 'teen', 'adult'];

  function copy(src) {
    var out = {};
    Object.keys(src).forEach(function (key) { out[key] = src[key]; });
    return out;
  }

  Tudi.difficulty = {
    groups: function () {
      return ORDER.map(function (id) { return copy(GROUPS[id]); });
    },
    isAge: function (id) { return !!GROUPS[id]; },
    forAge: function (id) {
      if (GROUPS[id]) return copy(GROUPS[id]);
      if (Tudi.ages && Tudi.ages.bandById(id)) {
        var band = Tudi.ages.bandById(id);
        var base = copy(band.start <= 2 ? GROUPS.under8 : band.start <= 4 ? GROUPS['8-12'] : band.start <= 6 ? GROUPS.teen : GROUPS.adult);
        base.id = band.id;
        base.label = band.label;
        base.short = band.short;
        base.level = band.start;
        return base;
      }
      return copy(GROUPS.teen);
    }
  };
})(window.Tudi = window.Tudi || {});
