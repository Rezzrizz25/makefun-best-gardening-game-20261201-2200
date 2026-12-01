# Sunnypatch Garden 🌱

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Rezzrizz25/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Rezzrizz25/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete little gardening game, built for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200). Plant, water and harvest across four seasons — and mind the dry days, or your crops wither.

Play it free on make.fun, or open `game/index.html` in a desktop browser. It plays offline from its own files, with no network requests.

## How to play

- **Plant** — pick a seed in the seed box (keys `1`–`5`), click a plot.
- **Water** — watering can (`W`), click a plot. A crop only grows on a day its soil was wet. The can holds 6 waterings; refill free at the well (`R`).
- **Harvest** — harvest hand (`H`), click a ripe crop. Sell the basket (`S`) for coins.
- **End the day** — `Space`. Moisture falls overnight; two dry days in a row wither a crop.
- **Keyboard** — arrow keys move the plot cursor, `Enter` uses the tool, `H` help, `M` mute.

## The depth

- **Five crops on five schedules** — Sunny Radish (2 days) up to Moon Pumpkin (7 days).
- **Water and soil carry between days** — moisture falls overnight, harvested soil stays damp for the next sowing.
- **Every season has a star crop that pays double** — Spring ★ Sunny Radish, Summer ★ Sun Tomato, Autumn ★ Moon Pumpkin, Winter ★ Butter Lettuce. The Golden Carrot pays steadily in every season.
- **A goal with a deadline** — earn 250c by the end of Autumn (Day 24).

## Files

- `game/` — the game itself: `index.html` plus `src/` modules, one job each (`layout`, `crops`, `garden`, `render`, `input`, `audio`, `shots`, `main`).
- `screenshots/` — four real renders of the game's own code.
- `main.ts` — the Node 22 hand-in program; writes `game/`, `screenshots/` and `dossier.json` to `/output`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Play it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

or serve `game/` with any static server and open it in desktop Chrome.

Built with [make.fun](https://make.fun/r/v4m1pbv2) — join with my referral link: https://make.fun/r/v4m1pbv2
