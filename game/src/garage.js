// Garage: 4 karts large, the 12 named items, and the 24-racer roster.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawGarage = function (ctx, state, t) {
    FG.screenBackdrop(ctx, state, t);
    FG.txtShadow(ctx, 'GARAGE \u2014 4 KARTS \u00b7 12 ITEMS \u00b7 24 RACERS', 640, 48, 40,
      '#ffc93c', 'center', 900);
    FG.KARTS.forEach(function (kart, i) {
      var x = 30 + i * 312, y = 82, w = 292, h = 300;
      var sel = i === state.kartIdx;
      FG.box(ctx, x, y, w, h, 18, 'rgba(8,19,31,0.88)', sel ? '#ffc93c' : 'rgba(255,255,255,0.3)',
        sel ? 4 : 2);
      var demo = { kartIdx: i, color: kart.color, number: i + 1, isPlayer: true,
        speed: 12, phase: i * 1.7, steerVis: 0.4, tiltOverride: -0.14,
        fx: { boost: i === 2 ? 1 : 0, shield: i === 1 ? 1 : 0, star: 0, ink: 0, kite: 0, tow: 0, hop: 0, flame: 0, bubble: 0, flipAnim: 0 } };
      FG.drawKart(ctx, x + w / 2, y + 188, 202, demo, t);
      FG.txt(ctx, kart.name, x + w / 2, y + 224, 24, '#fff3d6', 'center', 900);
      var stats = [['TOP', kart.top / 18], ['ACCEL', kart.accel / 10],
        ['GRIP', kart.grip / 1.3], ['DRIFT', kart.drift / 1.45]];
      stats.forEach(function (s, si) {
        var sy = y + 244 + si * 13;
        FG.txt(ctx, s[0], x + 18, sy, 11, '#9fc3d8', 'left', 800);
        FG.box(ctx, x + 66, sy - 4, 150, 8, 4, 'rgba(255,255,255,0.15)', null);
        FG.box(ctx, x + 66, sy - 4, 150 * FG.clamp(s[1], 0, 1), 8, 4, kart.color, null);
      });
      if (sel) FG.txt(ctx, 'YOUR KART', x + 16, y + 22, 15, '#ffc93c', 'left', 900);
    });
    // 12 items grid.
    FG.txtShadow(ctx, 'THE 12 ITEMS', 640, 412, 26, '#19d3c5', 'center', 900);
    FG.ITEMS.forEach(function (item, i) {
      var col = i % 6, row = Math.floor(i / 6);
      var x = 40 + col * 204, y = 436 + row * 92, w = 188, h = 80;
      FG.box(ctx, x, y, w, h, 14, 'rgba(8,19,31,0.88)', item.color, 2);
      FG.box(ctx, x + 10, y + 12, 56, 56, 12, item.color, '#fff3d6', 2);
      FG.txt(ctx, item.glyph, x + 38, y + 41, 32, '#14202e', 'center', 900);
      FG.txt(ctx, item.name, x + 74, y + 26, 15, '#fff3d6', 'left', 900);
      // wrap desc by hand into two short lines
      var words = item.desc.split(' '), line1 = '', line2 = '';
      words.forEach(function (word) {
        if ((line1 + ' ' + word).length < 15) line1 += (line1 ? ' ' : '') + word;
        else line2 += (line2 ? ' ' : '') + word;
      });
      FG.txt(ctx, line1, x + 74, y + 48, 11.5, '#9fc3d8', 'left', 600);
      FG.txt(ctx, line2, x + 74, y + 63, 11.5, '#9fc3d8', 'left', 600);
    });
    // Roster strip: all 24 names.
    FG.box(ctx, 30, 632, 1220, 104, 16, 'rgba(8,19,31,0.85)', 'rgba(167,139,250,0.6)', 2);
    FG.txt(ctx, '24 RACERS', 54, 656, 18, '#a78bfa', 'left', 900);
    FG.RACERS.forEach(function (r, i) {
      var col = i % 8, row = Math.floor(i / 8);
      var x = 54 + col * 150, y = 684 + row * 24;
      FG.circle(ctx, x + 7, y, 7, r.color);
      FG.txt(ctx, r.name, x + 20, y, 14.5, r.name === 'Marshal Vex' ? '#e9d5ff' : '#fff3d6',
        'left', r.name === 'Marshal Vex' ? 900 : 700);
    });
    FG.drawCountStrip(ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
