(function (Tudi) {
  'use strict';

  var INK = ' stroke="#102033" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  var VB = '0 0 360 168';

  function r(n) { return Math.round(n * 10) / 10; }

  function stocking(b, fill, cuff) {
    var x = b.x + 8;
    var y = b.y + 2;
    var toe = b.x + b.w - 4;
    var foot = b.y + b.h - 6;
    var body = '<path d="M' + x + ' ' + y + ' h16 v' + r(b.h * 0.46) + ' l' + r(toe - x - 16) + ' 12 v10 h-' + r(b.w - 12) + ' v-12 l8 -8 V' + y + ' z" fill="' + fill + '"' + INK + '/>';
    if (cuff) body += '<rect x="' + (x - 2) + '" y="' + y + '" width="20" height="8" rx="2" fill="#fff"' + INK + '/>';
    return body;
  }

  function wreath(b, bow) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2 - 2;
    var rad = Math.min(b.w, b.h) * 0.3;
    var body = '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="none" stroke="#1f7a45" stroke-width="' + r(rad * 0.55) + '"/>' +
      '<circle cx="' + r(cx - rad * 0.55) + '" cy="' + r(cy - rad * 0.15) + '" r="3.2" fill="#A21C37"/>' +
      '<circle cx="' + r(cx + rad * 0.6) + '" cy="' + r(cy + rad * 0.2) + '" r="2.6" fill="#F5C518"/>';
    if (bow) {
      body += '<path d="M' + r(cx - 7) + ' ' + r(b.y + b.h - 12) + ' q7 8 14 0 q-3 7 -7 7 q-4 0 -7 -7 z" fill="#A21C37"' + INK + '/>';
    }
    return body;
  }

  function cane(b, stripes) {
    var x = b.x + b.w * 0.55;
    var y = b.y + 4;
    var h = b.h - 8;
    var body = '<path d="M' + r(x) + ' ' + r(y + h) + ' V' + r(y + 12) + ' q0 -12 -12 -12 q-10 0 -10 10" fill="none" stroke="#A21C37" stroke-width="6" stroke-linecap="round"/>';
    if (stripes !== false) {
      body += '<path d="M' + r(x - 3) + ' ' + r(y + 18) + ' h6 M' + r(x - 3) + ' ' + r(y + 28) + ' h6 M' + r(x - 3) + ' ' + r(y + 38) + ' h6" stroke="#fff" stroke-width="2"/>';
    }
    return body;
  }

  function ball(b, fill, stripe) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h * 0.58;
    var rad = Math.min(b.w, b.h) * 0.36;
    var body = '<rect x="' + r(cx - 3) + '" y="' + b.y + '" width="6" height="7" rx="1" fill="#F5C518"' + INK + '/>' +
      '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="' + fill + '"' + INK + '/>';
    if (stripe) body += '<path d="M' + r(cx - rad * 0.6) + ' ' + r(cy) + ' q' + r(rad * 0.7) + ' -6 ' + r(rad * 1.2) + ' 0" fill="none" stroke="#fff" stroke-width="2"/>';
    return body;
  }

  function star(b, fill, gem) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2 + 1;
    var o = Math.min(b.w, b.h) * 0.46;
    var i = o * 0.42;
    var d = '';
    for (var k = 0; k < 10; k++) {
      var ang = -Math.PI / 2 + k * Math.PI / 5;
      var rad = k % 2 ? i : o;
      var x = cx + Math.cos(ang) * rad;
      var y = cy + Math.sin(ang) * rad;
      d += (k ? ' L' : 'M') + r(x) + ' ' + r(y);
    }
    var body = '<path d="' + d + ' Z" fill="' + fill + '"' + INK + '/>';
    if (gem) body += '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="2.4" fill="#fff"/>';
    return body;
  }

  function bow(b, fill) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    return '<path d="M' + r(cx) + ' ' + r(cy) + ' q-16 -12 -18 2 q8 4 18 2 q10 -8 18 -2 q-2 -14 -18 -2 z" fill="' + fill + '"' + INK + '/>' +
      '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="3" fill="#F5C518"/>';
  }

  function mug(b, fill) {
    var x = b.x + 4;
    var y = b.y + 6;
    return '<rect x="' + x + '" y="' + y + '" width="' + r(b.w * 0.62) + '" height="' + r(b.h - 12) + '" rx="4" fill="' + fill + '"' + INK + '/>' +
      '<path d="M' + r(x + b.w * 0.62) + ' ' + r(y + 6) + ' h6 q6 0 6 8 q0 8 -6 8 h-6" fill="none" stroke="#102033" stroke-width="2"/>' +
      '<ellipse cx="' + r(x + b.w * 0.31) + '" cy="' + r(y + 3) + '" rx="' + r(b.w * 0.22) + '" ry="3" fill="#f4e7cf"/>';
  }

  function bell(b, clapper) {
    var x = b.x + 3;
    var y = b.y + 4;
    var w = b.w - 6;
    var body = '<path d="M' + r(x + w / 2) + ' ' + y + ' q-3 -6 0 -8 q3 2 0 8 z" fill="#F5C518"/>' +
      '<path d="M' + x + ' ' + r(y + w * 0.7) + ' q0 -' + r(w * 0.7) + ' ' + r(w / 2) + ' -' + r(w * 0.7) + ' q' + r(w / 2) + ' 0 ' + r(w / 2) + ' ' + r(w * 0.7) + ' z" fill="#F5C518"' + INK + '/>' +
      '<rect x="' + r(x - 1) + '" y="' + r(y + w * 0.62) + '" width="' + r(w + 2) + '" height="4" rx="1" fill="#A21C37"/>';
    if (clapper) body += '<circle cx="' + r(x + w / 2) + '" cy="' + r(y + w * 0.95) + '" r="2.6" fill="#F5C518"' + INK + '/>';
    return body;
  }

  function gift(b, fill, withBow) {
    var body = '<rect x="' + b.x + '" y="' + r(b.y + 8) + '" width="' + b.w + '" height="' + r(b.h - 8) + '" rx="3" fill="' + fill + '"' + INK + '/>' +
      '<rect x="' + r(b.x + b.w / 2 - 3) + '" y="' + r(b.y + 8) + '" width="6" height="' + r(b.h - 8) + '" fill="#F5C518"/>';
    if (withBow) body += '<path d="M' + r(b.x + b.w / 2) + ' ' + r(b.y + 8) + ' q-8 -10 -2 -4 q6 -6 2 4 q8 -10 2 -4 q-6 -6 -2 4 z" fill="#F5C518"/>';
    return body;
  }

  function toolbox(b, fill) {
    return '<rect x="' + b.x + '" y="' + r(b.y + 10) + '" width="' + b.w + '" height="' + r(b.h - 12) + '" rx="4" fill="' + fill + '"' + INK + '/>' +
      '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="12" rx="3" fill="#1c2430"' + INK + '/>' +
      '<rect x="' + r(b.x + b.w / 2 - 10) + '" y="' + r(b.y + 2) + '" width="20" height="6" rx="2" fill="none" stroke="#F5C518" stroke-width="2"/>';
  }

  function globe(b) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h * 0.48;
    var rad = Math.min(b.w, b.h) * 0.36;
    return '<ellipse cx="' + r(cx) + '" cy="' + r(b.y + b.h - 6) + '" rx="' + r(b.w * 0.32) + '" ry="4" fill="#6b4a2b"/>' +
      '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="#d7f2ff"' + INK + '/>' +
      '<path d="M' + r(cx - rad) + ' ' + r(cy + 2) + ' q' + r(rad) + ' 8 ' + r(rad * 2) + ' 0" fill="#fff"/>' +
      '<circle cx="' + r(cx) + '" cy="' + r(cy - 2) + '" r="3" fill="#1f7a45"/>';
  }

  function wrench(b) {
    var y = b.y + b.h / 2;
    var x = b.x + 6;
    var w = b.w - 18;
    return '<rect x="' + x + '" y="' + r(y - 3) + '" width="' + r(w) + '" height="6" rx="2" fill="#d5dde8"' + INK + '/>' +
      '<path d="M' + r(x + w - 2) + ' ' + r(y - 8) + ' h10 v6 h-4 v4 h4 v6 h-10 z" fill="#d5dde8"' + INK + '/>';
  }

  function topHat(b, band) {
    var body = '<rect x="' + r(b.x + 4) + '" y="' + r(b.y + 8) + '" width="' + r(b.w - 8) + '" height="' + r(b.h - 12) + '" fill="#1c2430"' + INK + '/>' +
      '<rect x="' + b.x + '" y="' + r(b.y + b.h - 8) + '" width="' + b.w + '" height="6" rx="2" fill="#1c2430"' + INK + '/>';
    if (band) body += '<rect x="' + r(b.x + 4) + '" y="' + r(b.y + b.h - 12) + '" width="' + r(b.w - 8) + '" height="4" fill="#A21C37"/>';
    return body;
  }

  function carrot(b) {
    return '<path d="M' + b.x + ' ' + r(b.y + b.h / 2) + ' L' + r(b.x + b.w) + ' ' + b.y + ' L' + r(b.x + b.w) + ' ' + r(b.y + b.h) + ' Z" fill="#f08a24"' + INK + '/>';
  }

  function mailFlag(b) {
    return '<rect x="' + r(b.x + b.w * 0.48) + '" y="' + r(b.y + 2) + '" width="' + r(b.w * 0.46) + '" height="11" rx="1" fill="#A21C37"' + INK + '/>';
  }

  function pane(b, lit) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="2" fill="' + (lit ? '#ffe08a' : '#1c3348') + '"' + INK + '/>' +
      '<path d="M' + r(b.x + b.w / 2) + ' ' + b.y + ' V' + r(b.y + b.h) + ' M' + b.x + ' ' + r(b.y + b.h / 2) + ' H' + r(b.x + b.w) + '" stroke="#f4e7cf" stroke-width="1.5"/>';
  }

  function fire(b, full) {
    var flames = '<path d="M' + r(b.x + b.w * 0.5) + ' ' + r(b.y + b.h) + ' q-8 -16 -2 -' + r(b.h * 0.7) + ' q6 8 2 ' + r(b.h * 0.7) + ' z" fill="#f08a24"/>';
    if (full) {
      flames += '<path d="M' + r(b.x + b.w * 0.28) + ' ' + r(b.y + b.h) + ' q-4 -10 2 -' + r(b.h * 0.45) + ' q4 6 -2 ' + r(b.h * 0.45) + ' z" fill="#F5C518"/>' +
        '<path d="M' + r(b.x + b.w * 0.72) + ' ' + r(b.y + b.h) + ' q6 -12 0 -' + r(b.h * 0.55) + ' q-4 8 0 ' + r(b.h * 0.55) + ' z" fill="#A21C37"/>';
    }
    return flames;
  }

  function candle(b, flame) {
    var body = '<rect x="' + r(b.x + b.w * 0.3) + '" y="' + r(b.y + 8) + '" width="' + r(b.w * 0.4) + '" height="' + r(b.h - 10) + '" fill="#f4e7cf"' + INK + '/>';
    if (flame) body += '<path d="M' + r(b.x + b.w / 2) + ' ' + b.y + ' q4 6 -1 8 q-4 -2 1 -8 z" fill="#F5C518"/>';
    return body;
  }

  function frame(b) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="2" fill="#c9844a"' + INK + '/>' +
      '<rect x="' + r(b.x + 4) + '" y="' + r(b.y + 4) + '" width="' + r(b.w - 8) + '" height="' + r(b.h - 8) + '" fill="#9fd4ff"/>' +
      '<circle cx="' + r(b.x + b.w * 0.7) + '" cy="' + r(b.y + b.h * 0.35) + '" r="3" fill="#F5C518"/>';
  }

  function pillow(b, fill) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="8" fill="' + fill + '"' + INK + '/>' +
      '<path d="M' + r(b.x + 8) + ' ' + r(b.y + b.h / 2) + ' H' + r(b.x + b.w - 8) + '" stroke="#fff" stroke-width="2" opacity="0.7"/>';
  }

  function cocoa(b) {
    return mug(b, '#6b3e1f') + '<rect x="' + r(b.x + b.w * 0.22) + '" y="' + r(b.y + 2) + '" width="' + r(b.w * 0.28) + '" height="4" rx="1" fill="#fff" transform="rotate(-8 ' + r(b.x + b.w / 2) + ' ' + r(b.y + 4) + ')"/>';
  }

  function nose(b) {
    return '<circle cx="' + r(b.x + b.w / 2) + '" cy="' + r(b.y + b.h / 2) + '" r="' + r(Math.min(b.w, b.h) * 0.42) + '" fill="#A21C37"' + INK + '/>' +
      '<circle cx="' + r(b.x + b.w * 0.62) + '" cy="' + r(b.y + b.h * 0.38) + '" r="2" fill="#fff" opacity="0.8"/>';
  }

  function panel(b, fill) {
    return '<path d="M' + b.x + ' ' + r(b.y + 8) + ' Q' + r(b.x + b.w / 2) + ' ' + r(b.y - 6) + ' ' + r(b.x + b.w) + ' ' + r(b.y + 8) + ' V' + r(b.y + b.h) + ' H' + b.x + ' Z" fill="' + fill + '"' + INK + '/>' +
      '<path d="M' + r(b.x + 10) + ' ' + r(b.y + b.h - 6) + ' H' + r(b.x + b.w - 10) + '" stroke="#F5C518" stroke-width="3"/>';
  }

  function holly(b, berries) {
    var body = '<path d="M' + r(b.x + b.w / 2) + ' ' + b.y + ' q8 6 4 12 q-6 2 -8 -2 q-6 6 -10 0 q2 -8 6 -8 q2 -6 8 -2 z" fill="#1f7a45"' + INK + '/>';
    if (berries) body += '<circle cx="' + r(b.x + b.w * 0.45) + '" cy="' + r(b.y + b.h * 0.55) + '" r="2.2" fill="#A21C37"/>';
    return body;
  }

  function moon(b) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    var rad = Math.min(b.w, b.h) * 0.42;
    return '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="#ffe7a3"' + INK + '/>' +
      '<circle cx="' + r(cx + rad * 0.35) + '" cy="' + r(cy - rad * 0.15) + '" r="' + r(rad * 0.78) + '" fill="#14243f"/>';
  }

  function runner(b, fill) {
    return '<path d="M' + b.x + ' ' + b.y + ' H' + r(b.x + b.w) + ' l-8 8 H' + r(b.x + 10) + ' Z" fill="' + fill + '"' + INK + '/>';
  }

  function stripe(b, fill) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="3" fill="' + fill + '"/>' +
      '<text x="' + r(b.x + 8) + '" y="' + r(b.y + b.h - 3) + '" font-size="9" font-family="Fredoka,sans-serif" font-weight="700" fill="#fff">TUDI</text>';
  }

  function hose(b, fill) {
    return '<path d="M' + b.x + ' ' + r(b.y + b.h / 2) + ' H' + r(b.x + b.w) + '" fill="none" stroke="' + fill + '" stroke-width="' + r(b.h * 0.7) + '" stroke-linecap="round"/>' +
      '<circle cx="' + r(b.x + 4) + '" cy="' + r(b.y + b.h / 2) + '" r="3" fill="#d08a45"/>' +
      '<circle cx="' + r(b.x + b.w - 4) + '" cy="' + r(b.y + b.h / 2) + '" r="3" fill="#d08a45"/>';
  }

  function arrowTag(b) {
    var mid = b.y + b.h / 2;
    var tip = b.x + b.w;
    var neck = b.x + b.w * 0.62;
    return '<path d="M' + b.x + ' ' + r(b.y + 4) + ' H' + r(neck) + ' V' + b.y + ' L' + r(tip) + ' ' + r(mid) + ' L' + r(neck) + ' ' + r(b.y + b.h) + ' V' + r(b.y + b.h - 4) + ' H' + b.x + ' Z" fill="#F5C518"' + INK + '/>';
  }

  function sticker(b) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="2" fill="#F5C518"' + INK + '/>' +
      '<path d="M' + r(b.x + b.w / 2) + ' ' + r(b.y + 3) + ' l1.5 3 h3 l-2.4 2 1 3 -3.1 -1.8 -3.1 1.8 1 -3 -2.4 -2 h3 z" fill="#A21C37"/>';
  }

  function lamp(b, fill) {
    return '<circle cx="' + r(b.x + b.w / 2) + '" cy="' + r(b.y + b.h / 2) + '" r="' + r(Math.min(b.w, b.h) * 0.42) + '" fill="' + fill + '"' + INK + '/>';
  }

  function thermo(b) {
    var x = b.x + b.w / 2;
    return '<rect x="' + r(x - 4) + '" y="' + b.y + '" width="8" height="' + r(b.h - 8) + '" rx="4" fill="#d7f2ff"' + INK + '/>' +
      '<circle cx="' + r(x) + '" cy="' + r(b.y + b.h - 6) + '" r="6" fill="#A21C37"' + INK + '/>' +
      '<rect x="' + r(x - 1.5) + '" y="' + r(b.y + b.h * 0.45) + '" width="3" height="' + r(b.h * 0.4) + '" fill="#A21C37"/>';
  }

  function hub(b) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    var rad = Math.min(b.w, b.h) * 0.42;
    return '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="#8ea0b8"' + INK + '/>' +
      '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad * 0.35) + '" fill="#243044"/>';
  }

  function banner(b, label) {
    var body = '<path d="M' + b.x + ' ' + r(b.y + 4) + ' l8 -4 v' + b.h + ' l-8 -4 z" fill="#F5C518"/>' +
      '<rect x="' + r(b.x + 8) + '" y="' + b.y + '" width="' + r(b.w - 16) + '" height="' + b.h + '" fill="#A21C37"' + INK + '/>' +
      '<path d="M' + r(b.x + b.w) + ' ' + r(b.y + 4) + ' l-8 -4 v' + b.h + ' l8 -4 z" fill="#F5C518"/>';
    if (label) {
      body += '<text x="' + r(b.x + b.w / 2) + '" y="' + r(b.y + b.h * 0.72) + '" text-anchor="middle" font-size="13" font-family="Fredoka,sans-serif" font-weight="700" fill="#fff">' + label + '</text>';
    }
    return body;
  }

  function balloon(b, fill) {
    var cx = b.x + b.w / 2;
    return '<ellipse cx="' + r(cx) + '" cy="' + r(b.y + b.h * 0.4) + '" rx="' + r(b.w * 0.42) + '" ry="' + r(b.h * 0.38) + '" fill="' + fill + '"' + INK + '/>' +
      '<path d="M' + r(cx) + ' ' + r(b.y + b.h * 0.75) + ' q4 6 -2 10" fill="none" stroke="#102033" stroke-width="1.5"/>';
  }

  function cake(b, cherry) {
    var body = '<path d="M' + b.x + ' ' + r(b.y + 12) + ' h' + b.w + ' l-4 ' + r(b.h - 14) + ' h-' + r(b.w - 8) + ' z" fill="#f4e7cf"' + INK + '/>' +
      '<path d="M' + b.x + ' ' + r(b.y + 14) + ' q' + r(b.w / 6) + ' -8 ' + r(b.w / 3) + ' 0 q' + r(b.w / 6) + ' 8 ' + r(b.w / 3) + ' 0 q' + r(b.w / 6) + ' -8 ' + r(b.w / 3) + ' 0" fill="#A21C37"/>';
    if (cherry) body += '<circle cx="' + r(b.x + b.w / 2) + '" cy="' + r(b.y + 6) + '" r="4" fill="#A21C37"' + INK + '/>';
    return body;
  }

  function santaHat(b, pom) {
    var body = '<path d="M' + r(b.x + 4) + ' ' + r(b.y + b.h - 6) + ' L' + r(b.x + b.w * 0.7) + ' ' + b.y + ' L' + r(b.x + b.w - 2) + ' ' + r(b.y + b.h - 6) + ' Z" fill="#A21C37"' + INK + '/>' +
      '<rect x="' + b.x + '" y="' + r(b.y + b.h - 8) + '" width="' + b.w + '" height="6" rx="2" fill="#fff"' + INK + '/>';
    if (pom) body += '<circle cx="' + r(b.x + b.w * 0.72) + '" cy="' + r(b.y + 4) + '" r="4" fill="#fff"' + INK + '/>';
    return body;
  }

  function partyHat(b) {
    return '<path d="M' + r(b.x + 4) + ' ' + r(b.y + b.h) + ' L' + r(b.x + b.w / 2) + ' ' + b.y + ' L' + r(b.x + b.w - 4) + ' ' + r(b.y + b.h) + ' Z" fill="#3768A0"' + INK + '/>' +
      '<circle cx="' + r(b.x + b.w / 2) + '" cy="' + b.y + '" r="3" fill="#F5C518"/>';
  }

  function cup(b, fill) {
    return '<path d="M' + r(b.x + 4) + ' ' + b.y + ' h' + r(b.w - 10) + ' l-3 ' + r(b.h - 4) + ' h-' + r(b.w - 16) + ' z" fill="' + fill + '"' + INK + '/>' +
      '<text x="' + r(b.x + b.w / 2) + '" y="' + r(b.y + b.h * 0.62) + '" text-anchor="middle" font-size="8" font-family="Fredoka,sans-serif" font-weight="700" fill="#fff">T</text>';
  }

  function swag(b, colors) {
    var n = 5;
    var y = b.y + 2;
    var d = 'M' + b.x + ' ' + y;
    var bulbs = '';
    for (var i = 1; i <= n; i++) {
      var px = b.x + (b.w * i) / n;
      var py = y + (i % 2 ? 8 : 1);
      d += ' Q' + r(px - b.w / n / 2) + ' ' + r(py + 3) + ' ' + r(px) + ' ' + r(py);
      bulbs += '<circle cx="' + r(px) + '" cy="' + r(py) + '" r="3.2" fill="' + colors[i % colors.length] + '"' + INK + '/>';
    }
    return '<path d="' + d + '" fill="none" stroke="#1c2430" stroke-width="2"/>' + bulbs;
  }

  function flake(b) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    var body = '';
    for (var i = 0; i < 6; i++) {
      var ang = i * Math.PI / 3;
      var x2 = cx + Math.cos(ang) * (b.w * 0.42);
      var y2 = cy + Math.sin(ang) * (b.h * 0.42);
      body += '<line x1="' + r(cx) + '" y1="' + r(cy) + '" x2="' + r(x2) + '" y2="' + r(y2) + '" stroke="' + (i === 0 ? '#F5C518' : '#fff') + '" stroke-width="2" stroke-linecap="round"/>';
    }
    return body;
  }

  function clock(b) {
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    var rad = Math.min(b.w, b.h) * 0.42;
    return '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(rad) + '" fill="#f4e7cf"' + INK + '/>' +
      '<path d="M' + r(cx) + ' ' + r(cy) + ' V' + r(cy - rad * 0.55) + ' M' + r(cx) + ' ' + r(cy) + ' L' + r(cx + rad * 0.4) + ' ' + r(cy + rad * 0.15) + '" stroke="#102033" stroke-width="2" stroke-linecap="round"/>';
  }

  function nameTag(b) {
    return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="2" fill="#fff"' + INK + '/>' +
      '<rect x="' + r(b.x + 3) + '" y="' + r(b.y + 4) + '" width="' + r(b.w * 0.55) + '" height="3" fill="#A21C37"/>';
  }

  function lightsRow(b, colors) {
    return swag(b, colors);
  }

  function diff(id, obvious, kind, box, art, alt, subtleAlt, extra) {
    var item = { id: id, obvious: obvious, kind: kind, box: box, art: art, alt: alt || '', subtleAlt: subtleAlt || '' };
    if (extra) Object.keys(extra).forEach(function (key) { item[key] = extra[key]; });
    return item;
  }

  function pegs(x, y) {
    var s = '';
    for (var row = 0; row < 3; row++) {
      for (var col = 0; col < 4; col++) {
        s += '<circle cx="' + (x + col * 16) + '" cy="' + (y + row * 16) + '" r="1.6" fill="#8ea0b8"/>';
      }
    }
    return s;
  }

  var SCENES = [
    {
      id: 'workshop',
      name: 'Tudi Holiday Workshop',
      bg: '<rect width="360" height="168" fill="#2c415f"/>' +
        '<rect x="112" y="10" width="132" height="70" rx="6" fill="#9fd4ff"/>' +
        '<path d="M118 58 Q150 46 176 58 T236 56 V74 H118 Z" fill="#fff"/>' +
        '<rect x="112" y="10" width="132" height="70" rx="6" fill="none" stroke="#f4e7cf" stroke-width="5"/>' +
        '<path d="M178 10 V80 M112 44 H244" stroke="#f4e7cf" stroke-width="3"/>' +
        '<rect x="258" y="12" width="90" height="82" rx="4" fill="#1b2838"/>' + pegs(270, 24) +
        '<rect x="10" y="14" width="40" height="40" rx="8" fill="#A21C37"/>' +
        '<path d="M30 20 v24 M18 32 h24 M22 24 l16 16 M38 24 L22 40" stroke="#fff" stroke-width="2"/>' +
        '<rect y="112" width="360" height="56" fill="#6b4423"/>' +
        '<rect y="108" width="360" height="8" fill="#a56b3c"/>',
      diffs: [
        diff('stocking', true, 'flip', { x: 46, y: 22, w: 36, h: 54 }, stocking({ x: 46, y: 22, w: 36, h: 54 }, '#A21C37', true)),
        diff('wreath', true, 'missing', { x: 150, y: 18, w: 48, h: 48 }, wreath({ x: 150, y: 18, w: 48, h: 48 }, true), '', wreath({ x: 150, y: 18, w: 48, h: 48 }, false)),
        diff('wrench', false, 'rotate', { x: 266, y: 16, w: 56, h: 48 }, wrench({ x: 266, y: 16, w: 56, h: 48 }), '', '', { angle: 58 }),
        diff('ornament', true, 'swap', { x: 204, y: 74, w: 30, h: 34 }, ball({ x: 204, y: 74, w: 30, h: 34 }, '#F5C518', false), star({ x: 204, y: 74, w: 30, h: 34 }, '#F5C518', true), ball({ x: 204, y: 74, w: 30, h: 34 }, '#F5C518', true)),
        diff('cane', true, 'missing', { x: 12, y: 86, w: 30, h: 54 }, cane({ x: 12, y: 86, w: 30, h: 54 }, true), '', cane({ x: 12, y: 86, w: 30, h: 54 }, false)),
        diff('globe', false, 'resize', { x: 96, y: 72, w: 44, h: 42 }, globe({ x: 96, y: 72, w: 44, h: 42 }), '', '', { scale: 0.62 }),
        diff('mug', false, 'color', { x: 164, y: 114, w: 34, h: 36 }, mug({ x: 164, y: 114, w: 34, h: 36 }, '#A21C37'), mug({ x: 164, y: 114, w: 34, h: 36 }, '#1f7a45'), mug({ x: 164, y: 114, w: 34, h: 36 }, '#d46a78')),
        diff('bell', false, 'missing', { x: 210, y: 118, w: 24, h: 28 }, bell({ x: 210, y: 118, w: 24, h: 28 }, true)),
        diff('toolbox', true, 'color', { x: 262, y: 108, w: 82, h: 44 }, toolbox({ x: 262, y: 108, w: 82, h: 44 }, '#A21C37'), toolbox({ x: 262, y: 108, w: 82, h: 44 }, '#3768A0'), toolbox({ x: 262, y: 108, w: 82, h: 44 }, '#c45a6a'))
      ]
    },
    {
      id: 'yard',
      name: 'Snowy Yard',
      bg: '<rect width="360" height="168" fill="#8ec8ee"/>' +
        '<circle cx="40" cy="28" r="10" fill="#ffe7a3"/>' +
        '<rect y="118" width="360" height="50" fill="#f4fbff"/>' +
        '<path d="M16 78 L78 40 L146 78 V128 H16 Z" fill="#f4e7cf"' + INK + '/>' +
        '<rect x="16" y="78" width="130" height="50" fill="#d8c4a4"/>' +
        '<path d="M168 118 L196 46 L228 118 Z" fill="#1f7a45"' + INK + '/>' +
        '<rect x="190" y="118" width="12" height="16" fill="#6b3e1f"/>' +
        '<circle cx="300" cy="96" r="16" fill="#fff"' + INK + '/>' +
        '<circle cx="300" cy="122" r="20" fill="#fff"' + INK + '/>' +
        '<circle cx="294" cy="92" r="1.6" fill="#102033"/><circle cx="306" cy="92" r="1.6" fill="#102033"/>' +
        '<rect x="228" y="100" width="8" height="32" fill="#6b4a2b"/>' +
        '<rect x="218" y="96" width="28" height="16" rx="2" fill="#3768A0"' + INK + '/>',
      diffs: [
        diff('door', true, 'color', { x: 60, y: 80, w: 32, h: 48 }, '<rect x="60" y="80" width="32" height="48" rx="2" fill="#A21C37"' + INK + '/><circle cx="84" cy="106" r="2" fill="#F5C518"/>', '<rect x="60" y="80" width="32" height="48" rx="2" fill="#1f7a45"' + INK + '/><circle cx="84" cy="106" r="2" fill="#F5C518"/>', '<rect x="60" y="80" width="32" height="48" rx="2" fill="#c4475c"' + INK + '/><circle cx="84" cy="106" r="2" fill="#F5C518"/>'),
        diff('star', true, 'missing', { x: 180, y: 14, w: 32, h: 32 }, star({ x: 180, y: 14, w: 32, h: 32 }, '#F5C518', true), '', star({ x: 180, y: 14, w: 32, h: 32 }, '#F5C518', false)),
        diff('hat', true, 'missing', { x: 274, y: 58, w: 44, h: 26 }, topHat({ x: 274, y: 58, w: 44, h: 26 }, true), '', topHat({ x: 274, y: 58, w: 44, h: 26 }, false)),
        diff('gift', true, 'swap', { x: 150, y: 112, w: 34, h: 34 }, gift({ x: 150, y: 112, w: 34, h: 34 }, '#A21C37', true), cane({ x: 156, y: 108, w: 24, h: 40 }, true), gift({ x: 150, y: 112, w: 34, h: 34 }, '#A21C37', false)),
        diff('lights', true, 'color', { x: 18, y: 46, w: 116, h: 18 }, lightsRow({ x: 18, y: 46, w: 116, h: 18 }, ['#F5C518', '#fff']), lightsRow({ x: 18, y: 46, w: 116, h: 18 }, ['#3768A0', '#9fd4ff']), lightsRow({ x: 18, y: 46, w: 116, h: 18 }, ['#ffe08a', '#fff'])),
        diff('nose', false, 'resize', { x: 308, y: 86, w: 28, h: 16 }, carrot({ x: 308, y: 86, w: 28, h: 16 }), '', '', { scale: 0.55 }),
        diff('flag', false, 'flip', { x: 208, y: 74, w: 46, h: 26 }, mailFlag({ x: 208, y: 74, w: 46, h: 26 })),
        diff('window', false, 'missing', { x: 28, y: 84, w: 22, h: 22 }, pane({ x: 28, y: 84, w: 22, h: 22 }, true)),
        diff('yard-cane', false, 'rotate', { x: 98, y: 96, w: 44, h: 44 }, cane({ x: 104, y: 96, w: 28, h: 44 }, true), '', '', { angle: 48 })
      ]
    },
    {
      id: 'living',
      name: 'Cozy Living Room',
      bg: '<rect width="360" height="168" fill="#4a3040"/>' +
        '<rect y="124" width="360" height="44" fill="#5c3a2a"/>' +
        '<rect x="18" y="70" width="70" height="58" rx="4" fill="#2a211c"' + INK + '/>' +
        '<rect x="14" y="64" width="78" height="8" fill="#6b4a2b"/>' +
        '<rect x="120" y="108" width="150" height="28" rx="8" fill="#6b3a4a"' + INK + '/>' +
        '<path d="M250 120 L274 36 L298 120 Z" fill="#1f7a45"' + INK + '/>' +
        '<rect x="268" y="120" width="12" height="16" fill="#6b3e1f"/>' +
        '<path d="M20 20 Q40 28 60 18" fill="none" stroke="#1f7a45" stroke-width="4"/>',
      diffs: [
        diff('fire', true, 'missing', { x: 30, y: 96, w: 44, h: 30 }, fire({ x: 30, y: 96, w: 44, h: 30 }, true), '', fire({ x: 30, y: 96, w: 44, h: 30 }, false)),
        diff('stocking', true, 'missing', { x: 74, y: 40, w: 30, h: 44 }, stocking({ x: 74, y: 40, w: 30, h: 44 }, '#A21C37', true), '', stocking({ x: 74, y: 40, w: 30, h: 44 }, '#A21C37', false)),
        diff('candle', false, 'missing', { x: 114, y: 36, w: 18, h: 30 }, candle({ x: 114, y: 36, w: 18, h: 30 }, true)),
        diff('frame', false, 'rotate', { x: 156, y: 14, w: 46, h: 44 }, frame({ x: 162, y: 20, w: 34, h: 30 }), '', '', { angle: 28 }),
        diff('pillow', true, 'color', { x: 136, y: 112, w: 44, h: 32 }, pillow({ x: 136, y: 112, w: 44, h: 32 }, '#A21C37'), pillow({ x: 136, y: 112, w: 44, h: 32 }, '#F5C518'), pillow({ x: 136, y: 112, w: 44, h: 32 }, '#c45a6a')),
        diff('cocoa', false, 'resize', { x: 196, y: 98, w: 32, h: 34 }, cocoa({ x: 196, y: 98, w: 32, h: 34 }), '', '', { scale: 0.62 }),
        diff('topper', true, 'swap', { x: 246, y: 8, w: 36, h: 36 }, star({ x: 246, y: 8, w: 36, h: 36 }, '#F5C518', true), bow({ x: 246, y: 8, w: 36, h: 36 }, '#A21C37'), star({ x: 246, y: 8, w: 36, h: 36 }, '#F5C518', false)),
        diff('bauble', false, 'color', { x: 270, y: 60, w: 20, h: 22 }, ball({ x: 270, y: 60, w: 20, h: 22 }, '#A21C37', false), ball({ x: 270, y: 60, w: 20, h: 22 }, '#3768A0', false), ball({ x: 270, y: 60, w: 20, h: 22 }, '#d46a78', false)),
        diff('present', true, 'color', { x: 304, y: 104, w: 42, h: 40 }, gift({ x: 304, y: 104, w: 42, h: 40 }, '#3768A0', true), gift({ x: 304, y: 104, w: 42, h: 40 }, '#A21C37', true), gift({ x: 304, y: 104, w: 42, h: 40 }, '#5a8cbe', true))
      ]
    },
    {
      id: 'sleigh',
      name: "Santa's Sleigh",
      bg: '<rect width="360" height="168" fill="#14243f"/>' +
        '<circle cx="28" cy="24" r="1.4" fill="#fff"/><circle cx="90" cy="18" r="1.2" fill="#fff"/><circle cx="200" cy="16" r="1.3" fill="#fff"/><circle cx="250" cy="28" r="1.2" fill="#fff"/>' +
        '<rect y="128" width="360" height="40" fill="#e7f3fb"/>' +
        '<ellipse cx="48" cy="108" rx="26" ry="16" fill="#8a5a32"' + INK + '/>' +
        '<path d="M20 100 q8 -20 22 -8" fill="none" stroke="#6b3e1f" stroke-width="3"/>' +
        '<path d="M70 96 q6 -16 4 -22 M78 94 q10 -16 6 -20" fill="none" stroke="#6b3e1f" stroke-width="3"/>' +
        '<rect x="150" y="108" width="120" height="22" rx="6" fill="#5c2a33"/>' +
        '<path d="M146 128 h128" stroke="#8a5a32" stroke-width="4"/>',
      diffs: [
        diff('rudolf', true, 'color', { x: 18, y: 76, w: 22, h: 22 }, nose({ x: 18, y: 76, w: 22, h: 22 }), '<circle cx="29" cy="87" r="8" fill="#8a5a32"' + INK + '/>', '<circle cx="29" cy="87" r="8" fill="#c45a6a"' + INK + '/>'),
        diff('bell', true, 'swap', { x: 66, y: 68, w: 26, h: 28 }, bell({ x: 66, y: 68, w: 26, h: 28 }, true), bow({ x: 66, y: 68, w: 26, h: 28 }, '#A21C37'), bell({ x: 66, y: 68, w: 26, h: 28 }, false)),
        diff('parcel', true, 'missing', { x: 184, y: 54, w: 40, h: 38 }, gift({ x: 184, y: 54, w: 40, h: 38 }, '#3768A0', true), '', gift({ x: 184, y: 54, w: 40, h: 38 }, '#3768A0', false)),
        diff('holly', false, 'missing', { x: 230, y: 72, w: 22, h: 20 }, holly({ x: 230, y: 72, w: 22, h: 20 }, true)),
        diff('cane', true, 'flip', { x: 266, y: 58, w: 28, h: 46 }, cane({ x: 266, y: 58, w: 28, h: 46 }, true)),
        diff('panel', true, 'color', { x: 152, y: 98, w: 104, h: 30 }, panel({ x: 152, y: 98, w: 104, h: 30 }, '#A21C37'), panel({ x: 152, y: 98, w: 104, h: 30 }, '#1f7a45'), panel({ x: 152, y: 98, w: 104, h: 30 }, '#c45a6a')),
        diff('moon', false, 'resize', { x: 304, y: 8, w: 44, h: 44 }, moon({ x: 304, y: 8, w: 44, h: 44 }), '', '', { scale: 0.66 }),
        diff('night-star', false, 'rotate', { x: 112, y: 10, w: 30, h: 30 }, flake({ x: 112, y: 10, w: 30, h: 30 }), '', '', { angle: 30 }),
        diff('runner', false, 'color', { x: 146, y: 132, w: 128, h: 16 }, runner({ x: 146, y: 132, w: 128, h: 16 }, '#F5C518'), runner({ x: 146, y: 132, w: 128, h: 16 }, '#c5d0df'), runner({ x: 146, y: 132, w: 128, h: 16 }, '#ffe08a'))
      ]
    },
    {
      id: 'mechanical',
      name: 'Holiday Mechanical Room',
      bg: '<rect width="360" height="168" fill="#1c2836"/>' +
        '<rect y="136" width="360" height="32" fill="#2a3038"/>' +
        '<rect x="18" y="28" width="150" height="108" rx="10" fill="#243044" stroke="#9fd4ff" stroke-width="2"/>' +
        '<circle cx="92" cy="78" r="30" fill="#101820" stroke="#66788c" stroke-width="3"/>' +
        '<circle cx="92" cy="78" r="18" fill="none" stroke="#3d4e66" stroke-width="2"/>' +
        '<rect x="200" y="16" width="140" height="28" rx="4" fill="#314052" stroke="#9fd4ff" stroke-width="2"/>' +
        '<rect x="188" y="108" width="16" height="28" fill="#d08a45"/>' +
        '<rect x="300" y="100" width="28" height="36" rx="4" fill="#162033" stroke="#3d7ec7" stroke-width="2"/>',
      diffs: [
        diff('wreath', true, 'missing', { x: 154, y: 10, w: 44, h: 44 }, wreath({ x: 154, y: 10, w: 44, h: 44 }, true), '', wreath({ x: 154, y: 10, w: 44, h: 44 }, false)),
        diff('stripe', true, 'color', { x: 28, y: 104, w: 128, h: 16 }, stripe({ x: 28, y: 104, w: 128, h: 16 }, '#A21C37'), stripe({ x: 28, y: 104, w: 128, h: 16 }, '#3768A0'), stripe({ x: 28, y: 104, w: 128, h: 16 }, '#c45a6a')),
        diff('valve', true, 'missing', { x: 166, y: 82, w: 28, h: 48 }, cane({ x: 166, y: 82, w: 28, h: 48 }, true), '', cane({ x: 166, y: 82, w: 28, h: 48 }, false)),
        diff('hose', true, 'color', { x: 206, y: 118, w: 100, h: 16 }, hose({ x: 206, y: 118, w: 100, h: 16 }, '#3d7ec7'), hose({ x: 206, y: 118, w: 100, h: 16 }, '#F5C518'), hose({ x: 206, y: 118, w: 100, h: 16 }, '#6aa2d4')),
        diff('arrow', true, 'flip', { x: 248, y: 16, w: 48, h: 28 }, arrowTag({ x: 248, y: 16, w: 48, h: 28 })),
        diff('sticker', false, 'missing', { x: 36, y: 44, w: 20, h: 20 }, sticker({ x: 36, y: 44, w: 20, h: 20 })),
        diff('lamp', false, 'color', { x: 120, y: 42, w: 18, h: 18 }, lamp({ x: 120, y: 42, w: 18, h: 18 }, '#1f9d55'), lamp({ x: 120, y: 42, w: 18, h: 18 }, '#F5C518'), lamp({ x: 120, y: 42, w: 18, h: 18 }, '#3dba6e')),
        diff('thermo', false, 'rotate', { x: 300, y: 36, w: 52, h: 56 }, thermo({ x: 314, y: 40, w: 20, h: 48 }), '', '', { angle: 36 }),
        diff('hub', false, 'resize', { x: 76, y: 64, w: 28, h: 28 }, hub({ x: 76, y: 64, w: 28, h: 28 }), '', '', { scale: 0.62 })
      ]
    },
    {
      id: 'party',
      name: 'Office Party',
      bg: '<rect width="360" height="168" fill="#243044"/>' +
        '<rect x="16" y="36" width="70" height="48" rx="4" fill="#9fd4ff"' + INK + '/>' +
        '<path d="M16 70 Q50 58 86 72 V84 H16 Z" fill="#e7f3fb"/>' +
        '<rect y="128" width="360" height="40" fill="#3a4658"/>' +
        '<rect x="108" y="96" width="70" height="36" rx="4" fill="#314052"' + INK + '/>' +
        '<rect x="300" y="78" width="40" height="54" rx="4" fill="#1f7a45"' + INK + '/>' +
        '<rect x="312" y="124" width="14" height="14" fill="#6b3e1f"/>',
      diffs: [
        diff('banner', true, 'missing', { x: 76, y: 6, w: 180, h: 26 }, banner({ x: 76, y: 6, w: 180, h: 26 }, 'PARTY'), '', banner({ x: 76, y: 6, w: 180, h: 26 }, '')),
        diff('balloon', true, 'color', { x: 304, y: 24, w: 36, h: 44 }, balloon({ x: 304, y: 24, w: 36, h: 44 }, '#A21C37'), balloon({ x: 304, y: 24, w: 36, h: 44 }, '#F5C518'), balloon({ x: 304, y: 24, w: 36, h: 44 }, '#d46a78')),
        diff('cake', true, 'missing', { x: 12, y: 96, w: 44, h: 36 }, cake({ x: 12, y: 96, w: 44, h: 36 }, true), '', cake({ x: 12, y: 96, w: 44, h: 36 }, false)),
        diff('hat', true, 'swap', { x: 116, y: 60, w: 36, h: 32 }, santaHat({ x: 116, y: 60, w: 36, h: 32 }, true), partyHat({ x: 116, y: 60, w: 36, h: 32 }), santaHat({ x: 116, y: 60, w: 36, h: 32 }, false)),
        diff('cup', true, 'color', { x: 188, y: 102, w: 30, h: 34 }, cup({ x: 188, y: 102, w: 30, h: 34 }, '#A21C37'), cup({ x: 188, y: 102, w: 30, h: 34 }, '#3768A0'), cup({ x: 188, y: 102, w: 30, h: 34 }, '#c45a6a')),
        diff('swag', false, 'flip', { x: 14, y: 34, w: 60, h: 20 }, swag({ x: 14, y: 34, w: 60, h: 20 }, ['#A21C37', '#F5C518', '#3768A0'])),
        diff('flake', false, 'rotate', { x: 84, y: 38, w: 24, h: 24 }, flake({ x: 84, y: 38, w: 24, h: 24 }), '', '', { angle: 30 }),
        diff('clock', false, 'resize', { x: 232, y: 38, w: 34, h: 34 }, clock({ x: 232, y: 38, w: 34, h: 34 }), '', '', { scale: 0.64 }),
        diff('tag', false, 'missing', { x: 146, y: 114, w: 32, h: 18 }, nameTag({ x: 146, y: 114, w: 32, h: 18 }))
      ]
    }
  ];

  function overlaps(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }

  SCENES.forEach(function (scene) {
    var obvious = 0;
    scene.diffs.forEach(function (item) { if (item.obvious) obvious += 1; });
    if (scene.diffs.length < 9 || obvious < 5) {
      throw new Error(scene.id + ' needs 9 differences and 5 obvious ones.');
    }
    for (var i = 0; i < scene.diffs.length; i++) {
      for (var j = i + 1; j < scene.diffs.length; j++) {
        if (overlaps(scene.diffs[i].box, scene.diffs[j].box)) {
          throw new Error('Overlapping differences in ' + scene.id + ': ' + scene.diffs[i].id + ' / ' + scene.diffs[j].id);
        }
      }
    }
  });

  function paintDiff(item, changed, subtle) {
    if (!changed) return item.art;
    var soften = subtle && item.obvious;
    if (item.kind === 'missing') return soften ? (item.subtleAlt || '') : '';
    if (item.kind === 'color' || item.kind === 'swap') return soften ? (item.subtleAlt || item.alt) : item.alt;
    var box = item.box;
    var cx = box.x + box.w / 2;
    var cy = box.y + box.h / 2;
    if (item.kind === 'flip') {
      if (soften) return '<g transform="rotate(22 ' + r(cx) + ' ' + r(cy) + ')">' + item.art + '</g>';
      return '<g transform="translate(' + r(cx) + ' ' + r(cy) + ') scale(-1 1) translate(' + r(-cx) + ' ' + r(-cy) + ')">' + item.art + '</g>';
    }
    if (item.kind === 'rotate') {
      var ang = soften ? 16 : (item.angle || 40);
      return '<g transform="rotate(' + ang + ' ' + r(cx) + ' ' + r(cy) + ')">' + item.art + '</g>';
    }
    if (item.kind === 'resize') {
      var sc = soften ? 0.86 : (item.scale || 0.62);
      return '<g transform="translate(' + r(cx) + ' ' + r(cy) + ') scale(' + sc + ') translate(' + r(-cx) + ' ' + r(-cy) + ')">' + item.art + '</g>';
    }
    return item.art;
  }

  function ring(box) {
    var cx = box.x + box.w / 2;
    var cy = box.y + box.h / 2;
    var rx = box.w / 2 + 2;
    var ry = box.h / 2 + 2;
    return '<ellipse cx="' + r(cx) + '" cy="' + r(cy) + '" rx="' + r(rx) + '" ry="' + r(ry) + '" fill="none" stroke="#ffffff" stroke-width="5"/>' +
      '<ellipse cx="' + r(cx) + '" cy="' + r(cy) + '" rx="' + r(rx) + '" ry="' + r(ry) + '" fill="none" stroke="#1f9d55" stroke-width="3"/>';
  }

  function sceneSvg(scene, changed, found, subtle, prefix, altered) {
    var body = '<defs><clipPath id="' + prefix + '-clip"><rect width="360" height="168" rx="12"/></clipPath></defs><g clip-path="url(#' + prefix + '-clip)">' + scene.bg;
    scene.diffs.forEach(function (item) {
      body += paintDiff(item, !!(altered && changed[item.id]), subtle);
    });
    scene.diffs.forEach(function (item) {
      if (changed[item.id] && found[item.id]) body += ring(item.box);
    });
    body += '</g>';
    return '<svg viewBox="' + VB + '" preserveAspectRatio="xMidYMid meet">' + body + '</svg>';
  }

  function svgPoint(svg, event) {
    var pt = svg.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    var ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }

  function showPenalty(stage, event) {
    var mark = document.createElement('div');
    mark.className = 'spot-penalty';
    mark.textContent = '✕ -50';
    var rect = stage.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    mark.style.left = Math.max(28, Math.min(rect.width - 28, x)) + 'px';
    mark.style.top = Math.max(16, Math.min(rect.height - 16, y)) + 'px';
    stage.appendChild(mark);
    setTimeout(function () {
      if (mark.parentNode) mark.parentNode.removeChild(mark);
    }, 700);
  }

  Tudi.games.register({
    id: 'spot-difference',
    title: 'Spot the Difference',
    tag: 'brain',
    description: 'Find what changed between two holiday pictures.',
    icon: '🔍',
    iconSvg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="4" width="17" height="12" rx="2" fill="#fff"/><rect x="13" y="16" width="17" height="12" rx="2" fill="#fff"/><circle cx="8" cy="10" r="2" fill="#F5C518"/><rect x="14" y="7" width="3" height="6" rx="0.6" fill="#A21C37"/><circle cx="22" cy="22" r="4.2" fill="none" stroke="#1f9d55" stroke-width="1.8"/></svg>',
    accent: '#1f6b45',
    start: function (container, ctx) {
      var params = ctx.params || { count: 3, subtle: false, seconds: 40 };
      var scene = SCENES[Math.floor(Math.random() * SCENES.length)];
      var obvious = scene.diffs.filter(function (item) { return item.obvious; });
      var quiet = scene.diffs.filter(function (item) { return !item.obvious; });
      var pool = params.subtle ? Tudi.ui.shuffle(quiet).concat(Tudi.ui.shuffle(obvious)) : Tudi.ui.shuffle(obvious);
      var picked = pool.slice(0, params.count || 3);
      var changed = {};
      picked.forEach(function (item) { changed[item.id] = true; });
      var found = {};
      var foundCount = 0;
      var wrong = 0;
      var done = false;
      var locked = false;
      var total = picked.length;
      var countEl = Tudi.ui.el('p', { class: 'spot-count', 'aria-live': 'polite', text: '0 / ' + total });
      var missEl = Tudi.ui.el('p', { class: 'spot-misses', 'aria-live': 'polite', text: 'Misses 0' });
      var top = Tudi.ui.el('div', { class: 'spot-stage', 'aria-label': 'Top picture' });
      var bottom = Tudi.ui.el('div', { class: 'spot-stage', 'aria-label': 'Bottom picture' });
      var timer = ctx.countUp ? ctx.countUp(params.seconds || 40) : null;

      function paint() {
        top.innerHTML = sceneSvg(scene, changed, found, !!params.subtle, 'spot-a', false);
        bottom.innerHTML = sceneSvg(scene, changed, found, !!params.subtle, 'spot-b', true);
        countEl.textContent = foundCount + ' / ' + total;
      }

      function finish() {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        var ratio = total ? foundCount / total : 0;
        var left = ratio > 0 && timer ? timer.fractionLeft() : 0;
        var accuracy = Math.max(0, Math.min(700, Math.round(700 * ratio - wrong * 90)));
        var speed = Math.round(Math.min(300, 300 * ratio * left * left));
        var pack = Tudi.score.pack(accuracy, speed);
        pack.timeMs = timer && timer.elapsed ? timer.elapsed() : 0;
        setTimeout(function () { ctx.onFinish(pack); }, 380);
      }

      function tap(stage, event) {
        if (done || locked) return;
        var svg = stage.querySelector('svg');
        if (!svg) return;
        var point = svgPoint(svg, event);
        if (!point) return;
        event.preventDefault();
        var inside = point.x >= 0 && point.y >= 0 && point.x <= 360 && point.y <= 168;
        var hit = null;
        if (inside) {
          for (var i = 0; i < picked.length; i++) {
            var box = picked[i].box;
            if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h) {
              hit = picked[i];
              break;
            }
          }
        }
        if (hit && found[hit.id]) return;
        if (hit) {
          found[hit.id] = true;
          foundCount += 1;
          Tudi.audio.play('ok');
          paint();
          if (foundCount >= total) finish();
          return;
        }
        wrong += 1;
        missEl.textContent = 'Misses ' + wrong;
        locked = true;
        stage.classList.add('is-shake');
        top.classList.add('is-locked');
        bottom.classList.add('is-locked');
        Tudi.audio.play('bad');
        showPenalty(stage, event);
        setTimeout(function () {
          locked = false;
          stage.classList.remove('is-shake');
          top.classList.remove('is-locked');
          bottom.classList.remove('is-locked');
        }, 350);
      }

      top.addEventListener('pointerdown', function (event) { tap(top, event); });
      bottom.addEventListener('pointerdown', function (event) { tap(bottom, event); });
      paint();
      container.appendChild(Tudi.ui.el('div', { class: 'spot-game' }, [
        Tudi.ui.el('div', { class: 'spot-hud' }, [
          Tudi.ui.el('p', { class: 'spot-name', text: scene.name }),
          missEl,
          countEl
        ]),
        Tudi.ui.el('div', { class: 'spot-pair' }, [top, bottom])
      ]));

      return function () {
        done = true;
        if (timer) timer.stop();
      };
    }
  });
})(window.Tudi = window.Tudi || {});
