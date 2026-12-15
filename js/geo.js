(function (Tudi) {
  'use strict';

  // Albers fit for assets/maps/us.svg. Keep these numbers in sync with that file
  // (they were produced by the same projection when the map was drawn).
  var PHI1 = 29.5 * Math.PI / 180;
  var PHI2 = 45.5 * Math.PI / 180;
  var LON0 = -96 * Math.PI / 180;
  var LAT0 = 37.5 * Math.PI / 180;
  var n = (Math.sin(PHI1) + Math.sin(PHI2)) / 2;
  var C = Math.cos(PHI1) * Math.cos(PHI1) + 2 * n * Math.sin(PHI1);
  var rho0 = Math.sqrt(C - 2 * n * Math.sin(LAT0)) / n;
  var minX = -0.3690416114000689;
  var maxX = 0.35332215749426477;
  var minY = -0.20390123485681122;
  var maxY = 0.24496259521331165;
  var padFrac = 0.045;
  var spanX = maxX - minX;
  var spanY = maxY - minY;
  var padX = spanX * padFrac;
  var padY = spanY * padFrac;
  var worldW = spanX + 2 * padX;
  var worldH = spanY + 2 * padY;

  function project(lon, lat) {
    var phi = lat * Math.PI / 180;
    var theta = n * (lon * Math.PI / 180 - LON0);
    var rho = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(phi))) / n;
    return {
      x: rho * Math.sin(theta),
      y: rho0 - rho * Math.cos(theta)
    };
  }

  function unproject(x, y) {
    var rho = Math.hypot(x, rho0 - y);
    var theta = Math.atan2(x, rho0 - y);
    var inside = C - Math.pow(rho * n, 2);
    var phi = Math.asin(Math.max(-1, Math.min(1, inside / (2 * n))));
    return {
      lon: (LON0 + theta / n) * 180 / Math.PI,
      lat: phi * 180 / Math.PI
    };
  }

  function toFraction(lon, lat) {
    var p = project(lon, lat);
    return {
      x: (p.x - (minX - padX)) / worldW,
      y: ((maxY + padY) - p.y) / worldH
    };
  }

  function fromFraction(fx, fy) {
    var x = fx * worldW + (minX - padX);
    var y = (maxY + padY) - fy * worldH;
    return unproject(x, y);
  }

  function miles(lat1, lon1, lat2, lon2) {
    var R = 3958.7613;
    var r1 = lat1 * Math.PI / 180;
    var r2 = lat2 * Math.PI / 180;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLon = (lon2 - lon1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(r1) * Math.cos(r2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  Tudi.geo = {
    toFraction: toFraction,
    fromFraction: fromFraction,
    miles: miles,
    // viewBox of assets/maps/us.svg
    mapAspect: 1000 / 621.3819814872002
  };
})(window.Tudi = window.Tudi || {});
