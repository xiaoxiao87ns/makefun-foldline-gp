// Pseudo-3D folded ribbon: segment projection, banking fold walls, the
// overhead ceiling ribbon, fold gates, item rows, props and rival karts.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  var HORIZON = 332, DRAW = 74;
  FG.HORIZON = HORIZON;
  // Project points ahead of the player. Returns array near->far.
  FG.projectRoad = function (state) {
    var p = state.racers[0], track = state.track;
    var base = Math.floor(p.dist), frac = p.dist - base;
    var pts = [], x = 0, dx = -(FG.segmentAt(track, p.dist).curve) * frac * 1.6;
    for (var n = 0; n < DRAW; n++) {
      var seg = track.segments[((base + n) % track.length + track.length) % track.length];
      var z = n + 1 - frac;
      var denom = 1 + z * 0.30;
      var scale = 1 / denom;
      var y = HORIZON + 468 * scale - seg.hill * 26 * scale;
      var half = 600 * scale;
      var cx = 640 + x - p.x * half * 0.92;
      pts.push({ seg: seg, z: z, scale: scale, x: cx, y: y, half: half,
        bank: seg.bank, fold: seg.fold });
      x += dx;
      dx += seg.curve * 3.4 * scale;
    }
    return pts;
  };
  FG.drawRoad = function (ctx, state, t) {
    var c = FG.CIRCUITS[state.circuitIdx], p = state.racers[0];
    // Ground fills everything below the horizon first.
    ctx.fillStyle = FG.vgrad(ctx, HORIZON, 800, c.ground[1], c.ground[0]);
    ctx.fillRect(0, HORIZON, 1280, 800 - HORIZON);
    var pts = FG.projectRoad(state);
    // Far to near so nearer ribbon overlaps correctly.
    for (var i = pts.length - 2; i >= 0; i--) {
      var a = pts[i], b = pts[i + 1];
      if (b.y >= a.y && i > 2) continue;
      var band = Math.floor(a.seg.index / 3) % 2 === 0;
      // Ground band stripes for speed sensation.
      ctx.fillStyle = band ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, b.y, 1280, a.y - b.y + 1);
      // Fold wall: the ribbon's edge rises into a rideable wall.
      if (a.fold > 0.03) {
        var dir = c.foldDir;
        var wallH_a = Math.min(a.half, 190) * 0.95 * a.fold, wallH_b = Math.min(b.half, 190) * 0.95 * b.fold;
        var ax = a.x + dir * a.half, bx = b.x + dir * b.half;
        var wallGrad = ctx.createLinearGradient(ax, a.y, ax, a.y - wallH_a);
        wallGrad.addColorStop(0, band ? '#b45309' : '#92400e');
        wallGrad.addColorStop(1, '#ffc93c');
        FG.poly(ctx, [[ax, a.y], [bx, b.y], [bx - dir * b.half * 0.18, b.y - wallH_b],
          [ax - dir * a.half * 0.18, a.y - wallH_a]], wallGrad);
        // Ceiling ribbon overhead: the underside ceiling riders hang from.
        var ceilA = a.y - Math.min(a.half, 200) * 1.25 * a.fold - 26 * a.scale;
        var ceilB = b.y - Math.min(b.half, 200) * 1.25 * b.fold - 26 * b.scale;
        FG.poly(ctx, [[a.x - a.half * 0.88, ceilA], [b.x - b.half * 0.88, ceilB],
          [b.x + b.half * 0.88, ceilB], [a.x + a.half * 0.88, ceilA]],
          band ? 'rgba(146,64,14,0.88)' : 'rgba(180,83,9,0.88)');
        ctx.strokeStyle = 'rgba(255,201,60,0.8)';
        ctx.lineWidth = Math.max(1, 5 * a.scale);
        ctx.beginPath();
        ctx.moveTo(a.x - a.half * 0.88, ceilA); ctx.lineTo(a.x + a.half * 0.88, ceilA);
        ctx.stroke();
      }
      // Rumble edges then road surface.
      var rumA = a.half * 1.14, rumB = b.half * 1.14;
      FG.poly(ctx, [[a.x - rumA, a.y], [b.x - rumB, b.y], [b.x + rumB, b.y], [a.x + rumA, a.y]],
        band ? c.edge : '#e11d48');
      FG.poly(ctx, [[a.x - a.half, a.y], [b.x - b.half, b.y], [b.x + b.half, b.y],
        [a.x + a.half, a.y]], band ? c.road[0] : c.road[1]);
      // Lane dashes.
      if (Math.floor(a.seg.index / 2) % 2 === 0) {
        [-0.34, 0.34].forEach(function (lane) {
          FG.poly(ctx, [[a.x + lane * a.half - 3 * a.scale, a.y],
            [b.x + lane * b.half - 3 * b.scale, b.y],
            [b.x + lane * b.half + 3 * b.scale, b.y],
            [a.x + lane * a.half + 3 * a.scale, a.y]], 'rgba(255,243,214,0.75)');
        });
      }
      // Start/finish checker.
      if (a.seg.index === 0) {
        for (var s = 0; s < 8; s++) {
          var x0 = a.x - a.half + (s / 8) * a.half * 2;
          var x1 = a.x - a.half + ((s + 1) / 8) * a.half * 2;
          var bx0 = b.x - b.half + (s / 8) * b.half * 2;
          var bx1 = b.x - b.half + ((s + 1) / 8) * b.half * 2;
          FG.poly(ctx, [[x0, a.y], [bx0, b.y], [bx1, b.y], [x1, a.y]],
            s % 2 ? '#0f172a' : '#fff3d6');
        }
      }
    }
    // Props, item boxes, gates and hazards: far to near.
    for (var j = pts.length - 1; j >= 0; j--) {
      var pt = pts[j];
      if (pt.seg.prop && pt.z > 3.5 && pt.scale > 0.03) {
        var px = pt.x + pt.seg.propSide * pt.half * 1.95;
        FG.drawProp(ctx, pt.seg.prop, px, pt.y, Math.min(pt.half * 0.62, 118) * pt.seg.propScale, t, pt.seg.index);
      }
      if (pt.seg.itemRow) {
        [-0.55, 0, 0.55].forEach(function (lane) {
          FG.drawItemBox(ctx, pt.x + lane * pt.half, pt.y - pt.half * 0.34,
            Math.max(6, Math.min(pt.half * 0.30, 74)), t);
        });
      }
      if (pt.seg.gate) FG.drawFoldGate(ctx, pt, t);
    }
    state.hazards.forEach(function (h) {
      var rel = h.dist - p.dist;
      if (rel > 0 && rel < DRAW - 2) {
        var hp = pts[Math.floor(rel)];
        if (hp) FG.ellipse(ctx, hp.x + h.x * hp.half, hp.y - 2,
          hp.half * 0.34, hp.half * 0.10, h.kind === 'ink' ? 'rgba(15,23,42,0.9)' : 'rgba(163,230,53,0.85)');
      }
    });
    // Rival karts ahead (and just behind, peeking at the edges).
    var rivals = state.racers.slice(1).map(function (r) {
      return { r: r, rel: r.dist - p.dist };
    }).filter(function (o) { return o.rel > 0.8 && o.rel < DRAW - 4; })
      .sort(function (a, b) { return b.rel - a.rel; });
    rivals.forEach(function (o) {
      var idx = FG.clamp(Math.floor(o.rel), 0, pts.length - 1);
      var pt = pts[idx];
      var kw = FG.clamp(pt.half * 0.95, 26, 250);
      var kx = pt.x + o.r.x * pt.half;
      var ky = pt.y;
      if (o.r.surface === 'ceiling' && pt.fold > 0.1) {
        ky = pt.y - Math.min(pt.half, 200) * 1.25 * pt.fold - 26 * pt.scale + kw * 0.62;
        o.r.tiltOverride = Math.PI + (o.r.tilt || 0) * 0.4;
      } else o.r.tiltOverride = null;
      FG.drawKart(ctx, kx, ky, kw, o.r, t);
      o.r.tiltOverride = null;
      if (kw > 95) FG.drawNamePlate(ctx, kx, ky - kw * 0.92, o.r, kw / 220);
    });
    // Drift sparks behind the player.
    if (p.drifting) {
      for (var s2 = 0; s2 < 14; s2++) {
        var sx = 640 + (FG.hash2(s2, Math.floor(t * 24)) - 0.5) * 340;
        var sy = 712 + FG.hash2(Math.floor(t * 24), s2) * 40;
        FG.circle(ctx, sx, sy, 2.5 + FG.hash2(s2, 3) * 3.5,
          s2 % 3 ? '#ffc93c' : '#7ef0c9');
      }
    }
  };
  // The fold gate arch: gold UNDER lane left, teal TOP lane right.
  FG.drawFoldGate = function (ctx, pt, t) {
    var half = pt.half, x = pt.x, y = pt.y;
    var topY = y - half * 1.5;
    var postW = Math.max(3, half * 0.09);
    var pulse = 0.75 + 0.25 * Math.sin(t * 5);
    // Gold under-arch (left half) and teal top-arch (right half).
    ctx.fillStyle = '#ffc93c';
    ctx.fillRect(x - half - postW / 2, topY, postW, y - topY);
    ctx.fillRect(x - postW / 2, topY, postW, y - topY);
    ctx.fillStyle = '#19d3c5';
    ctx.fillRect(x + half - postW / 2, topY, postW, y - topY);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffc93c'; ctx.fillRect(x - half, topY - postW * 0.7, half, postW * 1.4);
    ctx.fillStyle = '#19d3c5'; ctx.fillRect(x, topY - postW * 0.7, half, postW * 1.4);
    ctx.globalAlpha = 1;
    if (half > 70) {
      FG.txtShadow(ctx, '1 UNDER', x - half / 2, topY - postW * 1.9,
        Math.min(30, half * 0.20), '#ffc93c', 'center', 900);
      FG.txtShadow(ctx, '2 TOP', x + half / 2, topY - postW * 1.9,
        Math.min(30, half * 0.20), '#19d3c5', 'center', 900);
    }
    // Lane tint on the road through the gate.
    FG.poly(ctx, [[x - half, y], [x, y], [x, y - half * 0.16], [x - half * 0.92, y - half * 0.16]],
      'rgba(255,201,60,0.30)');
    FG.poly(ctx, [[x, y], [x + half, y], [x + half * 0.92, y - half * 0.16], [x, y - half * 0.16]],
      'rgba(25,211,197,0.30)');
  };
})(typeof window !== 'undefined' ? window : globalThis);
