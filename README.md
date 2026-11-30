# iron-ember-fighter-entry

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rizkijack/iron-ember-fighter-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rizkijack/iron-ember-fighter-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Iron & Ember** — a complete, original two-player fighting game for the browser. IRON, a slow gearwork sentinel with long reach and heavy damage, faces EMBER, a fast flame dancer with short reach and safe recovery, across a moonlit foundry rooftop. Best of three rounds, a 60-second timer, block and hitstun, hitstop on contact, and a winner banner at the end.

## v2 — what changed

The first build read as a wide, empty sky with two tiny figures low in frame. Version 2 fixes that at the source:

- One `RULES.scale = 1.86` drives sprite art, hurtboxes, hitboxes, reach arcs, sparks and knockback. Fighters now stand roughly 235–250 px tall against the 576 px canvas, with the floor at y=520 and a 364 px starting gap.
- The stage is a dark, low-contrast foundry rooftop: steel rails, process pipes, two turning gears, chimney stacks with faint smoke, tanks, an overhead service gantry, plate seams and foreground hardware. The skyline is taller and the moon smaller and dimmer; the sky no longer dominates.
- IRON is steel blue with a glowing furnace core and dark keylines; EMBER is flame red-orange with a hot scarf and swept flame hair. Both silhouettes read at a glance.
- The HUD is rebuilt: 24 px health bars with names and correctly aligned numeric HP, round pips, a larger timer with a round label, attack-name reach labels, floor reach rulers, and bigger hit/block sparks that land on the opponent's body.
- Mechanics are unchanged: best of three, timer, jump, block, light/heavy/special with startup/active/recovery, hitstun, blockstun, hitstop, combo damage scaling, KO, winner banner and R to rematch.

## Run it

```sh
node serve.ts --port 8081
```

Open http://127.0.0.1:8081. P1: A/D move, W jump, S block, F/G/H light/heavy/special. P2: arrow keys move/jump/block, comma/period/slash light/heavy/special. Press Enter to start, R to rematch after a win.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` stages `game/` and `screenshots/` into the output dir and writes `dossier.json` with the kit's vendored `buildDossier`. The four screenshots in `screenshots/` are real headless-Chrome renders of the game's own code (`?shot=` query parameters stage deterministic, rules-consistent scenes). Development helpers (`serve.ts`, `shots.json`, `../capture_fight.py`) live outside `game/` and are not shipped as part of the deliverable.

## Structure

| File | Job |
| --- | --- |
| `game/src/config.js` | Fighter move tables, palette and round rules, including the master art scale |
| `game/src/input.js` | Keyboard mapping and per-frame intents |
| `game/src/fighter.js` | Fighter state machine and scale-derived hit/hurt boxes |
| `game/src/round.js` | Hit detection, hitstop, rounds, best-of-three |
| `game/src/render.js` | Canvas foundry stage, enlarged fighters, HUD, reach arcs, sparks, banners |
| `game/src/main.js` | Boot, fixed-step loop, deterministic shot scenes |

All art, names and code are original; no third-party assets, fonts or libraries at play time.

---

<sub>Entered on [make.fun](https://make.fun/?ref=37kydg3g&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
