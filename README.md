# Sunny Plot — a tiny garden game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/jarvis-yim/makefun-gardening-20261202-sunnyplot/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/jarvis-yim/makefun-gardening-20261202-sunnyplot/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Sunny Plot is an original gardening game for the make.fun best gardening game bounty. Plant beans, tomatoes and pumpkins in 24 beds, water them, harvest when ripe, and shoo aphids before nightfall. Fourteen days across Spring and Summer, three hearts, and a final score at season end.

## How to play

- Click a bed to use the selected tool, or move the gardener with arrows / WASD and press Enter.
- Keys 1–4 pick Plant, Water, Harvest, Shoo. Keys Z / X / C pick bean, tomato, pumpkin seeds.
- Space (or the End Day button) ends the day: water refills, seeds arrive, aphids eat unguarded crops.
- Beans ripen in 2 watered days (+6), tomatoes in 3 (+12), pumpkins in 5 (+25).

## Run it

Serve `game/` with any static server, for example `node serve.ts`, then open http://localhost:8080 in a desktop browser. No network requests, no build step.

## Entry

`main.ts` (Node standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit library.
