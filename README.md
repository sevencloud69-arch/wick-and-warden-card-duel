# wick-and-warden-card-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sevencloud69-arch/wick-and-warden-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sevencloud69-arch/wick-and-warden-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

WICK & WARDEN — the beam lights one suit at a time: a lighthouse card duel with 96 named cards across 8 suits of the night sea (▲ Ember, ● Tide, ◆ Gale, ■ Stone, ✿ Bloom, ★ Star, ✦ Frost, ☾ Shadow), 16 legend cards, and 12 wardens to out-duel before your lamp goes out. Each round the beam rotates to a new suit, announced three rounds ahead: lit cards strike for double, the opposite suit sits in shadow and costs +1 oil, so every hand is a timing decision — spend now, or hold the legend for its lit round. Every warden's hand lies face-up with a declared intent and threat total, so their choices can be read and countered with wards, chills, burns and drains. Three cards of one suit in a turn triggers FULL BEAM; winning a duel drafts 1 of 3 cards into your growing deck and relights your lamp.

Wardens: Pell the Lamplighter, Sister Brine, Vex Crosswind, Bram the Immovable, Sylva Thousand-Stems, Ilya Backwards, Noor Long-Night, Morvain the Borrowed, Duchess Cinder, the Tide Accountant, Mother of Coals, and the Keeper Who Left — each with two home suits and a temperament (eager, guarded, tricky) the AI plays by. Static files only, no network requests, no external assets; sound is synthesised WebAudio.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in / verify the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: click a card or press 1–7 to play it, Enter/Space ends the turn, H shows the keeper's rules, M toggles sound, R restarts the climb.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
