// Kart-kart contact: a friendly shove and a little speed swap, no spin-outs.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.resolveCollisions = function (state) {
    var rs = state.racers;
    for (var i = 0; i < rs.length; i++) {
      for (var j = i + 1; j < rs.length; j++) {
        var a = rs[i], b = rs[j];
        var dd = a.dist - b.dist, dx = a.x - b.x;
        if (Math.abs(dd) < 0.85 && Math.abs(dx) < 0.48 &&
            a.surface === b.surface) {
          var push = (0.48 - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1);
          if (a.fx.shield <= 0) a.x += push;
          if (b.fx.shield <= 0) b.x -= push;
          var avg = (a.speed + b.speed) / 2;
          var heavyA = a.kartIdx === 2 ? 0.25 : 0.5; // Ribbon Ox barges
          a.speed = FG.lerp(a.speed, avg, heavyA);
          b.speed = FG.lerp(b.speed, avg, 1 - heavyA);
          if (a.fx.star > 0 && b.fx.shield <= 0) b.fx.slow = Math.max(b.fx.slow, 0.8);
          if (b.fx.star > 0 && a.fx.shield <= 0) a.fx.slow = Math.max(a.fx.slow, 0.8);
          state.events.push({ type: 'bump', who: a.name, other: b.name, t: state.raceTime });
        }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
