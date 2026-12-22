// Kart physics: throttle, steering, drift charge, fold gravity, walls.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.stepRacer = function (state, r, input, dt) {
    var kart = FG.KARTS[r.kartIdx], weather = FG.WEATHER[state.weatherIdx];
    var seg = FG.segmentAt(state.track, r.dist);
    var top = kart.top * weather.top;
    if (!r.isPlayer) top *= FG.DIFFICULTY[state.difficulty].cpu * (0.94 + r.skill * 0.08);
    if (r.fx.boost > 0) top *= 1.28;
    if (r.fx.slow > 0) top *= 0.62;
    if (r.fx.ink > 0) top *= 0.85;
    if (r.surface === 'ceiling' && seg.fold > 0.2) top *= 1.07; // gravity helps overhead

    if (input.throttle) r.speed += kart.accel * dt * (r.speed < 0 ? 2.2 : 1);
    else if (input.brake) r.speed -= (r.speed > 0.5 ? 16 : 6) * dt;
    else r.speed -= 2.2 * dt * Math.sign(r.speed);
    if (r.fx.tow > 0) r.speed += 5.5 * dt;
    r.speed = FG.clamp(r.speed, -4.5, top);
    if (!input.throttle && r.speed > top) r.speed = Math.max(top, r.speed - 9 * dt);

    // Steering, curve push, and the fold's sideways gravity.
    var grip = kart.grip * weather.grip * (r.fx.ink > 0 ? 0.55 : 1);
    var steerPower = 2.05 * grip * FG.clamp(Math.abs(r.speed) / 9, 0.25, 1);
    var drifting = input.drift && Math.abs(input.steer) > 0.2 && r.speed > 7;
    if (drifting) steerPower *= 1.45;
    r.x += input.steer * steerPower * dt * Math.sign(r.speed || 1);
    r.x -= seg.curve * 0.16 * dt * (r.speed / 14); // centrifugal drift out
    r.x += FG.foldGravity(seg.bank, r.surface, state.layoutIdx) * dt * 0.55;
    r.steerVis = FG.lerp(r.steerVis, input.steer, Math.min(1, dt * 8));
    r.tilt = FG.lerp(r.tilt, seg.bank * 0.5 + (drifting ? input.steer * 0.28 : input.steer * 0.07),
      Math.min(1, dt * 6));

    // Drift builds fold charge; releasing a full drift boosts.
    if (drifting) {
      r.charge = Math.min(100, r.charge + dt * 34 * kart.drift);
      r.drifting = true;
    } else {
      if (r.drifting && r.charge >= 40) {
        r.fx.boost = Math.max(r.fx.boost, 0.6 + r.charge / 90);
        r.driftBoosts++;
        r.score += FG.CONFIG.score.driftBoost;
        r.charge = Math.max(0, r.charge - 40);
        if (r.isPlayer) state.message = 'DRIFT BOOST +' + FG.CONFIG.score.driftBoost;
      }
      r.drifting = false;
    }

    // Walls bounce gently. No harsh penalty, ever.
    if (r.x > 1.55 || r.x < -1.55) {
      r.x = FG.clamp(r.x, -1.55, 1.55);
      if (Math.abs(r.speed) > 6) {
        r.wallScrapes++; r.scrapesThisLap++;
        state.events.push({ type: 'wall', who: r.name, t: state.raceTime });
      }
      r.speed *= 0.86;
    }

    var prevDist = r.dist;
    r.dist += r.speed * dt;

    // Item rows: crossing one with empty hands fills them.
    var segIdx = Math.floor(r.dist);
    if (segIdx !== Math.floor(prevDist) && FG.segmentAt(state.track, r.dist).itemRow && !r.item) {
      FG.giveItem(state, r);
      if (r.isPlayer) state.message = 'Item: ' + FG.itemById(r.item).name + ' (Space)';
    }
    // Hazards left by ink and glue.
    state.hazards.forEach(function (h) {
      if (h.owner !== r.name && Math.abs(r.dist - h.dist) < 0.8 && Math.abs(r.x - h.x) < 0.5 &&
          r.fx.shield <= 0 && !h.hit) {
        h.hit = true;
        if (h.kind === 'ink') r.fx.ink = 2.2; else r.fx.slow = Math.max(r.fx.slow, 1.4);
        state.events.push({ type: 'hazard', kind: h.kind, who: r.name, t: state.raceTime });
      }
    });

    // Fold gates: crossing one takes the chosen (or steered-into) route.
    var len = state.track.length;
    state.track.gateSegs.forEach(function (g, gi) {
      var lapBase = Math.floor(Math.max(0, prevDist) / len) * len;
      [lapBase + g, lapBase + len + g].forEach(function (at) {
        var key = at;
        if (prevDist < at && r.dist >= at && !r.gatesDone[key]) {
          r.gatesDone[key] = true;
          var route = r.pendingRoute || (r.x < 0 ? 'under' : 'top');
          r.pendingRoute = null;
          FG.chooseRoute(state, r, route);
        }
      });
      void gi;
    });
    // Ceiling ends where the fold flattens out.
    if (r.surface === 'ceiling' && seg.fold < 0.05 && r.fx.boost <= 0 && r.speed > 0) {
      // stay up while charge remains; gravity settles you back gently
      if (r.charge <= 0) r.surface = 'floor';
      else r.charge = Math.max(0, r.charge - dt * 6);
    }

    // Laps and finish.
    var newLap = FG.lapOf(state, r);
    if (newLap > r.lap && !r.finished) {
      var lapTime = state.raceTime - r.lapStart;
      r.lapTimes.push(lapTime);
      if (r.bestLap == null || lapTime < r.bestLap) r.bestLap = lapTime;
      if (r.scrapesThisLap === 0) r.cleanLap = true;
      r.scrapesThisLap = 0;
      r.lapStart = state.raceTime;
      r.lap = newLap;
      r.score += FG.CONFIG.score.lap;
      if (r.isPlayer) state.message = 'Lap ' + newLap + '/' + FG.CONFIG.laps +
        ' \u2014 ' + FG.fmtTime(lapTime);
    }
    if (!r.finished && r.dist >= len * FG.CONFIG.laps) {
      r.finished = true;
      r.finishTime = state.raceTime;
      var lapTime2 = state.raceTime - r.lapStart;
      r.lapTimes.push(lapTime2);
      if (r.bestLap == null || lapTime2 < r.bestLap) r.bestLap = lapTime2;
      if (r.scrapesThisLap === 0) r.cleanLap = true;
    }
    // Effect timers.
    Object.keys(r.fx).forEach(function (k) {
      if (typeof r.fx[k] === 'number' && r.fx[k] > 0) r.fx[k] = Math.max(0, r.fx[k] - dt);
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
