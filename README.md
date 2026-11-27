# Gobble Dash — Tom's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/blue-tama/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/blue-tama/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01) on make.fun.

Tom the turkey is on the Thanksgiving menu, and the farmer is coming for
him. Outrun the farmer from the farmyard, through the barn, and out the
kitchen door — 1,500 metres to freedom.

## How to play

- **SPACE / ↑ / W** — jump fences, crates and ovens
- **↓ / S** — slide under hanging knives, hooks and rolling pins
- **SHIFT / X** — dash away from the farmer (2s cooldown)
- **H** — hide in a haystack while the farmer searches (leave too soon
  and he lunges! Sneaking past him is worth +50)
- **P** — pause, **M** — mute, **ENTER** or click — start / run again

Grab corn for points (golden corn is worth 50), finish a stage for a
bonus, and watch the farmer meter at the bottom: if he closes in, dash
or hide. Three hearts — every stumble costs one and lets him gain.

## What's inside

- `game/index.html` + `game/style.css` — the page shell
- `game/js/main.js` — game loop and state machine (title, playing,
  paused, caught, escaped)
- `game/js/turkey.js` — the player: run, jump, slide, dash, hide
- `game/js/farmer.js` — the farmer AI: chase, search, lunge, shortcut
- `game/js/world.js` — stages, obstacle spawner, corn, collisions
- `game/js/render.js` — all art drawn in code (no image assets)
- `game/js/audio.js` — WebAudio synth sounds and a plucked melody
- `game/js/config.js` — physics, stages and the autumn palette
- `game/js/input.js` — keyboard and mouse input
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library

Play it locally: serve `game/` with any static server
(`npx serve game` or `node serve.ts` from the kit) and open it in a
desktop browser. No network requests, no build step, no libraries.

## Screenshots

1. Title screen — Tom, ready to run
2. The farmyard — farmer chasing, HUD live
3. The kitchen — oven and carving knives
4. Escaped! — Tom made it to the woods
