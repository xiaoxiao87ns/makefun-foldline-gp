// Championship points and the visible score arithmetic.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.POINTS = [25, 18, 15, 12, 10, 8, 6, 4];
  FG.resultsTable = function (state) {
    return FG.positions(state).map(function (r, i) {
      return { pos: i + 1, name: r.name, color: r.color, isPlayer: r.isPlayer,
        time: r.finishTime, bestLap: r.bestLap, score: r.score,
        points: FG.POINTS[i] || 0, under: r.underCount, top: r.topCount };
    });
  };
  FG.scoreLines = function (state) {
    var p = state.racers[0], pos = FG.playerPos(state);
    return [
      'Fold under x' + p.underCount + '  +' + (p.underCount * FG.CONFIG.score.under),
      'Stay on top x' + p.topCount + '  +' + (p.topCount * FG.CONFIG.score.top),
      'Drift boosts x' + p.driftBoosts + '  +' + (p.driftBoosts * FG.CONFIG.score.driftBoost),
      'Surface flips x' + p.flipCount + '  +' + (p.flipCount * FG.CONFIG.score.flip),
      'Laps x' + p.lapTimes.length + '  +' + (p.lapTimes.length * FG.CONFIG.score.lap),
      'Finish P' + pos + '  ' + (FG.POINTS[pos - 1] || 0) + ' pts',
      'TOTAL SCORE  ' + p.score
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
