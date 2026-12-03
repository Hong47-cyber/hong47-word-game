# 🐍 Serpent Spell

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Hong47-cyber/hong47-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Hong47-cyber/hong47-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**You don't type words — you hunt them.** A serpent slithers across a letter
meadow. Steer it to swallow letters in the right order and spell the target
word before time runs out.

An entry for make.fun's **"Build a Word Game People Want to Play"** bounty.

## How to play

1. Serve `game/` with any static server (or open `game/index.html`
   directly) in desktop Chrome — no install, no network.
2. Press **Enter** (or click **START HUNTING**).
3. A word appears with a category and a hint (e.g. `ANIMALS — "Striped big
   cat"`). Steer the serpent with **Arrow keys / WASD**, the on-screen pad,
   or by clicking a tile — it never stops moving.
4. Eat the letters of the word **in order**. The letter you need glows
   **gold** on the board.

## Scoring

| Move | Points |
| --- | --- |
| Correct letter | +10 × combo (up to ×5) |
| Golden letter | +25 × combo, and +3 seconds |
| Finishing a word | +50, plus a time bonus |
| Wrong letter | −5, combo breaks |
| Bumping your own tail | −15, tail trims |

- **5 words per game**, 150 seconds on the clock. Words get longer every
  round: 4 → 5 → 6 → 7 → 8 letters.
- Walls wrap around — the serpent never dies on an edge.
- Game over when the timer hits zero. Your best score is saved in the browser.

## The twist

Your spelling **is** the serpent: every letter you eat becomes a glowing
segment of its tail, so the word you are building slithers behind you. The
challenge is path-planning under a clock — read the board, chase the gold,
dodge the decoys.

## Controls

- **Arrow keys / WASD** — steer
- **Click a tile** or the on-screen pad — steer toward it
- **P** — pause · **M** — mute · **Enter** — start / restart

## Files

- `game/index.html` — the page
- `game/style.css` — the meadow look
- `game/src/words.js` — word list (categories + hints) and picker
- `game/src/board.js` — the letter grid and letter spawning
- `game/src/serpent.js` — serpent movement and growth
- `game/src/game.js` — rules, scoring, combo, timer, rounds
- `game/src/render.js` — DOM rendering, toasts, overlays
- `game/src/audio.js` — WebAudio synth sounds (no audio files)
- `game/src/main.js` — bootstrap, input, game loop
- `main.ts` — builds the entry: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (`MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `screenshots/` — real renders of the game in a browser
