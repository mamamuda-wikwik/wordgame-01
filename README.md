# SOUNDALIKE — the homophone game

[![make.fun · wordgame-01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=wordgame-01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mamamuda-wikwik/wordgame-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=wordgame-01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mamamuda-wikwik/wordgame-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=wordgame-01)

A complete, original browser word game for the make.fun competition
**"Build a Word Game People Want to Play"** ($100, 10 paid places).

## The game

**SOUNDALIKE** is a homophone game — a twist on wordplay that is not another
anagram or word search. A big word appears (e.g. **KNIGHT**). You type a word
that **sounds the same but is spelled differently** (e.g. **NIGHT**). Correct
answers score points, build a streak and add +3 seconds; wrong answers break
the streak and cost a heart. One round: 75 seconds, 3 hearts.

- **The twist:** the wordplay is sound, not spelling. You have to hear the
  word in your head and spell its twin — KNIGHT/NIGHT, SEA/SEE, TO/TWO,
  FLOUR/FLOWER, BARE/BEAR. A curated list of ~150 homophone groups keeps
  every round fresh.
- **Depth in a short game:** streaks multiply points, long words score more,
  a hint (−5 pts) reveals the first letter, and skipping costs a heart — so
  every guess is a small risk decision against the clock.
- **Readable feedback:** every guess is answered at once ("NIGHT — correct!
  +16", or the reason it failed), and the words you found stay on screen.

## How to play

1. Read the big word.
2. Type a word that sounds the same, spelled differently.
3. Press Enter. Keyboard: type + Enter. Mouse: Hint / Skip buttons.

## Files

- `main.ts` — the entrypoint (Node 22, stdlib only): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with the
  vendored `buildDossier` from `vendor/makefun-game.ts`. Output resolves to
  `MAKEFUN_OUTPUT_DIR`, else `/output` when usable, else the OS temp dir —
  never the current directory.
- `game/index.html` — the page (how-to, playing, round-over screens).
- `game/style.css` — all styling; system fonts only, no network requests.
- `game/src/words.js` — the homophone groups and answer checks.
- `game/src/game.js` — round state, scoring, timer, hearts, hints, skips.
- `game/src/main.js` — wires the game to the page; `?shot=howto|play|end`
  shows each screen in a fixed state for the screenshots.
- `vendor/makefun-game.ts` — the dossier house library, copied byte-for-byte
  from the kit starter (the only starter file copied).
- `screenshots/` — 3 screenshots: how-to-play (cover), a round in progress,
  and the end of a round.
- `prompt.txt` — the brief's first line, verbatim.
- `LICENSE` — MIT.

## Run it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Hand it in (outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
