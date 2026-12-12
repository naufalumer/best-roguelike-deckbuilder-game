# Lumenfall — Deck of the Drowned Observatory

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naufalumer/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naufalumer/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs offline in a desktop browser.
You are **Sella**, tide-cartographer, climbing a drowned observatory room by
flooded room to relight its great lens and dethrone the Tide Regent.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server. No build step, no network,
no dependencies. Add `?seed=anything` for a reproducible tower.

## What's inside

- **Combat:** 3 Energy, draw 5, hand / draw / discard / exhaust piles,
  Block, Strength / Weak / Vulnerable / Frail / Poison / Thorns, and
  enemies that telegraph their intent every turn.
- **36 cards** that combine into plans: poison engines, thorn walls,
  strength scaling, draw/energy loops, a last-stand power, a cursed finisher.
- **A branching map** of 6 rows (battle / elite / mystery / shop / rest /
  treasure) ending in a boss who enrages at half health and summons help.
- **12 relics, 6 story events, potions, shops** with card removal,
  **rest sites** that heal or forge card upgrades, card rewards after
  every fight.
- **Polish:** hover-raising DOM cards, floating damage numbers, screen
  shake, ember backdrop, synthesised WebAudio sound (no audio files),
  best-run record, keyboard play (1–9, E, D).

## Layout

- `game/` — the playable game (static files, ES modules, one job per file)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (cover first)
- `shots.json` — the staged states those screenshots were taken from

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
