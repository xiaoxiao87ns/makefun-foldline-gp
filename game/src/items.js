// 12 physical items: every one visibly changes a kart or the track.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.ITEMS = [
    { id: 'magnet', name: 'Magnet Tow', glyph: 'U', color: '#ff5d5d', desc: 'Tow rope to the kart ahead.' },
    { id: 'spring', name: 'Spring Tire', glyph: 'S', color: '#ffc93c', desc: 'Bounce-hop the fold lip.' },
    { id: 'ink', name: 'Ink Slick', glyph: 'I', color: '#334155', desc: 'Ink pool; rivals slide.' },
    { id: 'kite', name: 'Kite Sail', glyph: 'K', color: '#38bdf8', desc: 'Kite yanks you forward.' },
    { id: 'anchor', name: 'Anchor Drop', glyph: 'A', color: '#94a3b8', desc: 'Anchor pins the leader.' },
    { id: 'mirror', name: 'Mirror Shield', glyph: 'M', color: '#e2e8f0', desc: 'Mirror reflects a hit.' },
    { id: 'rocket', name: 'Rocket Skate', glyph: 'R', color: '#f97316', desc: 'Rocket boost, big flames.' },
    { id: 'bubble', name: 'Bubble Helm', glyph: 'B', color: '#7dd3fc', desc: 'Bubble shrugs off hits.' },
    { id: 'chain', name: 'Chain Hook', glyph: 'C', color: '#a8a29e', desc: 'Chain reels you forward.' },
    { id: 'fan', name: 'Fan Gust', glyph: 'F', color: '#2dd4bf', desc: 'Gust shoves rivals aside.' },
    { id: 'glue', name: 'Glue Patch', glyph: 'G', color: '#a3e635', desc: 'Glue slows who crosses.' },
    { id: 'bell', name: 'Star Bell', glyph: '*', color: '#fde047', desc: 'Golden invincible boost.' }
  ];
  FG.itemById = function (id) {
    for (var i = 0; i < FG.ITEMS.length; i++) if (FG.ITEMS[i].id === id) return FG.ITEMS[i];
    return null;
  };
  // Apply an item. Returns a short event string; mutates real race state.
  FG.applyItem = function (state, racer, itemId) {
    var item = FG.itemById(itemId);
    if (!item) return null;
    var sorted = FG.positions(state);
    var ahead = null, leader = sorted[0];
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i].dist > racer.dist + 0.5) { ahead = sorted[i]; break; }
    }
    var fx = racer.fx;
    switch (itemId) {
      case 'magnet': fx.tow = 2.4; fx.towTarget = ahead ? ahead.name : null; break;
      case 'spring': fx.hop = 0.9; fx.boost = Math.max(fx.boost, 1.1); racer.charge += 15; break;
      case 'ink': state.hazards.push({ dist: racer.dist - 2, x: racer.x, kind: 'ink', owner: racer.name }); break;
      case 'kite': fx.boost = Math.max(fx.boost, 1.8); fx.kite = 1.8; break;
      case 'anchor': if (leader && leader !== racer && leader.fx.shield <= 0) leader.fx.slow = Math.max(leader.fx.slow, 1.6); break;
      case 'mirror': fx.shield = 6; break;
      case 'rocket': fx.boost = Math.max(fx.boost, 2.2); fx.flame = 2.2; break;
      case 'bubble': fx.shield = Math.max(fx.shield, 5); fx.bubble = 5; break;
      case 'chain': fx.tow = 1.6; if (ahead) ahead.fx.slow = Math.max(ahead.fx.slow, 0.7); break;
      case 'fan': state.racers.forEach(function (r) {
        if (r !== racer && Math.abs(r.dist - racer.dist) < 6) { r.x += (r.x >= racer.x ? 0.55 : -0.55); r.fx.gust = 0.8; }
      }); break;
      case 'glue': state.hazards.push({ dist: racer.dist - 2, x: racer.x, kind: 'glue', owner: racer.name }); break;
      case 'bell': fx.boost = Math.max(fx.boost, 2.6); fx.star = 2.6; fx.shield = Math.max(fx.shield, 2.6); break;
    }
    racer.itemsUsed++;
    if (racer.isPlayer) state.message = item.name + '!';
    state.events.push({ type: 'item', item: itemId, who: racer.name, t: state.raceTime });
    return item.name;
  };
  FG.giveItem = function (state, racer) {
    var idx = Math.floor(state.rng() * FG.ITEMS.length) % FG.ITEMS.length;
    racer.item = FG.ITEMS[idx].id;
    return racer.item;
  };
})(typeof window !== 'undefined' ? window : globalThis);
