# FOLDLINE GP: the track folds under you - ride the ceiling shortcut, or stay on top for the item row · 8 circuits · 24 racers · 12 items · 96 medals · 1,152 cups

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/xiaoxiao87ns/makefun-foldline-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/xiaoxiao87ns/makefun-foldline-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

The circuit is a giant folding ribbon, and **Marshal Vex** — the fold-keeper racing against you — folds it while you drive. His intent is telegraphed in the purple banner ("VEX WILL FOLD THE NEXT STRAIGHT — LEFT WALL UP"), then the road ahead banks hard, its edge rises into a rideable wall, a ceiling ribbon swings overhead, and gravity starts pulling every kart sideways downhill. Karts drive **on the folded wall** and hang **under the ceiling**, where gravity reverses and the sky swaps tones with the ground.

At every **fold gate** a numbered choice card prices both routes, and both are good:

- **1 FOLD UNDER +180** — ceiling shortcut, gravity boost, skip 2 corners, no item row
- **2 STAY ON TOP +90** — item row x3, drift charge kept +30, longer safer line

Steer into the gold or teal lane, or press **1/2**. Drifting builds **fold charge**; spend 50 with **F** and your kart flips to the opposite surface, floor to ceiling or back. Nothing punishes you: walls bounce gently, bumps shove, and both gate routes pay out.

## The racing

Countdown grid start, 8 karts per race (you + 7 CPU including Vex) drawn from a named roster of **24 racers**, 3 laps, live position, lap and total timing, minimap with gold fold zones, speedometer, item pickup and use, drift boost, pause, restart, results podium with championship points (25/18/15/12/10/8/6/4) and full score arithmetic. CPU drivers follow the racing line, avoid walls and traffic, drift bends, use items, pick fold routes (behind = gamble under, ahead = top for items) and rubber-band mildly.

- **8 circuits** — Harbor Fold, Volcano Ribbon, Aurora Ice, Canyon Crease, Lantern Night, Pine Highlands, Dune Sea, Storm Coast — each with its own curve layout, palette, landmark (lighthouse, volcano, aurora, mesa, pagoda, peak, dune, windmill) and trackside props.
- **4 karts** — Crease Runner (balanced), Wall Skater (grip/drift), Ribbon Ox (top speed, barges), Ceiling Moth (longer ceiling boost).
- **12 items**, all physical and visible: Magnet Tow, Spring Tire, Ink Slick, Kite Sail, Anchor Drop, Mirror Shield, Rocket Skate, Bubble Helm, Chain Hook, Fan Gust, Glue Patch, Star Bell. CPU racers use them too.
- **96 medals** — 8 circuits x 12 named checks (finish, podium, win, ceiling shortcut, stay on top, surface flip, drift boost x3, use 3 items, beat Marshal Vex, clean lap, par lap, score 900+).
- **1,152 cups** — 8 circuits x 6 weather x 4 karts x 6 fold layouts. Weather changes grip and top speed; fold layout moves the gates, lengthens the ceiling and steepens Vex's gravity.

## Controls

- **Arrows / WASD**: steer, throttle, brake / reverse (steering mirrors while you hang from the ceiling)
- **Shift**: drift (builds fold charge, release for boost)
- **Space**: use item · **F**: flip surface (50 charge) · **1/2**: fold-gate route
- **Enter**: start / race again · **P**: pause · **M**: circuit atlas · **G**: garage · **L**: ledger · **H**: help · **N**: mute · **Esc**: menu
- Mouse clicks work in the menus and atlas.

## Content counts

**8 circuits · 24 racers · 12 items · 96 medals · 1,152 cups** — exact in the circuit, racer, item, medal and cup data and checked by `test-drive.mjs`, which also verifies fold gravity on floor and ceiling, both choice routes, surface flips, every item effect, CPU and autopilot full-race completion on all 8 circuits, position/lap logic, determinism, no external references, and screenshot count/size.

## Tech notes

Static files, no build step, no network: open `game/index.html` in a desktop browser (works from `file://`). Canvas 1280x800 pseudo-3D segment projection, 33 single-job classic scripts under `game/src/` (config, rng, circuits, racers, karts, items, medals, cups, track, fold, choice, state, physics, cpu, collisions, score, race, draw-utils, sky, props-art, kart-art, road, minimap, choice-card, hud, screens, atlas, garage, ledger, audio, shots, input, main). Procedural WebAudio: engine hum, item chimes, gate arpeggios, flip sweeps, bumps. Screenshots are deterministic real renders via `?shot=cover|atlas|garage|ledger`. `node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `./output`) and writes `dossier.json` with the kit's `buildDossier`. MIT licensed.
