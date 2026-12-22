// CPU drivers: racing line, wall avoidance, drift, items, mild rubber-band.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.cpuInput = function (state, r) {
    var ahead = FG.segmentAt(state.track, r.dist + 9);
    var target = FG.clamp(-ahead.curve * 0.22 + Math.sin(r.dist * 0.045 + r.phase) * 0.42,
      -1.05, 1.05);
    // Avoid the kart directly ahead by swinging to the open side.
    state.racers.forEach(function (o) {
      var gap = o.dist - r.dist;
      if (o !== r && gap > 0 && gap < 3.2 && Math.abs(o.x - r.x) < 0.5) {
        target = FG.clamp(o.x + (r.x >= o.x ? 0.75 : -0.75), -1.15, 1.15);
      }
    });
    // Pick a fold route early: behind = gamble under, ahead = top for items.
    var gate = FG.nextGate(state, r);
    if (gate && gate.away < 16 && !r.pendingRoute) {
      var pos = FG.positions(state).indexOf(r) + 1;
      r.pendingRoute = (pos >= 5 || state.rng() < 0.35) ? 'under' : 'top';
    }
    if (r.pendingRoute && gate && gate.away < 10) {
      target = r.pendingRoute === 'under' ? -0.85 : 0.85;
    }
    var steer = FG.clamp((target - r.x) * 1.7, -1, 1);
    var sharp = Math.abs(ahead.curve) > 2.1;
    var input = {
      steer: steer, throttle: true,
      brake: sharp && r.speed > 13.5 && r.skill < 0.93,
      drift: Math.abs(ahead.curve) > 1.5 && r.speed > 9,
      useItem: false, flip: false
    };
    // Rubber-band, mild: far behind gets a whisper, far ahead eases off.
    var player = state.racers[0], gapToPlayer = player.dist - r.dist;
    if (gapToPlayer > 55) r.fx.boost = Math.max(r.fx.boost, 0.4);
    if (gapToPlayer < -70) input.throttle = state.rng() > 0.25;
    // Use items on a timer; flip when charged and in a fold.
    r.itemTimer -= 1 / 30;
    if (r.item && r.itemTimer <= 0) { input.useItem = true; r.itemTimer = 3 + state.rng() * 5; }
    var seg = FG.segmentAt(state.track, r.dist);
    if (r.charge >= 80 && seg.fold > 0.4 && state.rng() < 0.01) input.flip = true;
    if (r.speed < 1 && state.countdown <= 0) input.throttle = true; // recover
    return input;
  };
  // Autopilot for the player seat: same brain, route alternates by lap.
  FG.autopilotInput = function (state) {
    var p = state.racers[0];
    var input = FG.cpuInput(state, p);
    var gate = FG.nextGate(state, p);
    if (gate && gate.away < 16) {
      // Alternate routes gate by gate so both are exercised every race.
      p.pendingRoute = ((p.underCount + p.topCount) % 2 === 0) ? 'under' : 'top';
    }
    if (p.charge >= 90 && FG.segmentAt(state.track, p.dist).fold > 0.4) input.flip = true;
    return input;
  };
})(typeof window !== 'undefined' ? window : globalThis);
