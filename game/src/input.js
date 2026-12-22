// Keyboard + click input. Menus, driving, gates, pause, screens.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.keys = {};
  FG.attachInput = function (canvas, getState, setState) {
    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      FG.keys[k] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) e.preventDefault();
      FG.audioInit();
      var state = getState();
      FG.handleKey(state, k, setState);
    });
    document.addEventListener('keyup', function (e) {
      FG.keys[e.key.toLowerCase()] = false;
    });
    canvas.addEventListener('click', function (e) {
      FG.audioInit();
      var state = getState();
      var rect = canvas.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width * 1280;
      var y = (e.clientY - rect.top) / rect.height * 800;
      FG.handleClick(state, x, y);
    });
  };
  FG.cycleMenu = function (state, dir) {
    var row = state.menuRow;
    if (row === 0) state.circuitIdx = (state.circuitIdx + dir + 8) % 8;
    else if (row === 1) state.kartIdx = (state.kartIdx + dir + 4) % 4;
    else if (row === 2) state.weatherIdx = (state.weatherIdx + dir + 6) % 6;
    else if (row === 3) state.layoutIdx = (state.layoutIdx + dir + 6) % 6;
    else state.difficulty = (state.difficulty + dir + 3) % 3;
    FG.setupRace(state);
    if (FG.sfx) FG.sfx('item', state.muted);
  };
  FG.handleKey = function (state, k) {
    if (k === 'n') { state.muted = !state.muted; return; }
    if (k === 'h') { state.help = !state.help; return; }
    if (state.help) return;
    if (state.phase === 'title') {
      if (k === 'arrowup' || k === 'w') state.menuRow = (state.menuRow + 4) % 5;
      else if (k === 'arrowdown' || k === 's') state.menuRow = (state.menuRow + 1) % 5;
      else if (k === 'arrowleft' || k === 'a') FG.cycleMenu(state, -1);
      else if (k === 'arrowright' || k === 'd') FG.cycleMenu(state, 1);
      else if (k === 'enter') { FG.startRace(state); if (FG.sfx) FG.sfx('count', state.muted); }
      else if (k === 'm') state.phase = 'atlas';
      else if (k === 'g') state.phase = 'garage';
      else if (k === 'l') state.phase = 'ledger';
    } else if (state.phase === 'race') {
      if (k === 'p') state.paused = !state.paused;
      else if (k === 'escape') { state.phase = 'title'; FG.setupRace(state); }
      else if (k === '1') state.racers[0].pendingRoute = 'under';
      else if (k === '2') state.racers[0].pendingRoute = 'top';
    } else if (state.phase === 'results') {
      if (k === 'enter') FG.startRace(state);
      else if (k === 'escape') { state.phase = 'title'; FG.setupRace(state); }
      else if (k === 'l') state.phase = 'ledger';
    } else { // atlas / garage / ledger
      if (k === 'escape' || k === 'm' || k === 'g') {
        state.phase = 'title'; FG.setupRace(state);
      } else if (k === 'enter') FG.startRace(state);
      else if (state.phase === 'atlas' && (k === 'arrowright' || k === 'd')) {
        state.circuitIdx = (state.circuitIdx + 1) % 8; FG.setupRace(state); state.phase = 'atlas';
      } else if (state.phase === 'atlas' && (k === 'arrowleft' || k === 'a')) {
        state.circuitIdx = (state.circuitIdx + 7) % 8; FG.setupRace(state); state.phase = 'atlas';
      }
    }
  };
  FG.handleClick = function (state, x, y) {
    if (state.phase === 'title') {
      for (var i = 0; i < 5; i++) {
        var ry = 300 + i * 56;
        if (x >= 440 && x <= 980 && y >= ry - 24 && y <= ry + 24) {
          state.menuRow = i;
          FG.cycleMenu(state, x < 750 ? -1 : 1);
          return;
        }
      }
      if (x >= 560 && x <= 940 && y >= 592 && y <= 654) FG.startRace(state);
    } else if (state.phase === 'results' || state.phase === 'ledger') {
      FG.startRace(state);
    } else if (state.phase === 'atlas') {
      var col = Math.floor((x - 36) / 308), row = Math.floor((y - 92) / 300);
      if (col >= 0 && col < 4 && row >= 0 && row < 2) {
        state.circuitIdx = row * 4 + col;
        FG.setupRace(state); state.phase = 'atlas';
      }
    }
  };
  FG.readPlayerInput = function (state) {
    var k = FG.keys;
    var steer = 0;
    if (k['arrowleft'] || k['a']) steer -= 1;
    if (k['arrowright'] || k['d']) steer += 1;
    if (state.racers[0].surface === 'ceiling') steer = -steer; // hanging: mirrored
    var input = {
      steer: steer,
      throttle: !!(k['arrowup'] || k['w']),
      brake: !!(k['arrowdown'] || k['s']),
      drift: !!k['shift'],
      useItem: !!k[' '],
      flip: !!k['f'],
      route: null
    };
    if (k[' ']) FG.keys[' '] = false; // one press, one item
    if (k['f']) FG.keys['f'] = false;
    return input;
  };
})(typeof window !== 'undefined' ? window : globalThis);
