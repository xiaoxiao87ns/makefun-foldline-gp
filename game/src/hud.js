// Race HUD: position, lap, time, speed, item, fold charge, Vex intent.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawCountStrip = function (ctx) {
    ctx.fillStyle = 'rgba(8,19,31,0.88)';
    ctx.fillRect(0, 762, 1280, 38);
    ctx.fillStyle = '#ffc93c'; ctx.fillRect(0, 762, 1280, 3);
    FG.txt(ctx, FG.countStrip(), 640, 782, 20, '#fff3d6', 'center', 900);
  };
  FG.drawHud = function (ctx, state, t) {
    var p = state.racers[0];
    // Position, huge, top-left.
    FG.box(ctx, 18, 16, 196, 108, 18, 'rgba(8,19,31,0.78)', 'rgba(255,201,60,0.7)', 2);
    FG.txt(ctx, 'POS', 38, 40, 17, '#9fc3d8', 'left', 800);
    FG.txt(ctx, FG.playerPos(state) + '/8', 34, 86, 58, '#ffc93c', 'left', 900);
    FG.txt(ctx, 'LAP ' + FG.lapOf(state, p) + '/3', 232, 42, 27, '#fff3d6', 'left', 900);
    FG.txt(ctx, FG.fmtTime(state.raceTime), 232, 76, 24, '#9fc3d8', 'left', 800);
    FG.txt(ctx, 'BEST ' + FG.fmtTime(p.bestLap), 232, 104, 17, '#7ef0c9', 'left', 700);
    // Vex intent banner, top-center (under the choice card zone).
    var intent = FG.vexIntent(state);
    ctx.font = '900 19px system-ui, sans-serif';
    var iw = ctx.measureText(intent).width + 92;
    FG.box(ctx, 640 - iw / 2, 14, iw, 42, 21, 'rgba(46,16,84,0.88)', '#a78bfa', 2);
    FG.circle(ctx, 640 - iw / 2 + 26, 35, 13, '#8b5cf6');
    FG.txt(ctx, 'V', 640 - iw / 2 + 26, 36, 17, '#fff', 'center', 900);
    FG.txt(ctx, intent, 640 + 14, 36, 19, '#e9d5ff', 'center', 900);
    // Speed + item + fold charge, top-right.
    FG.box(ctx, 1026, 16, 236, 108, 18, 'rgba(8,19,31,0.78)', 'rgba(25,211,197,0.7)', 2);
    FG.txt(ctx, String(Math.round(Math.abs(p.speed) * 9)), 1046, 62, 52, '#fff3d6', 'left', 900);
    FG.txt(ctx, 'km/h', 1048, 102, 16, '#9fc3d8', 'left', 700);
    if (p.item) {
      var item = FG.itemById(p.item);
      FG.box(ctx, 1168, 28, 76, 76, 14, item.color, '#fff3d6', 3);
      FG.txt(ctx, item.glyph, 1206, 58, 40, '#14202e', 'center', 900);
      FG.txt(ctx, 'SPACE', 1206, 90, 12, '#14202e', 'center', 900);
      FG.txt(ctx, item.name, 1206, 116, 13, '#fff3d6', 'center', 800);
    } else {
      FG.box(ctx, 1168, 28, 76, 76, 14, 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.3)', 2);
      FG.txt(ctx, 'ITEM', 1206, 66, 15, 'rgba(255,255,255,0.55)', 'center', 800);
    }
    // Fold charge bar, bottom-right above the strip.
    FG.box(ctx, 972, 688, 290, 58, 14, 'rgba(8,19,31,0.78)', 'rgba(255,201,60,0.6)', 2);
    FG.txt(ctx, 'FOLD CHARGE', 988, 706, 15, '#ffc93c', 'left', 900);
    FG.txt(ctx, p.surface === 'ceiling' ? 'ON CEILING' : 'ON FLOOR', 1246, 706, 15,
      p.surface === 'ceiling' ? '#ffc93c' : '#19d3c5', 'right', 900);
    FG.box(ctx, 988, 720, 258, 14, 7, 'rgba(255,255,255,0.15)', null);
    var cw = 258 * FG.clamp(p.charge / 100, 0, 1);
    if (cw > 4) FG.box(ctx, 988, 720, cw, 14, 7,
      p.charge >= 50 ? '#ffc93c' : '#19d3c5', null);

    // Score, bottom-center-left.
    FG.txtShadow(ctx, 'SCORE ' + p.score, 640, 736, 24, '#fff3d6', 'center', 900);
    // Message toast.
    if (state.message) {
      ctx.font = '800 21px system-ui, sans-serif';
      var mw = ctx.measureText(state.message).width + 44;
      FG.box(ctx, 640 - mw / 2, 700 - 34, mw, 40, 20, 'rgba(8,19,31,0.82)', 'rgba(255,255,255,0.35)', 2);
      FG.txt(ctx, state.message, 640, 686, 21, '#fff3d6', 'center', 800);
    }
    void t;
  };
  FG.drawCountdown = function (ctx, state) {
    var n = Math.ceil(state.countdown - 0.2);
    ctx.fillStyle = 'rgba(8,19,31,0.35)';
    ctx.fillRect(0, 0, 1280, 800);
    FG.txtShadow(ctx, FG.CIRCUITS[state.circuitIdx].name.toUpperCase(), 640, 240, 54,
      '#fff3d6', 'center', 900);
    FG.txtShadow(ctx, FG.WEATHER[state.weatherIdx].name + ' \u00b7 ' +
      FG.FOLD_LAYOUTS[state.layoutIdx].name + ' \u00b7 3 laps \u00b7 8 racers',
      640, 292, 24, '#9fc3d8', 'center', 800);
    var label = state.countdown > 0.2 ? String(FG.clamp(n, 1, 3)) : 'GO!';
    FG.circle(ctx, 640, 430, 86, 'rgba(8,19,31,0.85)', '#ffc93c', 6);
    FG.txt(ctx, label, 640, 432, label.length > 1 ? 56 : 92, '#ffc93c', 'center', 900);
    FG.txtShadow(ctx, 'Arrows / WASD drive \u00b7 Shift drift \u00b7 Space item \u00b7 F flip \u00b7 1/2 fold gate',
      640, 560, 21, '#fff3d6', 'center', 800);
  };
})(typeof window !== 'undefined' ? window : globalThis);
