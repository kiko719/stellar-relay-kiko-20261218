# ✦ Stellar Relay — Chart the Constellation, Break the Rival Route

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kiko719/stellar-relay-kiko-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kiko719/stellar-relay-kiko-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game built for the make.fun
["Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).
You and Nova, rival cartographers, race to connect seven stars across one
chart — every card you chain strikes her hull, and every Flare can snap a
route in half.

![The relay chart](screenshots/1-table.jpg)

## How to play

- You and Nova each have **24 hull** (life), a hand of star cards, a glowing
  **route** on the chart, shields, and **Starlight** ✦ to spend each round
  (Starlight grows from 3 to 8 as rounds pass; you draw 2 cards a round).
- Star cards carry a constellation suit told apart by colour **and** glyph —
  ◆ LYRA (cyan), ▲ ORION (amber), ● CYGNUS (violet), ■ VELA (green) — a
  Starlight cost (orange circle), a **rank 1–9**, and a strike value ★.
- **Chain the sequence:** play the rank your route needs next (1, then 2,
  then 3…) and the route grows a glowing node, striking **+2 bonus**.
  An off-sequence star still strikes, but restarts your route at its rank —
  so a fat 9 is a hammer that breaks your own chain.
- **Nebula Wild** 🌌 counts as the next rank and always chains.
  **Solar Flare** ☄ snaps Nova's whole route back to zero and strikes 3.
  **Aegis Veil** gains 5 shield; **Comet Courier** draws 2.
- Nova's hand is **face up** — read her route, hold your Flare until her
  chain is long, and chain your 5 before she flares yours. Her AI flares
  long routes, chains when she can, and shields when hurt.
- Win by breaking Nova's hull **or** completing the seven-star
  constellation; score ★ grows with every point of strike.

**Controls:** click a card, or press `1`–`7`; `←`/`→` + `Enter` selects and
plays; `E` (or Space) relays & ends the turn; `R` restarts.

## Run it

The game is static files with no build step and no network requests:

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
# or simply open game/index.html in a desktop browser
```

Deterministic screenshot states: `game/index.html?screen=title|table|win|loss`.

Hand-in program (Node 22+): `MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json` via
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the chart table (title, rival hand, route map, your hand)
- `game/style.css` — deep-space chart styling, glowing routes, readable cards
- `game/cards.js` — the card catalogue: four suits, ranks, wild/flare/shield/draw
- `game/engine.js` — routes, chains, strikes, Nova's AI, win and loss
- `game/render.js` — rendering, keyboard/mouse input, sound, screenshot states
- `screenshots/` — real browser renders: table (cover), title, win, loss
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library, unchanged
- `LICENSE` — MIT
