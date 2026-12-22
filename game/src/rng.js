// Deterministic RNG so races, item rolls and screenshots repeat exactly.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.makeRng = function (seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  FG.hash2 = function (a, b) {
    var h = Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
})(typeof window !== 'undefined' ? window : globalThis);
