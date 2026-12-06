# The Lighthouse Keeper's Last Light

[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000/932798562-hash/makefun-point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000/932798562-hash/makefun-point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point and click adventure, drawn by hand on canvas. Dusk is falling over a cliff
and the lighthouse lamp is dark. Milo, the old keeper, has to light it before night
falls — or the ship waiting out in the fog will not see the rocks.

## How to play

Click a hotspot and Milo walks over and uses it. The lighthouse door is locked:
the brass key opens it. The brass telescope shows the ship waiting in the fog.
The rowboat is Milo's last resort. Oil the lamp, then light it, and dawn breaks
over a safe harbour.

- **Mouse:** click a hotspot (the cursor turns into a pointer and the hotspot names
  its verb: Use, Look, Talk). Hovering shows what each hotspot is.
- **Keyboard:** Tab cycles the hotspots, Enter uses the selected one, 1 / 2 / 3 pick
  a hotspot directly, Esc closes the dialogue bar.
- **Inventory:** Milo carries a Brass Key and an Oil Can from the start. The keeper
  remembers what you have done — his lines change as the story moves on.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network:
the game is plain files under `game/`, all art drawn with Canvas 2D and all sound
synthesized with WebAudio.

## Screenshots

`?shot=start` opens the game at dusk, lamp dark. `?shot=play` is part-way through:
door unlocked, ship seen, lamp oiled. `?shot=end` is the lit lamp at dawn, the ship
safe, "The End". The three screenshots in `screenshots/` were taken from those
states in a browser.

## Layout

- `game/index.html` — the page and the canvas
- `game/src/main.js` — boot, the one loop, `?shot=` and `?autotest=`
- `game/src/world.js` — state, hotspots, the puzzle chain
- `game/src/render.js` — the hand-drawn scene, Milo, hotspots, dialogue, inventory
- `game/src/input.js` — mouse and keyboard, hover cursor and verbs
- `game/src/dialogue.js` — every line Milo says, chosen by what he remembers
- `game/src/audio.js` — WebAudio sound effects, synthesized
- `game/src/shots.js` — the three screenshot scenes
- `main.ts` — hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `serve.ts` — the local static server
