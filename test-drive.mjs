// Headless logic tests for FOLDLINE GP. Loads the classic game scripts (the
// same files the browser runs) and drives the real race simulation,
// including autopilot full races on all 8 circuits.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const logicFiles = [
  'config.js', 'rng.js', 'circuits.js', 'racers.js', 'karts.js', 'items.js',
  'medals.js', 'cups.js', 'track.js', 'fold.js', 'choice.js', 'state.js',
  'physics.js', 'cpu.js', 'collisions.js', 'score.js', 'race.js', 'shots.js'
];
globalThis.FG = { sfx() {}, audioInit() {} };
for (const file of logicFiles) {
  vm.runInThisContext(readFileSync(join(here, 'game', 'src', file), 'utf8'), { filename: file });
}
const FG = globalThis.FG;

let passed = 0, failed = 0;
function check(name, condition, detail = '') {
  if (condition) { passed++; console.log(`ok   ${name}${detail ? ' - ' + detail : ''}`); }
  else { failed++; console.log(`FAIL ${name}${detail ? ' - ' + detail : ''}`); }
}

// --- Counts promised on the cover are exact in code and data. ---
check('counts: 8 circuits', FG.CIRCUITS.length === 8 && FG.CONFIG.counts.circuits === 8);
check('counts: 24 racers', FG.RACERS.length === 24 && FG.CONFIG.counts.racers === 24);
check('counts: 12 items', FG.ITEMS.length === 12 && FG.CONFIG.counts.items === 12);
check('counts: 96 medals', FG.medals().length === 96 && FG.MEDAL_CHECKS.length === 12);
check('counts: 1,152 cups', FG.cupCount() === 1152 &&
  FG.WEATHER.length === 6 && FG.KARTS.length === 4 && FG.FOLD_LAYOUTS.length === 6);
check('cup decomposition covers all combos', (() => {
  const seen = new Set();
  for (let i = 0; i < 1152; i++) {
    const c = FG.cupAt(i);
    seen.add(`${c.circuit}/${c.weather}/${c.kart}/${c.layout}`);
  }
  return seen.size === 1152;
})());
check('circuit names unique, curves differ', new Set(FG.CIRCUITS.map(c => c.name)).size === 8 &&
  new Set(FG.CIRCUITS.map(c => c.curves.join(','))).size === 8);
check('racer names unique, Vex first', new Set(FG.RACERS.map(r => r.name)).size === 24 &&
  FG.RACERS[0].name === 'Marshal Vex');
check('item names exact', FG.ITEMS.map(i => i.name).join('|') ===
  'Magnet Tow|Spring Tire|Ink Slick|Kite Sail|Anchor Drop|Mirror Shield|' +
  'Rocket Skate|Bubble Helm|Chain Hook|Fan Gust|Glue Patch|Star Bell');
check('count strip text', FG.countStrip() ===
  '8 CIRCUITS \u00b7 24 RACERS \u00b7 12 ITEMS \u00b7 96 MEDALS \u00b7 1,152 CUPS');
check('full title counts', FG.CONFIG.fullTitle.includes('8 circuits') &&
  FG.CONFIG.fullTitle.includes('1,152 cups'));
check('weather and layouts change physics numbers',
  new Set(FG.WEATHER.map(w => w.grip)).size > 3 &&
  new Set(FG.FOLD_LAYOUTS.map(l => l.gravity)).size > 3 &&
  FG.FOLD_LAYOUTS.some(l => l.gates.length === 3));

// --- Track and fold geometry. ---
{
  const track = FG.buildTrack(0, 0);
  check('track length matches circuit', track.length === FG.CIRCUITS[0].length &&
    track.segments.length === track.length);
  check('gates exist and fold follows them', track.gateSegs.length === 2 &&
    track.segments[track.gateSegs[0]].gate &&
    track.segments[track.gateSegs[0] + 10].fold > 0.5);
  check('item rows exist', track.segments.some(s => s.itemRow));
  check('props exist', track.segments.some(s => s.prop));
  const outline = FG.trackOutline(track);
  check('outline normalized', outline.every(p => p.nx >= 0 && p.nx <= 1 && p.ny >= 0 && p.ny <= 1) &&
    outline.some(p => p.fold) && outline.some(p => p.gate));
  check('fold gravity pulls downhill on floor', FG.foldGravity(-1, 'floor', 0) < 0 &&
    FG.foldGravity(1, 'floor', 0) > 0);
  check('ceiling gravity reverses and softens',
    FG.foldGravity(-1, 'ceiling', 0) > 0 &&
    Math.abs(FG.foldGravity(-1, 'ceiling', 0)) < Math.abs(FG.foldGravity(-1, 'floor', 0)));
  check('steep layout gravity stronger',
    Math.abs(FG.foldGravity(1, 'floor', 3)) > Math.abs(FG.foldGravity(1, 'floor', 4)));
}

// --- Choice card: both routes priced, both genuinely pay. ---
{
  const card = FG.choiceCard();
  check('choice card numbered OR', card.length === 2 && card[0].n === 1 && card[1].n === 2 &&
    card[0].bonus === 180 && card[1].bonus === 90 &&
    card[0].title === 'FOLD UNDER' && card[1].title === 'STAY ON TOP');
  const s1 = FG.newGame(); FG.startRace(s1); s1.countdown = 0;
  const p1 = s1.racers[0], d0 = p1.dist;
  FG.chooseRoute(s1, p1, 'under');
  check('under: ceiling, +180, shortcut jump, boost',
    p1.surface === 'ceiling' && p1.score === 180 && p1.dist > d0 + 5 && p1.fx.boost > 0 &&
    p1.underCount === 1);
  const s2 = FG.newGame(); FG.startRace(s2); s2.countdown = 0;
  const p2 = s2.racers[0];
  FG.chooseRoute(s2, p2, 'top');
  check('top: floor, +90, item, charge kept',
    p2.surface === 'floor' && p2.score === 90 && !!p2.item && p2.charge >= 30 &&
    p2.topCount === 1);
  check('vex intent telegraphs wall side', FG.vexIntent(s1).includes('WALL UP'));
}

// --- Surface flip spends charge, refuses when short. ---
{
  const s = FG.newGame(); FG.startRace(s);
  const p = s.racers[0];
  check('flip refused under 50 charge', FG.flipSurface(s, p) === false && p.surface === 'floor');
  p.charge = 80;
  check('flip floor to ceiling', FG.flipSurface(s, p) && p.surface === 'ceiling' &&
    p.charge === 30 && p.flipCount === 1 && p.score === 40);
  p.charge = 60;
  check('flip back to floor', FG.flipSurface(s, p) && p.surface === 'floor');
}

// --- Every item does something real. ---
{
  for (const item of FG.ITEMS) {
    const s = FG.newGame(); FG.startRace(s); s.countdown = 0; s.raceTime = 10;
    s.racers.forEach((r, i) => { r.dist = 100 - i * 4; r.x = 0; });
    const before = JSON.stringify(s.racers.map(r => [r.x, r.fx.boost, r.fx.shield,
      r.fx.slow, r.fx.tow, r.fx.hop, r.fx.kite, r.fx.star])) + s.hazards.length;
    const name = FG.applyItem(s, s.racers[3], item.id);
    const after = JSON.stringify(s.racers.map(r => [r.x, r.fx.boost, r.fx.shield,
      r.fx.slow, r.fx.tow, r.fx.hop, r.fx.kite, r.fx.star])) + s.hazards.length;
    check(`item works: ${item.name}`, name === item.name && before !== after &&
      s.racers[3].itemsUsed === 1);
  }
  const s = FG.newGame(); FG.startRace(s);
  check('giveItem returns a real item', !!FG.itemById(FG.giveItem(s, s.racers[0])));
}

// --- Physics: drive, drift charge, walls, reverse. ---
{
  const s = FG.newGame(); FG.startRace(s); s.countdown = 0;
  const p = s.racers[0];
  for (let i = 0; i < 180; i++) {
    FG.update(s, 1 / 60, { steer: 0, throttle: true, brake: false, drift: false });
  }
  check('throttle moves the kart', p.dist > 20 && p.speed > 8, `dist ${p.dist.toFixed(1)}`);
  const chargeBefore = p.charge;
  for (let i = 0; i < 120; i++) {
    FG.update(s, 1 / 60, { steer: 1, throttle: true, brake: false, drift: true });
  }
  check('drift builds fold charge', p.charge > chargeBefore || p.driftBoosts > 0,
    `charge ${p.charge.toFixed(0)} boosts ${p.driftBoosts}`);
  p.x = 1.54; p.speed = 12;
  FG.stepRacer(s, p, { steer: 1, throttle: true, brake: false, drift: false }, 1 / 30);
  check('wall clamps and bounces gently', p.x <= 1.55 && p.speed > 6);
  const s2 = FG.newGame(); FG.startRace(s2); s2.countdown = 0;
  for (let i = 0; i < 90; i++) {
    FG.update(s2, 1 / 60, { steer: 0, throttle: false, brake: true, drift: false });
  }
  check('brake becomes reverse', s2.racers[0].speed < 0);
}

// --- Grid, positions, laps. ---
{
  const s = FG.newGame(); FG.startRace(s);
  check('grid is 8 with Vex present', s.racers.length === 8 &&
    s.racers.some(r => r.name === 'Marshal Vex') && s.racers[0].isPlayer);
  check('countdown holds the grid', (() => {
    const d = s.racers[0].dist;
    FG.update(s, 1 / 60, { steer: 0, throttle: true, brake: false, drift: false });
    return s.racers[0].dist === d && s.countdown < 3.2;
  })());
  s.racers.forEach((r, i) => { r.dist = 500 - i * 10; });
  check('positions sort by distance', FG.positions(s)[0] === s.racers[0] &&
    FG.playerPos(s) === 1);
  s.racers[0].dist = s.track.length * 1.5;
  check('lapOf reads lap 2', FG.lapOf(s, s.racers[0]) === 2);
  s.racers[0].dist = s.track.length * 5;
  check('lapOf clamps to 3', FG.lapOf(s, s.racers[0]) === 3);
}

// --- Collisions shove, never spin out. ---
{
  const s = FG.newGame(); FG.startRace(s);
  const a = s.racers[0], b = s.racers[1];
  a.dist = 50; b.dist = 50.3; a.x = 0; b.x = 0.2; a.speed = 14; b.speed = 10;
  FG.resolveCollisions(s);
  check('bump separates karts and swaps speed', Math.abs(a.x - b.x) > 0.2 &&
    a.speed < 14 && b.speed > 10);
}

// --- Autopilot full races: every circuit, player finishes, CPU credible. ---
for (let c = 0; c < 8; c++) {
  const s = FG.simulateRace(c);
  const p = s.racers[0];
  check(`autopilot finishes ${FG.CIRCUITS[c].name}`,
    s.phase === 'results' && p.finished && p.lapTimes.length === 3,
    `P${FG.playerPos(s)} ${FG.fmtTime(p.finishTime)} score ${p.score}`);
  check(`both routes used on ${FG.CIRCUITS[c].name}`, p.underCount > 0 && p.topCount > 0,
    `under ${p.underCount} top ${p.topCount}`);
  check(`CPU race credibly on ${FG.CIRCUITS[c].name}`,
    s.racers.filter(r => r.dist > s.track.length * 2.4).length >= 7 &&
    s.racers.some(r => r.itemsUsed > 0));
}
{
  // Weather + layout + kart variants also complete.
  const s = FG.simulateRace(3, { kartIdx: 2, weatherIdx: 1, layoutIdx: 5, difficulty: 2 });
  check('rain/Vex-layout/heavy-kart race finishes', s.racers[0].finished,
    `P${FG.playerPos(s)} ${FG.fmtTime(s.racers[0].finishTime)}`);
  const table = FG.resultsTable(s);
  check('results table points', table.length === 8 && table[0].points === 25 &&
    table[7].points === 4);
  check('score lines arithmetic present', FG.scoreLines(s).length === 7 &&
    FG.scoreLines(s)[6].includes(String(s.racers[0].score)));
  check('medal checks evaluate', FG.medalChecksMet(s).length === 12 &&
    FG.medalChecksMet(s)[0] === true);
}

// --- Determinism: same seed, same race. ---
{
  const a = FG.simulateRace(2, { seed: 777 });
  const b = FG.simulateRace(2, { seed: 777 });
  check('deterministic simulation',
    a.racers[0].finishTime === b.racers[0].finishTime &&
    a.racers[0].score === b.racers[0].score &&
    FG.playerPos(a) === FG.playerPos(b));
}

// --- Screenshot poses are honest states. ---
{
  const cover = FG.shotScene('cover');
  check('cover pose: P3 lap 2 choice open', FG.playerPos(cover) === 3 &&
    FG.lapOf(cover, cover.racers[0]) === 2 && cover.choiceOpen &&
    cover.racers[0].surface === 'ceiling');
  check('atlas/garage/ledger poses', FG.shotScene('atlas').phase === 'atlas' &&
    FG.shotScene('garage').phase === 'garage' &&
    FG.shotScene('ledger').phase === 'ledger' &&
    FG.shotScene('ledger').ledgerMedals === 71);
}

// --- Files: screenshots, no external refs, no CJK, source count. ---
{
  const shots = readdirSync(join(here, 'screenshots')).filter(f => /\.jpe?g$/i.test(f));
  check('exactly 4 screenshots', shots.length === 4, shots.join(', '));
  for (const shot of shots) {
    const size = statSync(join(here, 'screenshots', shot)).size;
    check(`screenshot ${shot} <= 262144B`, size <= 262144, `${size}B`);
  }
  const srcFiles = readdirSync(join(here, 'game', 'src')).filter(f => f.endsWith('.js'));
  check('28-34 single-job source files', srcFiles.length >= 28 && srcFiles.length <= 34,
    `${srcFiles.length} files`);
  let clean = true, detail = '';
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else {
        const text = readFileSync(path, 'utf8');
        if (/https?:\/\//.test(text)) { clean = false; detail = path + ' has URL'; }
        if (/[\u3400-\u9fff\uf900-\ufaff]/.test(text)) { clean = false; detail = path + ' has CJK'; }
      }
    }
  };
  walk(join(here, 'game'));
  check('game/ offline, zero CJK, no URLs', clean, detail);
  check('owner.json wallet', JSON.parse(readFileSync(join(here, 'owner.json'), 'utf8')).wallet ===
    'FPdq3g8rnXdteUc6PkjxLf8GjxPb2Y4Ad4SjJzfQ9wrh');
  check('.makefun/owner.json wallet',
    JSON.parse(readFileSync(join(here, '.makefun', 'owner.json'), 'utf8')).wallet ===
    'FPdq3g8rnXdteUc6PkjxLf8GjxPb2Y4Ad4SjJzfQ9wrh');
  check('index loads every source file', (() => {
    const html = readFileSync(join(here, 'game', 'index.html'), 'utf8');
    return srcFiles.every(f => html.includes(`src/${f}`));
  })());
  check('main.ts output rule', (() => {
    const main = readFileSync(join(here, 'main.ts'), 'utf8');
    return main.includes('MAKEFUN_OUTPUT_DIR') && main.includes("join(process.cwd(), 'output')");
  })());
  check('README badges and counts', (() => {
    const readme = readFileSync(join(here, 'README.md'), 'utf8');
    return (readme.match(/make\.fun\/badge/g) || []).length === 3 &&
      readme.includes('best-kart-racer-game-20261222-1600') &&
      readme.includes('1,152 cups');
  })());
  check('LICENSE present', existsSync(join(here, 'LICENSE')));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
