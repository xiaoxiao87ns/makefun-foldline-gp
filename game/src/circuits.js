// The 8 circuits: distinct curve layouts, palettes, landmarks and props.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  // curves: signed bend strength per stretch (negative = left, positive = right)
  FG.CIRCUITS = [
    { name: 'Harbor Fold', landmark: 'lighthouse', prop: 'crate', foldDir: -1, length: 236,
      sky: ['#0a2a4a', '#1b6f8e'], horizon: '#ffb35c', ground: ['#14532d', '#1d7a4a'],
      road: ['#334155', '#475569'], edge: '#ffc93c', accent: '#19d3c5',
      curves: [0, 1.2, 0, -1.6, 0, 2.0, -0.8, 0, -2.2, 0.6, 0, 1.4] },
    { name: 'Volcano Ribbon', landmark: 'volcano', prop: 'rock', foldDir: 1, length: 248,
      sky: ['#2a0a12', '#7a1f1f'], horizon: '#ff7a3c', ground: ['#3a2418', '#5c3620'],
      road: ['#3f3a3a', '#57504d'], edge: '#ff9f1c', accent: '#ffc93c',
      curves: [0, -2.0, 1.4, 0, 2.4, -1.0, 0, -2.6, 0.8, 1.8, 0, -1.2] },
    { name: 'Aurora Ice', landmark: 'aurora', prop: 'pine', foldDir: -1, length: 228,
      sky: ['#06122e', '#123a6e'], horizon: '#7ef0c9', ground: ['#dbeafe', '#93c5fd'],
      road: ['#7dd3fc', '#bae6fd'], edge: '#ffffff', accent: '#a78bfa',
      curves: [0, 0.8, -0.8, 1.6, 0, -1.8, 2.2, 0, -0.6, 1.0, -2.0, 0] },
    { name: 'Canyon Crease', landmark: 'mesa', prop: 'cactus', foldDir: 1, length: 256,
      sky: ['#3a1c4e', '#c2512f'], horizon: '#ffd166', ground: ['#9a5b2e', '#c47b3a'],
      road: ['#6b4a35', '#86604a'], edge: '#ffe8b0', accent: '#19d3c5',
      curves: [0, 2.6, 0, -2.4, 1.2, -1.2, 0, 2.0, -2.8, 0, 1.6, -0.8] },
    { name: 'Lantern Night', landmark: 'pagoda', prop: 'lantern', foldDir: -1, length: 232,
      sky: ['#0b1030', '#33255e'], horizon: '#ff8fab', ground: ['#17301f', '#1f4d2e'],
      road: ['#2e2a4a', '#403a63'], edge: '#ffc93c', accent: '#ff8fab',
      curves: [0, -1.4, 2.2, 0, -2.2, 0.8, 1.8, 0, -1.0, 2.6, -1.6, 0] },
    { name: 'Pine Highlands', landmark: 'peak', prop: 'pine', foldDir: 1, length: 244,
      sky: ['#0e2a3a', '#2e7d6b'], horizon: '#ffe29a', ground: ['#14532d', '#22c55e'],
      road: ['#475569', '#64748b'], edge: '#ffffff', accent: '#ffc93c',
      curves: [0, 1.8, -2.4, 0, 1.0, 2.8, -1.4, 0, -2.0, 0.6, 2.2, -1.0] },
    { name: 'Dune Sea', landmark: 'dune', prop: 'palm', foldDir: -1, length: 240,
      sky: ['#123a6e', '#e08a3c'], horizon: '#ffe8b0', ground: ['#e5c07b', '#d9a441'],
      road: ['#8a6a48', '#a8845c'], edge: '#fff3d6', accent: '#19d3c5',
      curves: [0, -0.8, 1.0, -1.8, 0, 2.4, -2.2, 1.4, 0, -1.2, 0.8, 2.0] },
    { name: 'Storm Coast', landmark: 'windmill', prop: 'rock', foldDir: 1, length: 252,
      sky: ['#101c2e', '#33506e'], horizon: '#9fd8ef', ground: ['#1e3a3a', '#2a5c57'],
      road: ['#334155', '#4b6076'], edge: '#7ef0c9', accent: '#ffc93c',
      curves: [0, 2.2, -1.8, 2.8, 0, -2.6, 1.2, -1.0, 0, 2.4, -2.0, 0.8] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
