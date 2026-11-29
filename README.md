# iron-ember-fighter-entry

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rizkijack/iron-ember-fighter-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rizkijack/iron-ember-fighter-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Iron & Ember** — a complete, original two-player fighting game for the browser. IRON, a slow gearwork sentinel with long reach and heavy damage, faces EMBER, a fast flame dancer with short reach and safe recovery, across a moonlit foundry rooftop. Best of three rounds, a 60-second timer, block and hitstun, hitstop on contact, and a winner banner at the end.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Open http://localhost:8080. P1: A/D move, W jump, S block, F/G/H light/heavy/special. P2: arrow keys move/jump/block, comma/period/slash light/heavy/special. Press Enter to start, R to rematch after a win.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` stages `game/` and `screenshots/` into the output dir and writes `dossier.json` with the kit's vendored `buildDossier`. The four screenshots in `screenshots/` are real browser renders of the game's own code (`?shot=` query parameters stage deterministic, rules-consistent scenes). Development helpers (`serve.ts`, `shots.json`) live outside `game/` and are not shipped as part of the deliverable.

## Structure

| File | Job |
| --- | --- |
| `game/src/config.js` | Fighter move tables and round rules |
| `game/src/input.js` | Keyboard mapping and per-frame intents |
| `game/src/fighter.js` | Fighter state machine and hit/hurt boxes |
| `game/src/round.js` | Hit detection, hitstop, rounds, best-of-three |
| `game/src/render.js` | Canvas stage, fighters, HUD, sparks, banners |
| `game/src/main.js` | Boot, fixed-step loop, deterministic shot scenes |

All art, names and code are original; no third-party assets, fonts or libraries at play time.

---

<sub>Entered on [make.fun](https://make.fun/?ref=37kydg3g&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
