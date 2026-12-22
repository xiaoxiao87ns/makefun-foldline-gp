// Race update loop and full-race simulation for tests.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.update = function (state, dt, playerInput) {
    if (state.phase !== 'race' || state.paused) return;
    if (state.countdown > 0) {
      state.countdown -= dt;
      return;
    }
    state.raceTime += dt;
    var p = state.racers[0];
    // Choice card opens as the player nears a fold gate.
    var gate = FG.nextGate(state, p);
    state.choiceOpen = !!(gate && gate.away < 20 && gate.away > 0.5 && !p.finished);
    if (playerInput.route && state.choiceOpen) p.pendingRoute = playerInput.route;
    if (playerInput.useItem && p.item) { FG.applyItem(state, p, p.item); p.item = null; }
    if (playerInput.flip) FG.flipSurface(state, p);
    FG.stepRacer(state, p, playerInput, dt);
    for (var i = 1; i < state.racers.length; i++) {
      var r = state.racers[i];
      var input = FG.cpuInput(state, r);
      if (input.useItem && r.item) { FG.applyItem(state, r, r.item); r.item = null; }
      if (input.flip) FG.flipSurface(state, r);
      FG.stepRacer(state, r, input, dt);
    }
    FG.resolveCollisions(state);
    // Particles drift and fade (visual only, capped).
    state.particles = state.particles.filter(function (pt) { return (pt.life -= dt) > 0; });
    if (p.drifting && state.particles.length < 90) {
      state.particles.push({ x: p.x, dist: p.dist, life: 0.5, kind: 'spark' });
    }
    if (p.finished && state.phase === 'race') {
      state.phase = 'results';
      state.medalsEarned = FG.medalChecksMet(state).filter(Boolean).length;
      state.racers.forEach(function (r) {
        Object.keys(r.fx).forEach(function (k) { if (typeof r.fx[k] === 'number') r.fx[k] = 0; });
      });
      state.message = 'Finished P' + FG.playerPos(state) + ' in ' + FG.fmtTime(p.finishTime);
    }
  };
  // Autopilot a whole race; returns the finished state (tests + ledger pose).
  FG.simulateRace = function (circuitIdx, opts) {
    opts = opts || {};
    var state = FG.newGame({ circuitIdx: circuitIdx, kartIdx: opts.kartIdx || 0,
      difficulty: opts.difficulty == null ? 1 : opts.difficulty,
      weatherIdx: opts.weatherIdx || 0, layoutIdx: opts.layoutIdx || 0,
      seed: opts.seed || 20261223 });
    FG.startRace(state);
    var dt = 1 / 30, guard = 0;
    while (state.phase === 'race' && guard < 30 * 240) {
      FG.update(state, dt, FG.autopilotInput(state));
      guard++;
    }
    state.simSeconds = guard * dt;
    return state;
  };
})(typeof window !== 'undefined' ? window : globalThis);
