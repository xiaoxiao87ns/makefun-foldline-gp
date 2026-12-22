// Race state: grid of 8 from the 24-racer roster, countdown, laps, results.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.DIFFICULTY = [
    { name: 'Sunday Fold', cpu: 0.90 }, { name: 'Grand Prix', cpu: 0.97 },
    { name: 'Vex Mode', cpu: 1.03 }
  ];
  function makeRacer(rosterIdx, kartIdx, isPlayer, gridSlot) {
    var r = FG.RACERS[rosterIdx];
    return {
      rosterIdx: rosterIdx, name: r.name, color: r.color, number: r.number,
      skill: r.skill, kartIdx: kartIdx, isPlayer: !!isPlayer,
      dist: -gridSlot * 2.2, x: (gridSlot % 2 === 0 ? -0.45 : 0.45),
      speed: 0, surface: 'floor', charge: 0, item: null,
      fx: { boost: 0, shield: 0, slow: 0, ink: 0, tow: 0, hop: 0, kite: 0,
        flame: 0, bubble: 0, star: 0, gust: 0, flipAnim: 0, towTarget: null },
      score: 0, lap: 1, lapStart: 0, lapTimes: [], bestLap: null,
      finished: false, finishTime: null, driftBoosts: 0, itemsUsed: 0,
      underCount: 0, topCount: 0, flipCount: 0, wallScrapes: 0,
      scrapesThisLap: 0, cleanLap: false, tilt: 0, steerVis: 0,
      pendingRoute: null, gatesDone: {}, itemTimer: 2 + gridSlot,
      phase: gridSlot * 1.7, lastRoute: null, tiltOverride: null
    };
  }
  FG.newGame = function (opts) {
    opts = opts || {};
    var state = {
      phase: 'title', circuitIdx: opts.circuitIdx || 0,
      kartIdx: opts.kartIdx || 0, difficulty: opts.difficulty == null ? 1 : opts.difficulty,
      weatherIdx: opts.weatherIdx || 0, layoutIdx: opts.layoutIdx || 0,
      seed: opts.seed || 20261223, paused: false, muted: false,
      message: '', events: [], hazards: [], particles: [],
      countdown: 3.2, raceTime: 0, choiceOpen: false, help: false,
      medalsEarned: 0, cupIndex: 0, menuRow: 0
    };
    FG.setupRace(state);
    return state;
  };
  FG.setupRace = function (state) {
    state.rng = FG.makeRng(state.seed + state.circuitIdx * 131 + state.layoutIdx * 17);
    state.track = FG.buildTrack(state.circuitIdx, state.layoutIdx);
    state.outline = FG.trackOutline(state.track);
    state.hazards = []; state.events = []; state.particles = [];
    state.countdown = 3.2; state.raceTime = 0; state.choiceOpen = false;
    // Player plus 7 CPU: Vex always on the grid, the rest rotate by circuit.
    var cpuIdx = [0];
    for (var i = 0; cpuIdx.length < 7; i++) {
      var cand = 1 + ((state.circuitIdx * 5 + i * 3) % 23);
      if (cpuIdx.indexOf(cand) < 0) cpuIdx.push(cand);
    }
    state.racers = [makeRacer(3, state.kartIdx, true, 5)]; // you, as Mira Sol's slot
    state.racers[0].name = 'You';
    cpuIdx.forEach(function (ri, i) {
      var slot = i < 5 ? i : i + 1;
      state.racers.push(makeRacer(ri, (ri + state.circuitIdx) % 4, false, slot));
    });
    state.message = FG.CIRCUITS[state.circuitIdx].name + ' \u2014 ' +
      FG.WEATHER[state.weatherIdx].name + ', ' + FG.FOLD_LAYOUTS[state.layoutIdx].name;
    return state;
  };
  FG.startRace = function (state) {
    FG.setupRace(state);
    state.phase = 'race';
    return state;
  };
  FG.positions = function (state) {
    return state.racers.slice().sort(function (a, b) {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.dist - a.dist;
    });
  };
  FG.playerPos = function (state) {
    return FG.positions(state).indexOf(state.racers[0]) + 1;
  };
  FG.lapOf = function (state, racer) {
    return FG.clamp(Math.floor(Math.max(0, racer.dist) / state.track.length) + 1, 1, FG.CONFIG.laps);
  };
})(typeof window !== 'undefined' ? window : globalThis);
