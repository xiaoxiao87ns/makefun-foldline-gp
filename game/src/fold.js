// The fold itself: Marshal Vex telegraphs, the ribbon banks, gravity pulls
// sideways, and ceiling riders hang under the folded ribbon.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  // Lateral gravity acceleration from bank angle and surface.
  FG.foldGravity = function (bank, surface, layoutIdx) {
    var g = FG.FOLD_LAYOUTS[layoutIdx || 0].gravity;
    var pull = bank * 1.15 * g; // downhill toward the low wall
    if (surface === 'ceiling') pull = -bank * 0.55 * g; // hanging: pull reverses, gentler
    return pull;
  };
  FG.nextGate = function (state, racer) {
    var len = state.track.length, lapBase = Math.floor(racer.dist / len) * len;
    var gates = state.track.gateSegs;
    for (var lap = 0; lap < 2; lap++) {
      for (var i = 0; i < gates.length; i++) {
        var at = lapBase + lap * len + gates[i];
        if (at > racer.dist) return { at: at, index: i, away: at - racer.dist };
      }
    }
    return null;
  };
  FG.vexIntent = function (state) {
    var p = state.racers[0], gate = FG.nextGate(state, p);
    var c = FG.CIRCUITS[state.circuitIdx];
    var wall = c.foldDir < 0 ? 'LEFT WALL UP' : 'RIGHT WALL UP';
    if (!gate) return 'VEX IS WATCHING THE RIBBON';
    if (gate.away < 20) return 'VEX WILL FOLD THE NEXT STRAIGHT \u2014 ' + wall;
    if (gate.away < 60) return 'VEX IS MEASURING THE NEXT FOLD \u2014 ' + wall;
    return 'VEX RIDES AHEAD \u2014 ' + wall + ' NEXT';
  };
  // The numbered OR card. Both routes are good; neither punishes.
  FG.choiceCard = function () {
    return [
      { n: 1, route: 'under', title: 'FOLD UNDER', bonus: FG.CONFIG.score.under, color: '#ffc93c',
        lines: ['ceiling shortcut', 'gravity boost, skip 2 corners', 'no item row'] },
      { n: 2, route: 'top', title: 'STAY ON TOP', bonus: FG.CONFIG.score.top, color: '#19d3c5',
        lines: ['item row x3', 'drift charge kept +30', 'longer, safer line'] }
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
