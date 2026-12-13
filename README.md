# Tidebound Reliquary

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/masaji129980-crypto/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/masaji129980-crypto/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)

An original roguelike deckbuilder for the [roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) on make.fun.

The sea swallowed the great lighthouse-archive, and something down there is cataloguing
the drowned. You are its keeper. Build a deck of lamp-fire and tide cards, read every
enemy's intent, and climb eight flooded floors to the Abyss Archivist.

## The game

- **Complete run loop** — an 8-floor branching map of battles, elites, rest sites,
  shops, events and treasure rooms, ending in a boss fight. Win or drown, then run again
  on a fresh seed.
- **28 original cards** across starter/common/uncommon/rare: Burn stacking, Vulnerable
  and Weak setups, multi-hit tide attacks, retained Block, Strength powers, exhaust
  tricks — cards combine into plans (Oil Splash → Anchor Drop, Cinder Rain → Flare Up).
- **Readable enemy intents** — every creature telegraphs its next move (⚔ damage,
  🛡 block, ▲ buff, ▼ debuff, ✦ a charged heavy hit), so each turn is a puzzle.
- **Deckbuilding** — draft 1 of 3 cards after fights, upgrade at rest sites, remove
  cards and buy at the Eel Merchant, collect 10 passive relics from elites and treasure.
- **Feel** — fanned hand with hover/selection lift, damage floaters, screen shake,
  turn banners, a battle log, and synthesized WebAudio sound (mutable).
- **Keyboard + mouse** — click cards and targets, or press `1`–`9` to play cards,
  `Space` to end the turn, `D` to view your deck, `Esc` to cancel.
- **Original art in code** — every portrait and card illustration is hand-drawn SVG
  shapes; no image files, no fonts, no network requests. Static files only.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome.
It plays fully offline.

## Layout

- `game/index.html` + `game/style.css` — page shell and the deep-sea glass look
- `game/src/cards.js` — the card catalogue and reward drafting
- `game/src/enemies.js` — the drowned menagerie and intent logic
- `game/src/map.js` — seeded branching run map
- `game/src/art.js` — original SVG portraits and card art
- `game/src/audio.js` — tiny WebAudio synth
- `game/src/main.js` — screens, battle engine, rooms, input, screenshot staging
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library
- `screenshots/` — four real renders (`?shot=battle|map|reward|boss&seed=7`)

## License

MIT — see `LICENSE`.
