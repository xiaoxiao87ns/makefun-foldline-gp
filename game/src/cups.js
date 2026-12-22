// 1,152 cups = 8 circuits x 6 weather x 4 karts x 6 fold layouts.
// Weather and fold layout both change real physics numbers.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.WEATHER = [
    { name: 'Clear', grip: 1.0, top: 1.0, note: 'dry ribbon' },
    { name: 'Rain', grip: 0.82, top: 0.97, note: 'slick folds, longer drifts' },
    { name: 'Snow', grip: 0.78, top: 0.95, note: 'soft edges, slow walls' },
    { name: 'Tailwind', grip: 1.0, top: 1.06, note: 'wind down the straights' },
    { name: 'Heat Haze', grip: 1.05, top: 0.99, note: 'sticky tarmac' },
    { name: 'Moonlit', grip: 0.95, top: 1.02, note: 'cool night ribbon' }
  ];
  FG.FOLD_LAYOUTS = [
    { name: 'Classic Crease', foldLen: 42, gravity: 1.0, gates: [0.30, 0.65] },
    { name: 'Double Fold', foldLen: 34, gravity: 1.1, gates: [0.22, 0.52, 0.80] },
    { name: 'Long Ceiling', foldLen: 58, gravity: 0.95, gates: [0.35, 0.72] },
    { name: 'Steep Wall', foldLen: 38, gravity: 1.3, gates: [0.28, 0.62] },
    { name: 'Gentle Ribbon', foldLen: 46, gravity: 0.8, gates: [0.32, 0.68] },
    { name: 'Vex Special', foldLen: 50, gravity: 1.2, gates: [0.25, 0.55, 0.85] }
  ];
  FG.cupCount = function () {
    return FG.CIRCUITS.length * FG.WEATHER.length * FG.KARTS.length * FG.FOLD_LAYOUTS.length;
  };
  FG.cupAt = function (i) {
    var layout = i % 6, kart = Math.floor(i / 6) % 4,
      weather = Math.floor(i / 24) % 6, circuit = Math.floor(i / 144) % 8;
    return { circuit: circuit, weather: weather, kart: kart, layout: layout,
      name: FG.CIRCUITS[circuit].name + ' ' + FG.WEATHER[weather].name + ' Cup' };
  };
})(typeof window !== 'undefined' ? window : globalThis);
