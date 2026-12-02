# Ember Moth — Lantern Run

[![make.fun competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Kivye/ember-moth-lantern-run/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Kivye/ember-moth-lantern-run/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun Best Arcade Game](https://make.fun/bounty/best-arcade-game-20261201-2000) competition.

Luma the lantern moth flies through a night garden, gathering embers and dodging falling ash. 12 waves, 5 ember kinds (worth 10–150 points), combo multiplier up to x8, graze-to-charge Overdrive (8 seconds of double points), and Shield / Magnet / Slowglow power-ups. 3 lives; every death tells you what caught you.

## Play

Open `game/index.html` in a desktop browser (or run `npx serve game` / any static server). Move with keyboard (arrows / WASD) or mouse. Collect embers, dodge ash shards and cinder drifters (from wave 4). Press R to restart instantly.

## Files

- `main.ts` — entry program (Node 22): copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`
- `game/` — the playable game as static files (no network requests, no build step)
- `screenshots/` — 4 real renders of the game's own code
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `serve.ts` — local static server for play-testing
- `shots.json` — screenshot recipe

## License

MIT — see [LICENSE](LICENSE).
