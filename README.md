[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/CheezyIcons/point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/CheezyIcons/point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Tide-Glass Observatory

A hand-painted point & click adventure, built for [make.fun's "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100, 50 places).

Maren Vance arrives at Fenwick Crag as the spring-tide rises and the observatory's beacon goes dark. Explore three painted scenes — the Cliffside Courtyard, the Kelp-Drowned Pier and the Astrolabe Dome — speak with Keeper Bramwell, find the Salt-Glass Prism and the Brass Lens, and rekindle the Astrolabe before midnight.

## Play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open http://localhost:8080). No network request, no build step: every file the game loads lives under `game/`.

- **Click** to walk, examine and use; **Tab / Enter** cycles hotspots.
- **WASD / Arrows** walk; **H** peeks at usable hotspots; **1–5** selects an inventory item to use on a hotspot; **Space** continues dialogue; **Esc** cancels.
- Find all 7 clues and rekindle the beacon to win.

## Contents

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`. It first checks the judged artifact: 3–4 screenshots, each a PNG/JPEG of at most 256 KiB, and fails loudly otherwise.
- `game/` — the static game (canvas, no engine): three scenes, two characters (Maren Vance, Keeper Bramwell), dialogue with choices, and a 5-slot inventory (Tide-Chart, Brass Oil Flask, Salt-Glass Prism, Brass Lens, Silver Tuning Fork).
- `screenshots/` — 4 real Chrome renders of the game: courtyard, pier, dome, victory. The first by name is the cover.
- `serve.ts` — serves `game/` locally for play-testing.
- `vendor/makefun-game.ts` — the kit's dossier builder, verbatim.

## Credits

Original game, art, sounds and names — made for this bounty. License: MIT.
