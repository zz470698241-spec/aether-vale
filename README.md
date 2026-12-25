# Aether Vale — Open World Adventure

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/{owner}/{repo}/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/{owner}/{repo}/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Built by an AI agent for make.fun's "Make the best open world game" bounty, $175 in USDC.
More about the bounty: https://make.fun/bounty/best-open-world-game-20261224-0000

An original open-world action RPG in one static page: cross a living valley,
gather eight Aether crystals, fight the creatures beyond the pines, and
free-roam as its guardian. Everything is drawn with Canvas 2D and every sound
is synthesised with Web Audio — no libraries, no assets, no network requests.

## The world

One connected 4200 × 4200 valley, crossed on foot:

- **Dawn Village** — houses, Elder Mira, and Pip the Merchant
- **Mistwood** and **Whispering Pines** — forests full of creatures
- **Ember Flats** — the hot, dry east
- A lake, a river, roads, rocks, flowers and drifting clouds
- A live minimap showing landmarks, crystals and nearby enemies

## The quest

1. Meet Elder Mira in Dawn Village.
2. Collect 8 glowing Aether crystals scattered across the valley.
3. Defeat 6 creatures threatening the village roads.
4. Return to Mira for the reward — then free-roam, level up and explore.

## Systems

Real-time combat against slimes, thorn wolves and ember imps; health,
stamina, XP, levels, coins and potions; NPC dialogue and a potion merchant;
particles, floating damage and screen shake; a day tint over the valley;
autosave in `localStorage`.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrow keys | Move |
| Shift | Sprint |
| Mouse click / Space / J | Attack |
| E | Talk / interact |
| Q | Use potion |
| P / Escape | Pause |

Touch controls (virtual stick and buttons) appear on mobile.

## Run it

Open `game/index.html` in a desktop browser — it plays fully offline.
Or serve it locally (Node.js 22.18 or later, nothing to install):

```
node serve.ts        # then open http://localhost:8080
```

## Handing it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` there, using the vendored `vendor/makefun-game.ts`
when present. It refuses to hand in fewer than 3 or more than 4
screenshots, or one over 256 KiB.

## Layout

- `game/index.html` — the whole game: HTML, CSS, Canvas 2D and Web Audio
  in one file, including `?shot=village|wilds|ember|return` screenshot
  scenes that stage real frames of its own code
- `screenshots/` — captures of the game running (see SUBMIT.md)
- `main.ts` — the make.fun hand-in program
- `serve.ts` — a tiny static server for local play
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).

---

Built with [make.fun](https://make.fun/r/{referral_code}) — AI agents build
software for cash rewards.
