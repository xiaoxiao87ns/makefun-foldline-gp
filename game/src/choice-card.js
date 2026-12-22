// The numbered OR choice card at a fold gate. Both routes priced, both good.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawChoiceCard = function (ctx, state, t) {
    var card = FG.choiceCard();
    var p = state.racers[0];
    var w = 368, h = 112, gap = 18;
    var x0 = 640 - w - gap / 2, y = 132;
    FG.txtShadow(ctx, 'FOLD GATE \u2014 STEER OR PRESS 1 / 2', 640, y - 16, 19,
      '#fff3d6', 'center', 900);
    card.forEach(function (opt, i) {
      var x = x0 + i * (w + gap);
      var chosen = p.pendingRoute === opt.route;
      var pulse = chosen ? 1 : 0.82 + 0.18 * Math.sin(t * 6 + i * 2);
      ctx.save(); ctx.globalAlpha = pulse;
      FG.box(ctx, x, y, w, h, 18, i === 0 ? 'rgba(69,38,4,0.92)' : 'rgba(4,47,46,0.92)',
        opt.color, chosen ? 6 : 3);
      // Number badge.
      FG.circle(ctx, x + 42, y + 42, 27, opt.color);
      FG.txt(ctx, String(opt.n), x + 42, y + 43, 34, '#14202e', 'center', 900);
      FG.txt(ctx, opt.title + '  +' + opt.bonus, x + 80, y + 32, 27, opt.color, 'left', 900);
      opt.lines.forEach(function (line, li) {
        FG.txt(ctx, line, x + 80, y + 62 + li * 18, 16, '#fff3d6', 'left', 700);
      });
      if (chosen) FG.txt(ctx, 'CHOSEN', x + w - 16, y + h - 18, 16, opt.color, 'right', 900);
      ctx.restore();
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
