// Deterministic screenshot scenes (?shot=cover|atlas|garage|ledger).
// Each poses real game state mid-action so shots are honest renders.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.shotScene = function (name) {
    var state = FG.newGame({ circuitIdx: 0, kartIdx: 0, difficulty: 1,
      weatherIdx: 0, layoutIdx: 2, seed: 20261223 });
    if (name === 'atlas') { state.phase = 'atlas'; return state; }
    if (name === 'garage') { state.phase = 'garage'; return state; }
    if (name === 'ledger') {
      var done = FG.simulateRace(0, { seed: 20261223 });
      done.phase = 'ledger';
      done.ledgerMedals = 71;
      // Pose a proud podium order from the real simulated finish.
      return done;
    }
    // Cover: mid-race climax on lap 2, riding the folded wall toward the
    // gate, Vex and two rivals ahead, choice card up, HUD live.
    state.circuitIdx = 7; state.layoutIdx = 2; // Storm Coast, Long Ceiling
    FG.startRace(state);
    state.countdown = 0;
    var track = state.track;
    var gate = track.gateSegs[1];
    var p = state.racers[0];
    // Lap 2, 13 segments before the first fold gate of the lap.
    p.dist = track.length + gate - 16;
    p.x = 0.42; p.speed = 15.8; p.lap = 2; p.lapStart = 0;
    p.surface = 'ceiling'; p.charge = 68; p.item = 'rocket';
    p.score = 740; p.underCount = 1; p.topCount = 1; p.driftBoosts = 2;
    p.bestLap = 41.2; p.drifting = true;
    p.tiltOverride = 0.34; // mid-flip toward the right wall, big and readable
    p.steerVis = 0.7;
    p.fx.boost = 1.4; p.fx.flame = 1.4;
    state.raceTime = 83.4;
    state.choiceOpen = true;
    state.message = 'Vex is folding the straight!';
    // Rivals ahead: Vex leading the pack into the fold.
    var spots = [
      { i: 1, ahead: 12.5, x: 0.78, surface: 'floor' },   // Marshal Vex
      { i: 2, ahead: 7, x: -0.78, surface: 'floor' },
      { i: 3, ahead: -3.5, x: 0.62, surface: 'floor' },
      { i: 4, ahead: -4.5, x: -0.85, surface: 'floor' },
      { i: 5, ahead: -6, x: 0.4, surface: 'floor' },
      { i: 6, ahead: -11, x: -0.5, surface: 'floor' },
      { i: 7, ahead: -17, x: 0.1, surface: 'floor' }
    ];
    spots.forEach(function (s) {
      var r = state.racers[s.i];
      r.dist = p.dist + s.ahead;
      r.x = s.x; r.speed = 15.2; r.lap = 2; r.surface = s.surface;
      r.tilt = s.surface === 'ceiling' ? 0 : -0.18;
    });
    // Exactly two rivals ahead in distance terms: honest P3/8.
    return state;
  };
})(typeof window !== 'undefined' ? window : globalThis);
