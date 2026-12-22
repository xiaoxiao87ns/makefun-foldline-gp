// Ledger: podium, points arithmetic, 96-medal board and the 1,152 cups.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawLedger = function (ctx, state, t) {
    FG.screenBackdrop(ctx, state, t);
    var earned = state.ledgerMedals == null ? 71 : state.ledgerMedals;
    FG.txtShadow(ctx, 'GRAND LEDGER \u2014 MEDALS ' + earned + '/96 \u00b7 CUPS 1,152',
      640, 44, 38, '#ffc93c', 'center', 900);
    // Podium left.
    var order = FG.positions(state);
    var podiumX = [300, 150, 450], podiumH = [112, 78, 54], baseY = 404;
    [0, 1, 2].forEach(function (rank) {
      var r = order[rank], x = podiumX[rank], hgt = podiumH[rank];
      FG.box(ctx, x - 82, baseY - hgt, 164, hgt, 10,
        rank === 0 ? '#b45309' : 'rgba(30,41,59,0.95)', '#ffc93c', 3);
      FG.txt(ctx, String(rank + 1), x, baseY - hgt / 2, 44, '#fff3d6', 'center', 900);
      r.tiltOverride = rank === 0 ? -0.14 : 0.06;
      FG.drawKart(ctx, x, baseY - hgt - 4, rank === 0 ? 188 : 152, r, t);
      r.tiltOverride = null;
      FG.drawNamePlate(ctx, x, baseY - hgt - (rank === 0 ? 188 : 152) * 0.98, r, 0.95);
    });
    FG.txtShadow(ctx, FG.CIRCUITS[state.circuitIdx].name + ' \u00b7 ' +
      FG.WEATHER[state.weatherIdx].name + ' \u00b7 ' + FG.FOLD_LAYOUTS[state.layoutIdx].name,
      300, 424, 19, '#9fc3d8', 'center', 800);
    // Points arithmetic under the podium.
    FG.box(ctx, 52, 446, 496, 288, 16, 'rgba(8,19,31,0.88)', 'rgba(255,201,60,0.6)', 2);
    FG.txt(ctx, 'SCORE ARITHMETIC', 76, 476, 20, '#ffc93c', 'left', 900);
    FG.scoreLines(state).forEach(function (line, i) {
      FG.txt(ctx, line, 76, 510 + i * 31, i === 6 ? 25 : 20,
        i === 6 ? '#ffc93c' : '#fff3d6', 'left', i === 6 ? 900 : 700);
    });
    // Medal board right: 8 circuits x 12 checks.
    FG.box(ctx, 580, 92, 664, 452, 16, 'rgba(8,19,31,0.88)', 'rgba(25,211,197,0.6)', 2);
    FG.txt(ctx, '96 MEDALS \u2014 8 CIRCUITS x 12 CHECKS', 604, 122, 21, '#19d3c5', 'left', 900);
    FG.MEDAL_CHECKS.forEach(function (check, ci) {
      FG.txt(ctx, check, 604 + ci * 0, 0, 1, 'rgba(0,0,0,0)', 'left', 400); // data anchor
    });
    FG.CIRCUITS.forEach(function (c, row) {
      var y = 156 + row * 47;
      FG.txt(ctx, c.name, 604, y, 16.5, '#fff3d6', 'left', 800);
      for (var col = 0; col < 12; col++) {
        var id = row * 12 + col;
        var got = id < earned;
        var x = 792 + col * 36;
        FG.circle(ctx, x, y, 14, got ? '#ffc93c' : 'rgba(255,255,255,0.10)',
          got ? '#fff3d6' : 'rgba(255,255,255,0.3)', 2);
        FG.txt(ctx, got ? '*' : String(col + 1), x, y + 1, got ? 19 : 12,
          got ? '#7a3c00' : 'rgba(255,255,255,0.55)', 'center', 900);
      }
    });
    FG.txt(ctx, 'finish \u00b7 podium \u00b7 win \u00b7 ceiling \u00b7 top \u00b7 flip \u00b7 drift x3 \u00b7 items x3 \u00b7 beat Vex \u00b7 clean \u00b7 par \u00b7 900+',
      912, 526, 13.5, '#9fc3d8', 'center', 700);
    // Cups arithmetic.
    FG.box(ctx, 580, 560, 664, 174, 16, 'rgba(8,19,31,0.88)', 'rgba(167,139,250,0.65)', 2);
    FG.txt(ctx, '1,152 CUPS = 8 CIRCUITS x 6 WEATHER x 4 KARTS x 6 FOLD LAYOUTS',
      912, 592, 19, '#e9d5ff', 'center', 900);
    FG.txt(ctx, 'Weather changes grip and top speed. Fold layout moves the gates,', 912, 628, 17, '#fff3d6', 'center', 700);
    FG.txt(ctx, 'lengthens the ceiling and steepens Vex\u2019s gravity.', 912, 654, 17, '#fff3d6', 'center', 700);
    FG.txt(ctx, FG.WEATHER.map(function (w) { return w.name; }).join(' \u00b7 '), 912, 690, 16, '#7ef0c9', 'center', 800);
    FG.txt(ctx, 'Esc back \u00b7 Enter race', 912, 748, 16, '#9fc3d8', 'center', 700);
    FG.drawCountStrip(ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
