// Circuit atlas: 8 map cards with vignettes, fold diagrams and counts.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawAtlas = function (ctx, state, t) {
    FG.screenBackdrop(ctx, state, t);
    FG.txtShadow(ctx, 'CIRCUIT ATLAS \u2014 8 FOLDING RIBBONS', 640, 52, 42,
      '#ffc93c', 'center', 900);
    FG.CIRCUITS.forEach(function (c, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 36 + col * 308, y = 92 + row * 300, w = 284, h = 276;
      var sel = i === state.circuitIdx;
      FG.box(ctx, x, y, w, h, 18, 'rgba(8,19,31,0.88)', sel ? '#ffc93c' : c.accent, sel ? 4 : 2);
      // Vignette: sky, sun, landmark silhouette, ribbon strip.
      ctx.save();
      FG.rr(ctx, x + 10, y + 10, w - 20, 118, 12); ctx.clip();
      ctx.fillStyle = FG.vgrad(ctx, y, y + 130, c.sky[0], c.sky[1]);
      ctx.fillRect(x + 10, y + 10, w - 20, 118);
      FG.circle(ctx, x + w - 58, y + 52, 26, c.horizon);
      ctx.fillStyle = c.ground[0]; ctx.fillRect(x + 10, y + 92, w - 20, 38);
      ctx.beginPath();
      for (var px = 0; px <= w - 20; px += 16) {
        var py = y + 108 + Math.sin(px / 42 + i * 2) * 12;
        if (px === 0) ctx.moveTo(x + 10 + px, py); else ctx.lineTo(x + 10 + px, py);
      }
      ctx.strokeStyle = c.road[1]; ctx.lineWidth = 15; ctx.stroke();
      ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.stroke();
      ctx.setLineDash([]);
      FG.drawProp(ctx, c.prop, x + 46, y + 122, 54, t, i);
      FG.drawProp(ctx, c.prop, x + w - 110, y + 126, 40, t, i + 3);
      ctx.restore();
      FG.txt(ctx, c.name, x + 16, y + 152, 24, '#fff3d6', 'left', 900);
      FG.txt(ctx, 'fold ' + (c.foldDir < 0 ? 'left wall up' : 'right wall up') +
        ' \u00b7 ' + c.length + ' segments', x + 16, y + 180, 15, '#9fc3d8', 'left', 700);
      // Mini outline with gold fold zones.
      var track = FG.buildTrack(i, state.layoutIdx);
      var pts = FG.trackOutline(track);
      var ox = x + 18, oy = y + 198, ow = 132, oh = 60;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(function (p, pi) {
        var mx = ox + p.nx * ow, my = oy + p.ny * oh;
        if (pi === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
      });
      ctx.closePath(); ctx.strokeStyle = 'rgba(226,232,240,0.9)'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 4.5;
      for (var pi2 = 0; pi2 < pts.length; pi2++) {
        if (!pts[pi2].fold) continue;
        var q = pts[(pi2 + 1) % pts.length];
        ctx.beginPath();
        ctx.moveTo(ox + pts[pi2].nx * ow, oy + pts[pi2].ny * oh);
        ctx.lineTo(ox + q.nx * ow, oy + q.ny * oh); ctx.stroke();
      }
      // Fold diagram: floor -> wall -> ceiling glyphs.
      FG.txt(ctx, 'FLOOR > WALL', x + w - 16, y + 208, 14, c.accent, 'right', 900);
      FG.txt(ctx, '> CEILING', x + w - 16, y + 230, 14, c.accent, 'right', 900);
      FG.txt(ctx, '12 medals here', x + w - 16, y + 254, 14, '#9fc3d8', 'right', 700);
      if (sel) FG.txt(ctx, 'SELECTED', x + w - 16, y + 152, 15, '#ffc93c', 'right', 900);
    });
    FG.txtShadow(ctx, 'Gold on each outline = where Vex folds the ribbon \u00b7 M / Esc back',
      640, 724, 19, '#e9d5ff', 'center', 800);
    FG.drawCountStrip(ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
