(function (Tudi) {
  'use strict';

  function P(pts) {
    var d = 'M ' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) d += ' L ' + pts[i][0] + ' ' + pts[i][1];
    return d;
  }
  function O(cx, cy, rx, ry) {
    return 'M ' + (cx - rx) + ' ' + cy + ' A ' + rx + ' ' + ry + ' 0 1 1 ' + (cx + rx) + ' ' + cy +
      ' A ' + rx + ' ' + ry + ' 0 1 1 ' + (cx - rx) + ' ' + cy;
  }

  function item(id, name, emoji, group, tell, setup, decoys) {
    return {
      id: id,
      name: name,
      emoji: emoji,
      group: group,
      decoys: decoys,
      simple: { tell: tell, setup: setup },
      rich: { tell: tell, setup: setup }
    };
  }

  Tudi.sketches = [
    item('snowman', 'Snowman', '⛄', 'snow', [
      O(100, 58, 28, 26), O(100, 118, 40, 36),
      P([[88, 54], [96, 54]]), P([[108, 54], [116, 54]]),
      P([[92, 70], [100, 74], [108, 70]])
    ], [
      P([[78, 40], [100, 18], [122, 40]]),
      P([[60, 100], [28, 78]]), P([[140, 100], [172, 78]])
    ], ['Christmas tree', 'Candy cane', 'Wreath', 'Sleigh', 'Bell', 'Stocking']),
    item('tree', 'Christmas tree', '🎄', 'tree', [
      P([[100, 18], [150, 78], [50, 78]]),
      P([[100, 62], [162, 130], [38, 130]]),
      P([[88, 130], [88, 168], [112, 168], [112, 130]])
    ], [
      O(78, 90, 5, 5), O(120, 108, 5, 5), P([[100, 18], [100, 8]])
    ], ['Snowman', 'Candy cane', 'Present', 'Star', 'Mitten', 'Candle']),
    item('cane', 'Candy cane', '🍬', 'sweet', [
      'M 120 40 A 28 28 0 0 0 64 40 L 64 170',
      P([[78, 70], [92, 70]]), P([[70, 100], [86, 100]]), P([[64, 130], [80, 130]])
    ], [P([[64, 168], [64, 176]])], ['Gingerbread house', 'Ornament', 'Bell', 'Star', 'Snowflake', 'Wreath']),
    item('hat', 'Santa hat', '🎅', 'wear', [
      P([[40, 120], [160, 120], [118, 36], [70, 48]]),
      P([[36, 120], [164, 120], [164, 140], [36, 140]]),
      O(124, 32, 12, 12)
    ], [P([[70, 48], [118, 36]])], ['Stocking', 'Mitten', 'Wreath', 'Candy cane', 'Present', 'Candle']),
    item('house', 'Gingerbread house', '🏠', 'house', [
      P([[36, 110], [164, 110], [164, 176], [36, 176], [36, 110]]),
      P([[28, 110], [100, 40], [172, 110]]),
      P([[88, 128], [112, 128], [112, 176], [88, 176]])
    ], [O(64, 90, 8, 8), O(136, 90, 8, 8)], ['Sleigh', 'Igloo', 'Christmas tree', 'Snowman', 'Present', 'Fireplace']),
    item('stocking', 'Stocking', '🧦', 'wear', [
      P([[70, 28], [120, 28], [120, 120], [148, 150], [120, 168], [78, 140], [78, 28]]),
      P([[70, 28], [120, 28], [120, 52], [70, 52]])
    ], [P([[86, 70], [108, 70]])], ['Mitten', 'Santa hat', 'Candy cane', 'Bell', 'Ornament', 'Scarf']),
    item('wreath', 'Wreath', '🌿', 'round', [
      O(100, 100, 62, 62), O(100, 100, 36, 36),
      P([[100, 150], [88, 176], [112, 176]])
    ], [O(70, 70, 6, 6), O(130, 80, 6, 6)], ['Ornament', 'Snowflake', 'Bell', 'Star', 'Candle', 'Present']),
    item('sleigh', 'Sleigh', '🛷', 'ride', [
      P([[36, 110], [150, 110], [164, 78], [48, 78]]),
      P([[48, 78], [48, 50], [130, 50], [140, 78]]),
      P([[40, 124], [70, 150], [130, 150], [156, 124]])
    ], [O(78, 150, 10, 10), O(124, 150, 10, 10)], ['Reindeer', 'Christmas tree', 'Snowman', 'Present', 'Igloo', 'Stocking']),
    item('reindeer', 'Reindeer', '🦌', 'animal', [
      O(110, 90, 36, 28),
      P([[80, 70], [50, 28]]), P([[96, 60], [78, 22]]),
      P([[130, 60], [150, 20]]), P([[146, 72], [176, 36]]),
      O(124, 88, 4, 4), P([[146, 100], [168, 108]])
    ], [P([[90, 120], [80, 160]]), P([[120, 124], [128, 164]])], ['Penguin', 'Snowman', 'Sleigh', 'Christmas tree', 'Bell', 'Star']),
    item('ornament', 'Ornament', '🔴', 'round', [
      O(100, 112, 48, 52),
      P([[88, 64], [112, 64], [108, 78], [92, 78]]),
      P([[100, 48], [100, 64]])
    ], [P([[78, 100], [122, 124]])], ['Wreath', 'Bell', 'Snowflake', 'Candle', 'Present', 'Star']),
    item('present', 'Present', '🎁', 'gift', [
      P([[40, 70], [160, 70], [160, 168], [40, 168], [40, 70]]),
      P([[100, 70], [100, 168]]), P([[40, 112], [160, 112]]),
      P([[100, 70], [78, 48], [100, 62], [122, 46], [100, 70]])
    ], [], ['Christmas tree', 'Stocking', 'Candy cane', 'Bell', 'Star', 'Mitten']),
    item('bell', 'Bell', '🔔', 'round', [
      P([[58, 70], [78, 140], [122, 140], [142, 70]]),
      P([[52, 140], [148, 140], [148, 154], [52, 154]]),
      O(100, 162, 10, 10), P([[100, 40], [100, 58]])
    ], [O(100, 36, 6, 6)], ['Ornament', 'Candle', 'Star', 'Wreath', 'Present', 'Snowman']),
    item('mitten', 'Mitten', '🧤', 'wear', [
      P([[70, 70], [70, 150], [130, 150], [140, 90], [118, 70], [100, 96], [86, 60], [70, 78]]),
      P([[78, 40], [122, 40], [122, 70], [78, 78]])
    ], [], ['Stocking', 'Santa hat', 'Scarf', 'Candy cane', 'Bell', 'Star']),
    item('snowflake', 'Snowflake', '❄️', 'snow', [
      P([[100, 24], [100, 176]]), P([[28, 100], [172, 100]]),
      P([[42, 42], [158, 158]]), P([[158, 42], [42, 158]]),
      P([[100, 48], [84, 36]]), P([[100, 48], [116, 36]])
    ], [P([[100, 152], [84, 164]]), P([[100, 152], [116, 164]])], ['Star', 'Ornament', 'Wreath', 'Snowman', 'Candle', 'Bell']),
    item('candle', 'Candle', '🕯️', 'light', [
      P([[82, 80], [118, 80], [118, 176], [82, 176], [82, 80]]),
      P([[100, 80], [100, 52]]),
      P([[100, 52], [88, 36], [100, 28], [112, 36], [100, 52]])
    ], [P([[70, 176], [130, 176]])], ['Star', 'Bell', 'Ornament', 'Hot cocoa', 'Christmas tree', 'Present']),
    item('cocoa', 'Hot cocoa', '☕', 'drink', [
      P([[58, 60], [130, 60], [122, 150], [66, 150], [58, 60]]),
      'M 130 84 A 18 18 0 0 1 130 124',
      P([[86, 48], [92, 36]]), P([[108, 46], [114, 34]])
    ], [O(96, 100, 16, 8)], ['Candle', 'Ornament', 'Bell', 'Mitten', 'Snowman', 'Present']),
    item('penguin', 'Penguin', '🐧', 'animal', [
      O(100, 110, 46, 58), O(100, 124, 22, 30),
      O(78, 78, 10, 10), O(122, 78, 10, 10),
      P([[92, 150], [78, 176]]), P([[108, 150], [122, 176]])
    ], [P([[70, 40], [100, 18], [130, 40]])], ['Reindeer', 'Snowman', 'Sleigh', 'Christmas tree', 'Star', 'Mitten']),
    item('star', 'Star', '⭐', 'sky', [
      P([[100, 20], [118, 74], [176, 74], [128, 108], [148, 166], [100, 132], [52, 166], [72, 108], [24, 74], [82, 74], [100, 20]])
    ], [O(100, 100, 8, 8)], ['Snowflake', 'Ornament', 'Bell', 'Candle', 'Christmas tree', 'Present'])
  ];

  function blade(a) {
    var pts = [[0,0],[-34,-24],[-26,-70],[2,-74],[28,-66],[22,-26]];
    var r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
    var q = pts.map(function (p) { return [(100 + p[0] * c - p[1] * sn).toFixed(1), (100 + p[0] * sn + p[1] * c).toFixed(1)]; });
    return 'M ' + q[0][0] + ' ' + q[0][1] + ' C ' + q[1][0] + ' ' + q[1][1] + ' ' + q[2][0] + ' ' + q[2][1] + ' ' + q[3][0] + ' ' + q[3][1] +
      ' C ' + q[4][0] + ' ' + q[4][1] + ' ' + q[5][0] + ' ' + q[5][1] + ' ' + q[0][0] + ' ' + q[0][1] + ' Z';
  }
  var MORE = [
    item('thermometer', 'Thermometer', '🌡️', 'temp', [
      'M 90 30 A 10 10 0 0 1 110 30 L 110 110 A 26 26 0 1 1 90 110 Z'
    ], [
      P([[120, 50], [134, 50]]), P([[120, 70], [134, 70]]), P([[120, 90], [134, 90]]), P([[100, 60], [100, 128]])
    ], ['Candle', 'Bell', 'Candy cane', 'Star', 'Present', 'Mitten']),
    item('flame', 'Flame', '🔥', 'light', [
      'M 100 20 C 120 55 150 80 140 125 C 134 155 66 155 60 125 C 54 90 80 80 90 55 C 92 45 96 32 100 20 Z'
    ], [
      'M 100 92 C 112 110 124 120 118 138 C 112 150 88 150 82 138 C 78 120 94 110 100 92 Z'
    ], ['Candle', 'Snowflake', 'Star', 'Ornament', 'Bell', 'Wreath']),
    item('fan', 'Fan', '🌀', 'wind', [
      blade(0), blade(90), blade(180), blade(270)
    ], [
      O(100, 100, 86, 86), O(100, 100, 8, 8)
    ], ['Wreath', 'Snowflake', 'Ornament', 'Star', 'Bell', 'Sleigh']),
    item('ac', 'Air conditioner', '🧊', 'box', [
      P([[30, 60], [170, 60], [170, 140], [30, 140], [30, 60]]), O(100, 100, 28, 28)
    ], [
      P([[100, 74], [100, 126]]), P([[74, 100], [126, 100]]), P([[40, 140], [40, 156]]), P([[160, 140], [160, 156]])
    ], ['Present', 'Oven', 'Radio', 'Suitcase', 'Toolbox', 'Cooler']),
    item('van', 'Service truck', '🚚', 'ride', [
      P([[20, 90], [120, 90], [120, 140], [20, 140], [20, 90]]),
      P([[120, 106], [150, 106], [176, 126], [176, 140], [120, 140]]),
      O(56, 146, 14, 14), O(146, 146, 14, 14)
    ], [
      P([[128, 112], [148, 112], [164, 128], [128, 128], [128, 112]]),
      P([[28, 80], [112, 80]]), P([[40, 80], [40, 90]]), P([[100, 80], [100, 90]])
    ], ['Sleigh', 'Bus', 'Train', 'Wagon', 'Plane', 'Tractor']),
    item('gingerbread', 'Gingerbread man', '🍪', 'sweet', [
      O(100, 50, 20, 20),
      P([[80, 76], [120, 76], [150, 70], [162, 86], [126, 100], [126, 128], [142, 160], [126, 172], [100, 140], [74, 172], [58, 160], [74, 128], [74, 100], [38, 86], [50, 70], [80, 76]])
    ], [
      O(92, 46, 2.5, 2.5), O(108, 46, 2.5, 2.5), P([[90, 58], [100, 64], [110, 58]]), O(100, 92, 3, 3), O(100, 110, 3, 3)
    ], ['Snowman', 'Penguin', 'Reindeer', 'Angel', 'Elf', 'Nutcracker'])
  ];
  Tudi.sketches = Tudi.sketches.concat(MORE);
})(window.Tudi = window.Tudi || {});
