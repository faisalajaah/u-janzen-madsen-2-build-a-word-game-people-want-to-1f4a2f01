# u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/faisalajaah/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/faisalajaah/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordforge** — an original word game for the desktop browser. Seven letters, three rounds, one hidden word in every rack. Built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## How to play

Each round deals a rack of 7 letter tiles. Forge words of 3 or more letters from the rack — click tiles or just type the letters, then press **FORGE WORD** (Enter).

- **Score:** letter values plus a length bonus. Longer words pay much more.
- **Chain:** a word sharing a letter with your last word earns **+15**.
- **Echo:** the glowing gold tile doubles any word it is used in.
- **The twist:** every rack is the shuffled letters of one hidden 7-letter word. Find it and you score double points **+ 100 bonus** — and a fresh rack is dealt on the spot.
- **Rounds:** 3 rounds with rising targets (120 / 200 / 300) and a timer each (75s / 75s / 90s). Beat the target before time runs out.
- Words are checked against the game's own wordbook of common English words. Every guess gets instant feedback: valid words flash green with points, rejected ones explain why.

## Controls

- **Keyboard:** type letters to pick tiles · Enter forges the word · Backspace takes a letter back · Esc clears the word.
- **Mouse:** click tiles, then FORGE WORD · Clear and Shuffle buttons.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, keyboard and mouse.

## Files

- `game/index.html` — the page, layout and styling.
- `game/src/words.js` — the wordbook (~600 common words) and the hidden 7-letter words.
- `game/src/state.js` — racks, scoring, echo letter, chain bonus, timer, rounds.
- `game/src/render.js` — DOM rendering: HUD, rack tiles, found words, overlays.
- `game/src/main.js` — input wiring, timer, screenshot shot modes.
- `game/src/shots.js` — deterministic `?shot=start|play|end` states for screenshots.
- `game/src/sound.js` — tiny WebAudio beeps generated in code, no audio files.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9eqj58cc&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
