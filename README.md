# w2-flight-game-20261127

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/JohnyKucel/w2-flight-game-20261127/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/JohnyKucel/w2-flight-game-20261127/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Nusantara Ridge Runner — a complete original flight game over the green valleys of Sulawesi. Fly a red-and-white courier plane from Soroako to Rantepao: thread gold rings, mind your fuel and hull, and land soft on the strip. Three missions (Ring Run, Courier, Storm Rescue), a lit cockpit HUD with altitude, speed and heading, parallax ridges, rice terraces, a river valley, and synthesized engine sound — all static files, no network requests.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any static server.

## Controls

W/S throttle · Arrow Up/Down climb and descend · A/D or Arrow Left/Right steer · mouse steers too · 1/2/3 pick a mission · P pause · M mute · R restart

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
