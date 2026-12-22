// FOLDLINE GP configuration: canvas, counts, scoring arithmetic.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.CONFIG = {
    title: 'FOLDLINE GP',
    fullTitle: 'FOLDLINE GP: the track folds under you - ride the ceiling shortcut, or stay on top for the item row \u00b7 8 circuits \u00b7 24 racers \u00b7 12 items \u00b7 96 medals \u00b7 1,152 cups',
    width: 1280, height: 800, laps: 3, racersPerRace: 8,
    counts: { circuits: 8, racers: 24, items: 12, medals: 96, cups: 1152 },
    score: { under: 180, top: 90, driftBoost: 25, flip: 40, itemHit: 30, lap: 100 },
    colors: { ink: '#08131f', deep: '#0d2231', cream: '#fff3d6', gold: '#ffc93c',
      amber: '#ff9f1c', teal: '#19d3c5', coral: '#ff5d5d', muted: '#9fc3d8' }
  };
  FG.countStrip = function () {
    return '8 CIRCUITS \u00b7 24 RACERS \u00b7 12 ITEMS \u00b7 96 MEDALS \u00b7 1,152 CUPS';
  };
  FG.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  FG.lerp = function (a, b, t) { return a + (b - a) * t; };
  FG.fmtTime = function (s) {
    if (!isFinite(s) || s == null) return '--:--.-';
    var m = Math.floor(s / 60), sec = s - m * 60;
    return m + ':' + (sec < 10 ? '0' : '') + sec.toFixed(1);
  };
})(typeof window !== 'undefined' ? window : globalThis);
