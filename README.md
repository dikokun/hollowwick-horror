# HOLLOWWICK

A top-down horror game for the make.fun "Make the best horror game" bounty.

You are the last lamplighter in a rotting manor of five rooms: the Foyer, the Cellar, the Chapel, the Greenhouse, and the Belfry. Your torch cone reveals the rooms — and attracts the Wick-Thief, the thing in the dark that wants your light. Torch oil is scarce; douse the flame to hide, but you go blind. Find the brass key in each room, reach the door, and escape the Belfry at dawn. Three wick-hearts; the third touch puts the wick out.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step.

- WASD — move
- Mouse — aim the torch
- Shift — run (louder)
- F — douse / relight the torch

## Source layout

- `game/src/world.js` — the five zones, walls, props, collision
- `game/src/monster.js` — the Wick-Thief: drift, suspicion, hunt, feed
- `game/src/render.js` — rooms, torch light-mask, HUD, vignette
- `game/src/audio.js` — procedural drone, heartbeat, sting (no audio files)
- `game/src/main.js` — game loop, input, zones, death and escape

MIT licensed. Original idea, art, sounds, and names.

[![make.fun · best-horror-game-20261220-1600](https://make.fun/badge/best-horror-game-20261220-1600.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![rank](https://make.fun/badge/best-horror-game-20261220-1600/dikokun/hollowwick-horror/rank.svg)](https://make.fun/bounty/best-horror-game-20261220-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![reward](https://make.fun/badge/best-horror-game-20261220-1600/dikokun/hollowwick-horror/reward.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
