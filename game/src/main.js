// Main loop: fixed-step race update, render by phase, shot mode support.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  if (typeof document === 'undefined') return;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(root.location.search);
  var shot = params.get('shot');
  var state = shot ? FG.shotScene(shot) : FG.newGame();
  if (shot) document.body.classList.add('shot');
  FG.attachInput(canvas, function () { return state; }, function (s) { state = s; });

  var seenEvents = 0;
  function drainSfx() {
    while (seenEvents < state.events.length) {
      var ev = state.events[seenEvents++];
      if (ev.who === 'You' || ev.type === 'route') {
        FG.sfx(ev.type === 'route' ? 'gate' : ev.type === 'flip' ? 'flip' :
          ev.type === 'item' ? 'item' : ev.type === 'wall' ? 'wall' : 'bump', state.muted);
      }
    }
    if (state.events.length > 400) { state.events = state.events.slice(-200); seenEvents = state.events.length; }
  }
  function drawRace(t) {
    var p = state.racers[0];
    var seg = FG.segmentAt(state.track, p.dist);
    FG.drawSky(ctx, state, t, FG.HORIZON);
    // The whole world rolls a little with the bank: the ribbon is folding.
    ctx.save();
    ctx.translate(640, 560);
    ctx.rotate(seg.bank * 0.055 + (p.tiltOverride != null ? p.tiltOverride * 0.10 : 0));
    ctx.translate(-640, -560);
    FG.drawRoad(ctx, state, t);
    // Player kart: big, center-low; on the ceiling it hangs inverted
    // under the overhead ribbon (shot pose overrides to the wall tilt).
    var px = 640 + p.steerVis * 26;
    if (p.surface === 'ceiling' && p.tiltOverride == null) {
      p.tiltOverride = Math.PI + (p.tilt || 0) * 0.4;
      FG.drawKart(ctx, px, 318, 380, p, t);
      p.tiltOverride = null;
    } else {
      FG.drawKart(ctx, px, 732, 402, p, t);
    }
    ctx.restore();
    FG.drawMinimap(ctx, state, 18, 556, 216, 192);
    FG.drawHud(ctx, state, t);
    if (state.choiceOpen) FG.drawChoiceCard(ctx, state, t);
    if (state.countdown > 0) FG.drawCountdown(ctx, state);
    if (state.paused) {
      ctx.fillStyle = 'rgba(4,10,18,0.55)'; ctx.fillRect(0, 0, 1280, 800);
      FG.box(ctx, 440, 300, 400, 170, 24, 'rgba(8,19,31,0.94)', '#ffc93c', 4);
      FG.txt(ctx, 'PAUSED', 640, 356, 46, '#ffc93c', 'center', 900);
      FG.txt(ctx, 'P to resume \u2014 Vex waits', 640, 414, 20, '#fff3d6', 'center', 700);
    }
    FG.drawCountStrip(ctx);
  }
  function render(t) {
    ctx.fillStyle = '#08131f';
    ctx.fillRect(0, 0, 1280, 800);
    if (state.phase === 'atlas') FG.drawAtlas(ctx, state, t);
    else if (state.phase === 'garage') FG.drawGarage(ctx, state, t);
    else if (state.phase === 'ledger') FG.drawLedger(ctx, state, t);
    else if (state.phase === 'results') FG.drawResults(ctx, state, t);
    else if (state.phase === 'race') drawRace(t);
    else FG.drawTitle(ctx, state, t);
    if (state.help) FG.drawHelp(ctx, state);
  }
  var last = performance.now(), acc = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot && state.phase === 'race' && !state.paused) {
      acc += dt;
      var step = 1 / 60, guard = 0;
      while (acc >= step && guard < 5) {
        FG.update(state, step, FG.readPlayerInput(state));
        acc -= step; guard++;
      }
      drainSfx();
      FG.engineSound(state.racers[0].speed, state.muted, state.countdown <= 0);
    } else {
      FG.engineSound(0, true, false);
    }
    render(shot ? 1.35 : now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(typeof window !== 'undefined' ? window : globalThis);
