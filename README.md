# word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cloud-vvvvv/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cloud-vvvvv/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Word Chain** — a small, original word game: spell words on a 5×5 letter grid, but every word must start with the last letter of the word before it, so your words link into one long chain. Used letters burn away, fresh letters drop in, and each link in the chain pays more. One 90-second round, keyboard and mouse, no install, no network.

## Run it

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080/game/ in desktop Chrome.

Or hand it in with the kit's program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it plays

1. Click letters next to each other to spell a word (3+ letters).
2. Enter submits it — if it starts with the right letter, it links onto the chain.
3. Used letters drop away and fresh ones fall in. The refill always leaves the letter the chain needs next, so the chain can never get stuck.
4. Score: 10 points per letter, +5 per word already in the chain, +10 for a 5-letter word. Every 5th linked word earns +3 seconds. 3 shuffles per round. Sound effects are synthesized in the browser (M mutes).

---

<sub>Entered on [make.fun](https://make.fun/?ref=smmavedk&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
