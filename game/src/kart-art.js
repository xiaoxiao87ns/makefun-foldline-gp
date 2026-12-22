// Detailed kart rendering: driver, spinning wheels, exhaust, tilt, shadow,
// plus visible item effects (shield bubble, kite, star glow, ink, tow rope).
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawKart = function (ctx, x, y, w, racer, t) {
    var kart = FG.KARTS[racer.kartIdx];
    var body = racer.isPlayer ? kart.color : racer.color;
    var h = w * 0.62;
    var tilt = racer.tiltOverride != null ? racer.tiltOverride : (racer.tilt || 0);
    if (racer.fx && racer.fx.flipAnim > 0) tilt += Math.sin((0.6 - racer.fx.flipAnim) / 0.6 * Math.PI) * 2.6;
    ctx.save();
    // Ground shadow (stays flat even when the kart tilts on the wall).
    FG.ellipse(ctx, x, y + h * 0.06, w * 0.52, h * 0.13, 'rgba(0,0,0,0.38)');
    ctx.translate(x, y);
    ctx.rotate(tilt);
    var bounce = Math.sin(t * 18 + racer.phase) * h * 0.012 * FG.clamp(racer.speed / 14, 0, 1);
    ctx.translate(0, bounce);
    if (racer.fx && racer.fx.hop > 0) ctx.translate(0, -Math.sin(racer.fx.hop / 0.9 * Math.PI) * h * 0.35);

    // Boost flames.
    if (racer.fx && (racer.fx.boost > 0 || racer.fx.flame > 0)) {
      [-0.16, 0.16].forEach(function (off) {
        var fl = h * (0.30 + 0.12 * Math.sin(t * 34 + off * 40));
        var g = ctx.createLinearGradient(0, 0, 0, fl);
        g.addColorStop(0, '#fff3d6'); g.addColorStop(0.4, '#ffc93c'); g.addColorStop(1, 'rgba(255,80,40,0)');
        FG.poly(ctx, [[w * off - w * 0.055, -h * 0.02], [w * off + w * 0.055, -h * 0.02],
          [w * off, fl]], g);
      });
    }
    // Rear wheels, big and treaded, hubs spinning.
    [-1, 1].forEach(function (side) {
      var wx = side * w * 0.40, wy = -h * 0.16, wr = w * 0.155;
      FG.circle(ctx, wx, wy, wr, '#14181f');
      FG.circle(ctx, wx, wy, wr, null, 'rgba(255,255,255,0.25)', Math.max(1, w * 0.012));
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(t * (4 + racer.speed) * 0.9 + racer.phase);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = Math.max(1.5, w * 0.028);
      for (var i = 0; i < 3; i++) {
        ctx.rotate(Math.PI * 2 / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -wr * 0.78); ctx.stroke();
      }
      ctx.restore();
      FG.circle(ctx, wx, wy, wr * 0.30, body);
      FG.circle(ctx, wx, wy, wr * 0.13, '#fff3d6');
      // Front wheels peeking out.
      FG.circle(ctx, side * w * 0.33, -h * 0.52, w * 0.085, '#14181f');
      FG.circle(ctx, side * w * 0.33, -h * 0.52, w * 0.04, '#e2e8f0');
    });
    // Body: sculpted rear cowl with gradient and racing stripe.
    var bg = ctx.createLinearGradient(-w / 2, -h, w / 2, 0);
    bg.addColorStop(0, body); bg.addColorStop(0.55, body); bg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.08);
    ctx.quadraticCurveTo(-w * 0.46, -h * 0.52, -w * 0.30, -h * 0.60);
    ctx.lineTo(-w * 0.16, -h * 0.66);
    ctx.quadraticCurveTo(0, -h * 0.72, w * 0.16, -h * 0.66);
    ctx.lineTo(w * 0.30, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.46, -h * 0.52, w * 0.42, -h * 0.08);
    ctx.quadraticCurveTo(0, h * 0.06, -w * 0.42, -h * 0.08);
    ctx.closePath(); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = Math.max(1, w * 0.014); ctx.stroke();
    // Stripe + number roundel.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(-w * 0.055, -h * 0.68, w * 0.11, h * 0.62);
    FG.circle(ctx, 0, -h * 0.34, w * 0.115, '#fff3d6', 'rgba(0,0,0,0.45)', Math.max(1, w * 0.012));
    FG.txt(ctx, String(racer.number), 0, -h * 0.33, w * 0.14, '#14202e', 'center', 900);
    // Spoiler on struts.
    ctx.fillStyle = 'rgba(10,16,26,0.9)';
    ctx.fillRect(-w * 0.30, -h * 0.80, w * 0.06, h * 0.20);
    ctx.fillRect(w * 0.24, -h * 0.80, w * 0.06, h * 0.20);
    var sg = ctx.createLinearGradient(-w * 0.44, 0, w * 0.44, 0);
    sg.addColorStop(0, '#14202e'); sg.addColorStop(0.5, body); sg.addColorStop(1, '#14202e');
    FG.box(ctx, -w * 0.42, -h * 0.88, w * 0.84, h * 0.09, h * 0.04, sg, 'rgba(255,255,255,0.35)', Math.max(1, w * 0.01));
    // Exhaust pipes.
    [-0.16, 0.16].forEach(function (off) {
      FG.ellipse(ctx, w * off, -h * 0.05, w * 0.052, h * 0.045, '#cbd5e1');
      FG.ellipse(ctx, w * off, -h * 0.05, w * 0.032, h * 0.028, '#1e293b');
    });
    // Seat, driver torso, arms to the wheel, helmet with visor.
    ctx.fillStyle = '#1e293b';
    FG.rr(ctx, -w * 0.19, -h * 1.02, w * 0.38, h * 0.44, w * 0.07); ctx.fill();
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(-w * 0.17, -h * 0.62);
    ctx.quadraticCurveTo(-w * 0.18, -h * 1.0, 0, -h * 1.04);
    ctx.quadraticCurveTo(w * 0.18, -h * 1.0, w * 0.17, -h * 0.62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e3a5f'; ctx.lineWidth = Math.max(2, w * 0.045);
    ctx.beginPath(); ctx.moveTo(-w * 0.15, -h * 0.88);
    ctx.quadraticCurveTo(-w * 0.26, -h * 0.72, -w * 0.17, -h * 0.60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.15, -h * 0.88);
    ctx.quadraticCurveTo(w * 0.26, -h * 0.72, w * 0.17, -h * 0.60); ctx.stroke();
    ctx.fillStyle = body;
    ctx.fillRect(-w * 0.035, -h * 1.0, w * 0.07, h * 0.38);
    // Steering wheel.
    ctx.save(); ctx.translate(0, -h * 0.56); ctx.rotate((racer.steerVis || 0) * 0.7);
    FG.circle(ctx, 0, 0, w * 0.072, null, '#0f172a', Math.max(2, w * 0.026));
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.5, w * 0.022);
    ctx.beginPath(); ctx.moveTo(-w * 0.072, 0); ctx.lineTo(w * 0.072, 0); ctx.stroke();
    ctx.restore();
    // Helmet.
    var hg = ctx.createRadialGradient(-w * 0.05, -h * 1.28, w * 0.02, 0, -h * 1.18, w * 0.2);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.35, body); hg.addColorStop(1, 'rgba(0,0,0,0.4)');
    FG.circle(ctx, 0, -h * 1.16, w * 0.138, hg);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(-w * 0.038, -h * 1.30, w * 0.076, h * 0.26);
    FG.rr(ctx, -w * 0.105, -h * 1.21, w * 0.21, h * 0.10, h * 0.05);
    ctx.fillStyle = '#0b1c2c'; ctx.fill();
    ctx.fillStyle = 'rgba(126,240,201,0.85)';
    ctx.fillRect(-w * 0.08, -h * 1.185, w * 0.07, h * 0.032);
    // Scarf streaming.
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = Math.max(2, w * 0.032); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w * 0.10, -h * 1.06);
    ctx.quadraticCurveTo(w * 0.24, -h * 1.02 + Math.sin(t * 9 + racer.phase) * h * 0.04,
      w * 0.33, -h * 0.94 + Math.sin(t * 11 + racer.phase) * h * 0.05);
    ctx.stroke();

    // Item effect visuals.
    if (racer.fx) {
      if (racer.fx.shield > 0 || racer.fx.bubble > 0) {
        ctx.beginPath(); ctx.ellipse(0, -h * 0.62, w * 0.58, h * 0.85, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(125,211,252,0.16)'; ctx.fill();
        ctx.strokeStyle = 'rgba(186,230,253,0.85)'; ctx.lineWidth = Math.max(1.5, w * 0.014); ctx.stroke();
      }
      if (racer.fx.star > 0) {
        ctx.fillStyle = '#fde047';
        for (var i = 0; i < 7; i++) {
          var a = t * 4 + i * Math.PI * 2 / 7;
          FG.txt(ctx, '*', Math.cos(a) * w * 0.52, -h * 0.62 + Math.sin(a) * h * 0.7,
            w * 0.16, '#fde047', 'center', 900);
        }
      }
      if (racer.fx.ink > 0) {
        FG.ellipse(ctx, -w * 0.2, -h * 0.5, w * 0.2, h * 0.22, 'rgba(15,23,42,0.8)');
        FG.ellipse(ctx, w * 0.18, -h * 0.85, w * 0.15, h * 0.18, 'rgba(15,23,42,0.75)');
      }
      if (racer.fx.kite > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(1, w * 0.01);
        ctx.beginPath(); ctx.moveTo(0, -h * 0.9); ctx.lineTo(w * 0.34, -h * 1.95); ctx.stroke();
        FG.poly(ctx, [[w * 0.34, -h * 2.2], [w * 0.56, -h * 1.95], [w * 0.34, -h * 1.7],
          [w * 0.12, -h * 1.95]], '#38bdf8');
        FG.poly(ctx, [[w * 0.34, -h * 2.2], [w * 0.56, -h * 1.95], [w * 0.34, -h * 1.95]], '#ffc93c');
      }
      if (racer.fx.tow > 0) {
        ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = Math.max(2, w * 0.03);
        ctx.setLineDash([w * 0.06, w * 0.04]);
        ctx.beginPath(); ctx.moveTo(0, -h * 0.7);
        ctx.quadraticCurveTo(w * 0.08, -h * 1.3, w * 0.04, -h * 1.72); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  };
  // Name plate above a rival kart.
  FG.drawNamePlate = function (ctx, x, y, racer, scale) {
    var label = racer.name.toUpperCase();
    ctx.font = '800 ' + Math.max(11, 15 * scale) + 'px system-ui, sans-serif';
    var w = ctx.measureText(label).width + 18;
    FG.box(ctx, x - w / 2, y - 14, w, 26, 13, 'rgba(8,19,31,0.78)', racer.color, 2);
    FG.txt(ctx, label, x, y, Math.max(11, 15 * scale), '#fff3d6', 'center', 800);
  };
})(typeof window !== 'undefined' ? window : globalThis);
