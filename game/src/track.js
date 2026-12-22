// Track building: segments with curve, fold bank, gates, item rows, props.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.buildTrack = function (circuitIdx, layoutIdx) {
    var c = FG.CIRCUITS[circuitIdx], layout = FG.FOLD_LAYOUTS[layoutIdx || 0];
    var len = c.length, segs = [], stretch = Math.floor(len / c.curves.length);
    var gateSegs = layout.gates.map(function (g) { return Math.floor(g * len); });
    for (var i = 0; i < len; i++) {
      var ci = Math.min(c.curves.length - 1, Math.floor(i / stretch));
      var local = (i % stretch) / stretch;
      var ease = Math.sin(Math.min(1, local) * Math.PI); // bend in and out
      var fold = 0, gate = false;
      gateSegs.forEach(function (g) {
        if (i === g) gate = true;
        var d = i - g;
        if (d >= 0 && d < layout.foldLen) {
          var ramp = Math.min(1, d / 8) * Math.min(1, (layout.foldLen - d) / 8);
          fold = Math.max(fold, ramp);
        }
      });
      segs.push({
        index: i, curve: c.curves[ci] * (0.35 + 0.65 * ease),
        fold: fold, bank: fold * c.foldDir, gate: gate,
        itemRow: i % 36 === 18,
        prop: (i % 5 === 0) ? c.prop : null,
        propSide: FG.hash2(i, circuitIdx) > 0.5 ? 1 : -1,
        propScale: 0.8 + FG.hash2(circuitIdx, i) * 0.7,
        hill: Math.sin(i / len * Math.PI * 4 + circuitIdx) * 0.5
      });
    }
    return { circuit: circuitIdx, layout: layoutIdx || 0, length: len,
      segments: segs, gateSegs: gateSegs };
  };
  FG.segmentAt = function (track, dist) {
    var i = Math.floor(dist) % track.length;
    if (i < 0) i += track.length;
    return track.segments[i];
  };
  // Loop outline for the minimap: a closed ribbon loop whose radius is
  // modulated by the circuit curve pattern, fold zones flagged per point.
  FG.trackOutline = function (track) {
    var c = FG.CIRCUITS[track.circuit], pts = [];
    for (var i = 0; i < track.length; i += 2) {
      var th = i / track.length * Math.PI * 2;
      var ci = Math.min(c.curves.length - 1,
        Math.floor(i / track.length * c.curves.length));
      var r = 1 + c.curves[ci] * 0.085 +
        0.16 * Math.sin(th * 3 + track.circuit * 1.7) +
        0.09 * Math.sin(th * 5 + track.circuit);
      pts.push({ x: Math.cos(th) * r * 1.25, y: Math.sin(th) * r,
        fold: track.segments[i].fold > 0.3, gate: track.segments[i].gate });
    }
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(function (p) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    });
    pts.forEach(function (p) {
      p.nx = (p.x - minX) / Math.max(0.001, maxX - minX);
      p.ny = (p.y - minY) / Math.max(0.001, maxY - minY);
    });
    return pts;
  };
})(typeof window !== 'undefined' ? window : globalThis);
