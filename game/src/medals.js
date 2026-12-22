// 96 medals: 8 circuits x 12 named checks, each check a real race fact.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.MEDAL_CHECKS = [
    'Finish the race', 'Podium finish', 'Win the race', 'Ride a ceiling shortcut',
    'Stay on top for the item row', 'Flip floor to ceiling', 'Drift boost x3',
    'Use 3 items', 'Beat Marshal Vex', 'No wall scrape for a lap',
    'Best lap under par', 'Score 900+ in the race'
  ];
  FG.medals = function () {
    var out = [];
    FG.CIRCUITS.forEach(function (c, ci) {
      FG.MEDAL_CHECKS.forEach(function (check, mi) {
        out.push({ circuit: ci, circuitName: c.name, check: check, id: ci * 12 + mi });
      });
    });
    return out;
  };
  // Which of the 12 checks a finished player race satisfies.
  FG.medalChecksMet = function (state) {
    var p = state.racers[0], pos = FG.positions(state).indexOf(p) + 1;
    var vex = null;
    state.racers.forEach(function (r) { if (r.name === 'Marshal Vex') vex = r; });
    var par = state.track.length / 13.5;
    return [
      !!p.finished, pos <= 3, pos === 1, p.underCount > 0, p.topCount > 0,
      p.flipCount > 0, p.driftBoosts >= 3, p.itemsUsed >= 3,
      !!(vex && p.dist > vex.dist), p.cleanLap, 
      p.bestLap != null && p.bestLap < par, p.score >= 900
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
