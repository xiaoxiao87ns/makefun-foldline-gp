// Trackside props per circuit, drawn at segment scale beside the ribbon.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.drawProp = function (ctx, kind, x, y, s, t, seed) {
    if (s < 4) return;
    ctx.save(); ctx.translate(x, y);
    var sway = Math.sin(t * 1.6 + seed * 7) * s * 0.02;
    switch (kind) {
      case 'pine':
        ctx.fillStyle = '#5c3a21'; ctx.fillRect(-s * 0.05, -s * 0.3, s * 0.1, s * 0.3);
        ctx.fillStyle = '#166534';
        [0, 1, 2].forEach(function (i) {
          var w = s * (0.52 - i * 0.12), yy = -s * (0.25 + i * 0.3);
          FG.poly(ctx, [[-w / 2 + sway * i, yy], [sway * (i + 1), yy - s * 0.42], [w / 2 + sway * i, yy]], i === 2 ? '#22c55e' : '#166534');
        }); break;
      case 'lantern':
        ctx.fillStyle = '#3f2a1a'; ctx.fillRect(-s * 0.04, -s * 0.95, s * 0.08, s * 0.95);
        ctx.fillRect(-s * 0.3, -s * 0.98, s * 0.6, s * 0.07);
        var gl = ctx.createRadialGradient(0, -s * 0.72, 2, 0, -s * 0.72, s * 0.42);
        gl.addColorStop(0, 'rgba(255,201,60,0.95)'); gl.addColorStop(1, 'rgba(255,120,60,0)');
        ctx.fillStyle = gl; ctx.fillRect(-s * 0.45, -s * 1.15, s * 0.9, s * 0.9);
        FG.ellipse(ctx, sway, -s * 0.72, s * 0.17, s * 0.22, '#ffb35c');
        ctx.strokeStyle = '#c2512f'; ctx.lineWidth = Math.max(1, s * 0.02);
        ctx.beginPath(); ctx.ellipse(sway, -s * 0.72, s * 0.17, s * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
        break;
      case 'cactus':
        ctx.fillStyle = '#2f9e44';
        FG.rr(ctx, -s * 0.11, -s * 0.95, s * 0.22, s * 0.95, s * 0.1); ctx.fill();
        FG.rr(ctx, -s * 0.42, -s * 0.72, s * 0.16, s * 0.4, s * 0.08); ctx.fill();
        FG.rr(ctx, s * 0.26, -s * 0.6, s * 0.16, s * 0.34, s * 0.08); ctx.fill();
        FG.circle(ctx, 0, -s * 0.98, s * 0.08, '#ff8fab'); break;
      case 'palm':
        ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = s * 0.09;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway * 3, -s * 0.6, sway * 5, -s * 1.0); ctx.stroke();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = s * 0.06;
        for (var i = 0; i < 6; i++) {
          var a = -Math.PI * (0.08 + i * 0.17);
          ctx.beginPath(); ctx.moveTo(sway * 5, -s * 1.0);
          ctx.quadraticCurveTo(sway * 5 + Math.cos(a) * s * 0.4, -s * 1.0 + Math.sin(a) * s * 0.35 - s * 0.12,
            sway * 5 + Math.cos(a) * s * 0.62, -s * 1.0 + Math.sin(a) * s * 0.4 + s * 0.18);
          ctx.stroke();
        } break;
      case 'crate':
        ctx.fillStyle = '#a8845c'; ctx.fillRect(-s * 0.32, -s * 0.55, s * 0.64, s * 0.55);
        ctx.strokeStyle = '#6b4a35'; ctx.lineWidth = Math.max(1, s * 0.04);
        ctx.strokeRect(-s * 0.32, -s * 0.55, s * 0.64, s * 0.55);
        ctx.beginPath(); ctx.moveTo(-s * 0.32, -s * 0.55); ctx.lineTo(s * 0.32, 0);
        ctx.moveTo(s * 0.32, -s * 0.55); ctx.lineTo(-s * 0.32, 0); ctx.stroke();
        ctx.fillStyle = '#c47b3a'; ctx.fillRect(-s * 0.2, -s * 0.92, s * 0.44, s * 0.38); break;
      default: // rock
        FG.poly(ctx, [[-s * 0.42, 0], [-s * 0.28, -s * 0.5], [s * 0.05, -s * 0.72],
          [s * 0.4, -s * 0.38], [s * 0.46, 0]], '#64748b');
        FG.poly(ctx, [[-s * 0.28, -s * 0.5], [s * 0.05, -s * 0.72], [s * 0.12, -s * 0.3],
          [-s * 0.1, -s * 0.22]], '#94a3b8');
    }
    ctx.restore();
  };
  // Floating item box: spinning golden cube with a star.
  FG.drawItemBox = function (ctx, x, y, s, t) {
    if (s < 3) return;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * s * 0.08);
    ctx.rotate(Math.sin(t * 2.2 + x * 0.01) * 0.25);
    var g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, '#ffe29a'); g.addColorStop(0.5, '#ffc93c'); g.addColorStop(1, '#ff9f1c');
    FG.box(ctx, -s / 2, -s / 2, s, s, s * 0.18, g, '#fff3d6', Math.max(1, s * 0.06));
    FG.txt(ctx, '*', 0, s * 0.04, s * 0.85, '#7a3c00', 'center', 900);
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
