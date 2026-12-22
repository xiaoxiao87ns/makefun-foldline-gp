// Sky, horizon landmark and layered hills per circuit. When the player
// rides the ceiling the sky and ground swap tones: the world is folded.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawSky = function (ctx, state, t, horizon) {
    var c = FG.CIRCUITS[state.circuitIdx];
    var ceiling = state.racers[0].surface === 'ceiling';
    ctx.fillStyle = FG.vgrad(ctx, 0, horizon + 60, c.sky[0], c.sky[1]);
    ctx.fillRect(0, 0, 1280, horizon + 60);
    if (ceiling) { ctx.fillStyle = 'rgba(255,160,40,0.16)'; ctx.fillRect(0, 0, 1280, horizon + 60); }
    // Stars / sparkle dust.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (var i = 0; i < 70; i++) {
      var sx = FG.hash2(i, state.circuitIdx) * 1280;
      var sy = FG.hash2(state.circuitIdx, i) * (horizon - 60);
      var tw = 1 + FG.hash2(i, 9) * 2;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.fillRect(sx, sy, tw, tw);
    }
    ctx.globalAlpha = 1;
    // Big low sun/moon disc: the saturated focal point.
    var sunX = 1010, sunY = horizon - 120;
    var glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
    glow.addColorStop(0, c.horizon); glow.addColorStop(0.35, c.horizon + '88');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    FG.circle(ctx, sunX, sunY, 62, c.horizon);
    FG.circle(ctx, sunX, sunY, 62, null, 'rgba(255,255,255,0.5)', 3);
    // Aurora ribbons on the ice circuit echo the fold.
    if (c.landmark === 'aurora') {
      for (var b = 0; b < 3; b++) {
        ctx.beginPath();
        for (var x = 0; x <= 1280; x += 32) {
          var y = 60 + b * 34 + Math.sin(x / 180 + t * 0.4 + b) * 26;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ['rgba(126,240,201,0.55)', 'rgba(167,139,250,0.45)',
          'rgba(56,189,248,0.4)'][b];
        ctx.lineWidth = 16 - b * 4; ctx.stroke();
      }
    }
    FG.drawLandmark(ctx, c, horizon, t);
    // Hill layers.
    [0.16, 0.30].forEach(function (alpha, layer) {
      ctx.beginPath();
      ctx.moveTo(0, horizon + 4);
      for (var x = 0; x <= 1280; x += 40) {
        var y = horizon - 26 - layer * 30 -
          Math.abs(Math.sin(x / (210 - layer * 60) + state.circuitIdx * 2 + layer)) * (64 - layer * 18);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(1280, horizon + 4); ctx.closePath();
      ctx.fillStyle = 'rgba(6,20,32,' + (alpha + 0.35) + ')';
      ctx.fill();
    });
  };
  FG.drawLandmark = function (ctx, c, horizon, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,22,38,0.92)';
    var base = horizon + 2;
    switch (c.landmark) {
      case 'lighthouse':
        ctx.fillRect(150, base - 190, 44, 190);
        ctx.fillStyle = '#ff5d5d'; ctx.fillRect(150, base - 150, 44, 26);
        ctx.fillRect(150, base - 96, 44, 26);
        ctx.fillStyle = '#ffe29a'; FG.circle(ctx, 172, base - 206, 17, '#ffe29a');
        ctx.globalAlpha = 0.22 + 0.12 * Math.sin(t * 2);
        FG.poly(ctx, [[172, base - 206], [400, base - 244], [400, base - 176]], '#ffe29a');
        ctx.globalAlpha = 1; break;
      case 'volcano':
        FG.poly(ctx, [[60, base], [230, base - 230], [300, base - 230], [470, base]], 'rgba(40,16,16,0.95)');
        ctx.fillStyle = '#ff7a3c';
        FG.poly(ctx, [[238, base - 226], [292, base - 226], [278, base - 120], [262, base - 60],
          [250, base - 140]], '#ff7a3c');
        FG.circle(ctx, 265, base - 262, 22, 'rgba(255,150,80,0.8)');
        FG.circle(ctx, 300, base - 296, 15, 'rgba(255,180,120,0.6)'); break;
      case 'mesa':
        ctx.fillRect(70, base - 130, 300, 130); ctx.fillRect(110, base - 168, 220, 42);
        ctx.fillStyle = 'rgba(255,190,120,0.5)'; ctx.fillRect(70, base - 130, 300, 10); break;
      case 'pagoda':
        [0, 1, 2].forEach(function (i) {
          var w = 190 - i * 42, y = base - i * 62;
          ctx.fillStyle = 'rgba(20,14,44,0.95)';
          ctx.fillRect(180 - w / 3, y - 52, w * 0.66, 52);
          FG.poly(ctx, [[180 - w / 2, y - 52], [180, y - 88], [180 + w / 2, y - 52]], '#ff8fab');
        });
        FG.circle(ctx, 180, base - 216, 9, '#ffc93c'); break;
      case 'peak':
        FG.poly(ctx, [[40, base], [240, base - 250], [440, base]], 'rgba(10,34,44,0.95)');
        FG.poly(ctx, [[196, base - 196], [240, base - 250], [284, base - 196],
          [258, base - 212], [240, base - 192], [222, base - 212]], '#ffffff'); break;
      case 'dune':
        ctx.beginPath(); ctx.moveTo(0, base);
        ctx.quadraticCurveTo(220, base - 150, 470, base); ctx.closePath();
        ctx.fillStyle = 'rgba(120,80,30,0.85)'; ctx.fill(); break;
      case 'windmill':
        ctx.fillRect(138, base - 128, 20, 128);
        ctx.save(); ctx.translate(148, base - 136); ctx.rotate(t * 0.7);
        ctx.fillStyle = 'rgba(230,245,255,0.9)';
        for (var i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-5, -60, 10, 60); }
        ctx.restore(); break;
      default: // aurora pines
        for (var j = 0; j < 5; j++) {
          var px = 80 + j * 74, ph = 90 + (j % 3) * 34;
          FG.poly(ctx, [[px - 30, base], [px, base - ph], [px + 30, base]], 'rgba(8,30,34,0.95)');
        }
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
