// Taking a fold gate: under the ribbon or over the top. Both pay out.
(function (root) {
  'use strict';
  var FG = root.FG = root.FG || {};
  FG.chooseRoute = function (state, racer, route) {
    var card = FG.choiceCard();
    if (route === 'under') {
      racer.surface = 'ceiling';
      racer.fx.boost = Math.max(racer.fx.boost, racer.kartIdx === 3 ? 3.2 : 2.4);
      racer.dist += 7; // the ceiling line skips two corners
      racer.charge = Math.min(100, racer.charge + 20);
      racer.underCount++;
      racer.score += card[0].bonus;
      if (racer.isPlayer) state.message = 'FOLD UNDER +' + card[0].bonus + ' \u2014 ceiling shortcut!';
    } else {
      racer.surface = 'floor';
      if (!racer.item) FG.giveItem(state, racer);
      racer.charge = Math.min(100, racer.charge + 30);
      racer.topCount++;
      racer.score += card[1].bonus;
      if (racer.isPlayer) state.message = 'STAY ON TOP +' + card[1].bonus + ' \u2014 item row x3!';
    }
    racer.lastRoute = route;
    state.events.push({ type: 'route', route: route, who: racer.name, t: state.raceTime });
    return route;
  };
  // Spend drift charge to flip your kart to the opposite surface.
  FG.flipSurface = function (state, racer) {
    if (racer.charge < 50) return false;
    racer.charge -= 50;
    racer.surface = racer.surface === 'ceiling' ? 'floor' : 'ceiling';
    racer.flipCount++;
    racer.fx.boost = Math.max(racer.fx.boost, 1.2);
    racer.fx.flipAnim = 0.6;
    racer.score += FG.CONFIG.score.flip;
    if (racer.isPlayer) state.message = 'FLIP! Now riding the ' + racer.surface + ' +' + FG.CONFIG.score.flip;
    state.events.push({ type: 'flip', who: racer.name, t: state.raceTime });
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
