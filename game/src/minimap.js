// Minimap: circuit outline with fold zones in gold and live racer dots.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawMinimap = function (ctx, state, x, y, w, h) {
    FG.box(ctx, x, y, w, h, 16, 'rgba(8,19,31,0.72)', 'rgba(255,201,60,0.55)', 2);
    FG.txt(ctx, FG.CIRCUITS[state.circuitIdx].name.toUpperCase(), x + w / 2, y + 17,
      13, '#9fc3d8', 'center', 800);
    var pad = 16, iw = w - pad * 2, ih = h - 46;
    var pts = state.outline;
    function mx(p) { return x + pad + p.nx * iw; }
    function my(p) { return y + 32 + p.ny * ih; }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(mx(p), my(p)); else ctx.lineTo(mx(p), my(p)); });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(226,232,240,0.9)'; ctx.lineWidth = 5; ctx.stroke();
    // Fold zones gold.
    ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 6;
    for (var i = 0; i < pts.length; i++) {
      if (!pts[i].fold) continue;
      var q = pts[(i + 1) % pts.length];
      ctx.beginPath(); ctx.moveTo(mx(pts[i]), my(pts[i])); ctx.lineTo(mx(q), my(q)); ctx.stroke();
    }
    // Gates.
    pts.forEach(function (p) { if (p.gate) FG.circle(ctx, mx(p), my(p), 4, '#19d3c5', '#fff', 1.5); });
    // Racers.
    state.racers.forEach(function (r) {
      var frac = ((r.dist % state.track.length) + state.track.length) % state.track.length /
        state.track.length;
      var idx = Math.floor(frac * pts.length) % pts.length;
      var p = pts[idx];
      if (r.isPlayer) {
        FG.circle(ctx, mx(p), my(p), 7, '#ffffff', '#ff5d5d', 3);
      } else {
        FG.circle(ctx, mx(p), my(p), r.name === 'Marshal Vex' ? 5.5 : 4,
          r.color, 'rgba(0,0,0,0.6)', 1.5);
      }
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
