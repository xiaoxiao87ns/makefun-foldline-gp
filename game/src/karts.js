// 4 selectable karts with genuinely different handling.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.KARTS = [
    { name: 'Crease Runner', color: '#ff5d5d', top: 16.4, accel: 8.6, grip: 1.0, drift: 1.0,
      desc: 'Balanced folder. Honest speed, honest grip.' },
    { name: 'Wall Skater', color: '#19d3c5', top: 15.6, accel: 9.4, grip: 1.22, drift: 1.35,
      desc: 'Light and grippy. Charges folds fast on walls.' },
    { name: 'Ribbon Ox', color: '#ffc93c', top: 17.4, accel: 7.4, grip: 0.86, drift: 0.8,
      desc: 'Heavy top speed. Barges through traffic.' },
    { name: 'Ceiling Moth', color: '#a78bfa', top: 16.0, accel: 8.2, grip: 1.08, drift: 1.15,
      desc: 'Born upside down. Ceiling boost lasts longer.' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
