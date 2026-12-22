// 24 named racers; 8 take the grid each race. Marshal Vex folds the track.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  var raw = [
    ['Marshal Vex', '#8b5cf6', 0.98], ['Pippa Vale', '#ff5d5d', 0.92],
    ['Odo Crane', '#19d3c5', 0.90], ['Mira Sol', '#ffc93c', 0.94],
    ['Juno Park', '#34d399', 0.89], ['Tito Fern', '#f97316', 0.87],
    ['Sable Wren', '#e2e8f0', 0.91], ['Koda Reed', '#38bdf8', 0.88],
    ['Ivy Thorne', '#a3e635', 0.86], ['Rocco Flint', '#fb7185', 0.90],
    ['Nia Harbor', '#2dd4bf', 0.93], ['Felix Dune', '#facc15', 0.85],
    ['Opal Quinn', '#f0abfc', 0.89], ['Hugo Marsh', '#84cc16', 0.84],
    ['Lena Frost', '#93c5fd', 0.92], ['Caspian Lo', '#fda4af', 0.87],
    ['Rhea Bolt', '#fde047', 0.95], ['Amos Pine', '#4ade80', 0.83],
    ['Vera Gale', '#c4b5fd', 0.91], ['Silas Cove', '#67e8f9', 0.86],
    ['Tara Ember', '#fdba74', 0.90], ['Milo Quill', '#a5b4fc', 0.85],
    ['Zara Noll', '#f9a8d4', 0.88], ['Elio March', '#6ee7b7', 0.84]
  ];
  FG.RACERS = raw.map(function (r, i) {
    return { id: i, name: r[0], color: r[1], skill: r[2], number: i + 1,
      trait: ['folds the ribbon', 'late braker', 'drift artist', 'item hunter',
        'ceiling rider', 'wall hugger', 'steady line', 'boost keeper'][i % 8] };
  });
  FG.VEX = FG.RACERS[0];
})(typeof window !== 'undefined' ? window : globalThis);
