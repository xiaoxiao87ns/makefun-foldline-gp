// Procedural WebAudio: engine hum, drift screech, item chimes, fold rumble.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  var ctx = null, engine = null, engineGain = null;
  FG.audioInit = function () {
    if (ctx || typeof window === 'undefined' || !window.AudioContext) return;
    try {
      ctx = new window.AudioContext();
      engine = ctx.createOscillator();
      engine.type = 'sawtooth';
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 620;
      engine.connect(filter); filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engine.start();
    } catch (e) { ctx = null; }
  };
  FG.engineSound = function (speed, muted, racing) {
    if (!ctx || !engine) return;
    var target = (muted || !racing) ? 0 : 0.015 + Math.abs(speed) * 0.0016;
    engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
    engine.frequency.setTargetAtTime(52 + Math.abs(speed) * 9, ctx.currentTime, 0.08);
  };
  FG.sfx = function (kind, muted) {
    if (!ctx || muted) return;
    var notes = { item: [880, 1320], gate: [523, 784, 1046], flip: [392, 587, 880],
      bump: [140], wall: [110, 90], count: [440], go: [880, 1174], win: [523, 659, 784, 1046] };
    var seq = notes[kind] || [660];
    seq.forEach(function (freq, i) {
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = kind === 'bump' || kind === 'wall' ? 'square' : 'triangle';
      osc.frequency.value = freq;
      var at = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(at); osc.stop(at + 0.26);
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
