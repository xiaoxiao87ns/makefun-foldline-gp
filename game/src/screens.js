// Title / select screen, results podium, help and pause overlays.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.screenBackdrop = function (ctx, state, t) {
    var c = FG.CIRCUITS[state.circuitIdx];
    ctx.fillStyle = FG.vgrad(ctx, 0, 800, c.sky[0], '#08131f');
    ctx.fillRect(0, 0, 1280, 800);
    // Giant folded ribbon swooping across the backdrop.
    for (var band = 0; band < 3; band++) {
      ctx.beginPath();
      for (var x = -40; x <= 1320; x += 40) {
        var y = 560 + band * 46 + Math.sin(x / 300 + band * 1.3 + t * 0.25) * 90 -
          Math.max(0, x - 760) * 0.28;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ['rgba(255,201,60,0.30)', 'rgba(25,211,197,0.26)',
        'rgba(255,93,93,0.22)'][band];
      ctx.lineWidth = 34 - band * 7; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (var i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.3 + FG.hash2(i, 4) * 0.7;
      ctx.fillRect(FG.hash2(i, state.circuitIdx) * 1280,
        FG.hash2(7, i) * 420, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  };
  FG.drawTitle = function (ctx, state, t) {
    FG.screenBackdrop(ctx, state, t);
    FG.txtShadow(ctx, 'FOLDLINE', 640, 104, 104, '#ffc93c', 'center', 900);
    FG.txtShadow(ctx, 'G P', 640, 182, 64, '#19d3c5', 'center', 900);
    FG.txtShadow(ctx, 'The track folds under you. Ride the ceiling shortcut, or stay on top for the item row.',
      640, 232, 23, '#fff3d6', 'center', 800);
    // Hero kart, big, tilted on the fold.
    var hero = state.racers[0];
    hero.tiltOverride = -0.30;
    FG.drawKart(ctx, 272, 586, 362, hero, t);
    hero.tiltOverride = null;
    var vex = state.racers[1];
    vex.tiltOverride = 0.22;
    FG.drawKart(ctx, 1092, 512, 212, vex, t);
    vex.tiltOverride = null;
    FG.drawNamePlate(ctx, 1092, 512 - 212 * 0.98, vex, 1.0);
    // Select rows.
    var rows = [
      ['CIRCUIT', FG.CIRCUITS[state.circuitIdx].name + '  (' + (state.circuitIdx + 1) + '/8)'],
      ['KART', FG.KARTS[state.kartIdx].name],
      ['WEATHER', FG.WEATHER[state.weatherIdx].name + ' \u2014 ' + FG.WEATHER[state.weatherIdx].note],
      ['FOLD LAYOUT', FG.FOLD_LAYOUTS[state.layoutIdx].name],
      ['DIFFICULTY', FG.DIFFICULTY[state.difficulty].name]
    ];
    rows.forEach(function (row, i) {
      var y = 300 + i * 56, sel = state.menuRow === i;
      FG.box(ctx, 440, y - 24, 540, 48, 14,
        sel ? 'rgba(255,201,60,0.92)' : 'rgba(8,19,31,0.78)',
        sel ? '#fff3d6' : 'rgba(255,255,255,0.25)', sel ? 3 : 2);
      FG.txt(ctx, row[0], 462, y, 16, sel ? '#7a3c00' : '#9fc3d8', 'left', 900);
      FG.txt(ctx, '<  ' + row[1] + '  >', 958, y, 21, sel ? '#14202e' : '#fff3d6', 'right', 900);
    });
    FG.box(ctx, 560, 592, 380, 62, 18, '#ff5d5d', '#fff3d6', 3);
    FG.txt(ctx, 'ENTER \u2014 START RACE', 750, 624, 27, '#ffffff', 'center', 900);
    FG.txtShadow(ctx, 'Up/Down select \u00b7 Left/Right change \u00b7 M atlas \u00b7 G garage \u00b7 H help',
      750, 692, 18, '#9fc3d8', 'center', 700);
    FG.txtShadow(ctx, 'Marshal Vex folds the ribbon. Drift to charge, F to flip to the ceiling.',
      750, 720, 18, '#e9d5ff', 'center', 700);
    FG.drawCountStrip(ctx);
  };
  FG.drawResults = function (ctx, state, t) {
    FG.screenBackdrop(ctx, state, t);
    var table = FG.resultsTable(state);
    var pos = FG.playerPos(state);
    FG.txtShadow(ctx, pos === 1 ? 'YOU WIN THE FOLD!' : 'FINISHED P' + pos + ' OF 8',
      640, 52, 48, '#ffc93c', 'center', 900);
    FG.txtShadow(ctx, FG.CIRCUITS[state.circuitIdx].name + ' \u00b7 ' +
      FG.fmtTime(state.racers[0].finishTime) + ' \u00b7 best lap ' +
      FG.fmtTime(state.racers[0].bestLap), 640, 94, 22, '#fff3d6', 'center', 800);
    // Podium: top 3 karts on blocks.
    var podiumX = [640, 400, 880], podiumH = [132, 92, 64];
    [0, 1, 2].forEach(function (rank) {
      var r = FG.positions(state)[rank];
      var x = podiumX[rank], baseY = 468, hgt = podiumH[rank];
      FG.box(ctx, x - 105, baseY - hgt, 210, hgt, 10,
        rank === 0 ? '#b45309' : 'rgba(30,41,59,0.95)', '#ffc93c', 3);
      FG.txt(ctx, String(rank + 1), x, baseY - hgt / 2, 54, '#fff3d6', 'center', 900);
      r.tiltOverride = rank === 0 ? -0.12 : 0.08;
      FG.drawKart(ctx, x, baseY - hgt - 6, rank === 0 ? 222 : 182, r, t);
      r.tiltOverride = null;
      FG.drawNamePlate(ctx, x, baseY - hgt - (rank === 0 ? 222 : 182) * 0.98, r, 1);
    });
    // Full table left, score arithmetic right.
    FG.box(ctx, 70, 492, 560, 232, 16, 'rgba(8,19,31,0.85)', 'rgba(255,255,255,0.3)', 2);
    table.forEach(function (row, i) {
      var y = 516 + i * 26;
      FG.txt(ctx, row.pos + '. ' + row.name, 94, y, 19,
        row.isPlayer ? '#ffc93c' : '#fff3d6', 'left', row.isPlayer ? 900 : 700);
      FG.txt(ctx, FG.fmtTime(row.time), 420, y, 18, '#9fc3d8', 'right', 700);
      FG.txt(ctx, row.points + ' pts', 606, y, 18, '#7ef0c9', 'right', 800);
    });
    FG.box(ctx, 670, 492, 540, 232, 16, 'rgba(8,19,31,0.85)', 'rgba(255,201,60,0.6)', 2);
    FG.scoreLines(state).forEach(function (line, i) {
      FG.txt(ctx, line, 700, 520 + i * 28, i === 6 ? 24 : 19,
        i === 6 ? '#ffc93c' : '#fff3d6', 'left', i === 6 ? 900 : 700);
    });
    FG.txtShadow(ctx, 'Medals this race: ' + state.medalsEarned + '/12 \u00b7 Enter race again \u00b7 Esc menu',
      640, 746, 18, '#e9d5ff', 'center', 800);
    FG.drawCountStrip(ctx);
  };
  FG.drawHelp = function (ctx, state) {
    ctx.fillStyle = 'rgba(4,10,18,0.82)';
    ctx.fillRect(0, 0, 1280, 800);
    FG.box(ctx, 290, 110, 700, 540, 22, 'rgba(13,34,49,0.97)', '#ffc93c', 3);
    FG.txt(ctx, 'HOW TO RACE THE FOLD', 640, 162, 36, '#ffc93c', 'center', 900);
    var lines = [
      'Arrows / WASD \u2014 steer, throttle, brake / reverse',
      'Shift (hold in a bend) \u2014 drift, builds FOLD CHARGE',
      'Release a charged drift \u2014 boost.  F \u2014 flip floor <-> ceiling (50 charge)',
      'Space \u2014 use item.  1 / 2 \u2014 pick the fold-gate route (or steer into a lane)',
      '1 FOLD UNDER +180: ceiling shortcut, gravity boost, no item row',
      '2 STAY ON TOP +90: item row x3, drift charge kept, longer line',
      'Marshal Vex telegraphs every fold in the purple banner.',
      'Folded sections bank hard: gravity pulls you downhill.',
      'On the ceiling gravity reverses and the sky swaps with the ground.',
      'P pause \u00b7 M atlas \u00b7 G garage \u00b7 N mute \u00b7 Esc menu',
      '8 circuits \u00b7 24 racers \u00b7 12 items \u00b7 96 medals \u00b7 1,152 cups'
    ];
    lines.forEach(function (line, i) {
      FG.txt(ctx, line, 340, 222 + i * 38, 20, '#fff3d6', 'left', 700);
    });
    FG.txt(ctx, 'H to close', 640, 616, 18, '#9fc3d8', 'center', 800);
    void state;
  };
})(typeof window !== 'undefined' ? window : globalThis);
