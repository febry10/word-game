# Letter Market — Pasar Kata

A word-trading game: you are a word trader. Over 10 trading days you spell
English words from a rack of 7 letters and sell them for coins.

## The twist

Every letter A–Z has a **live coin price that moves after every sale**:
letters you sold get dearer (demand rises), the rest cool off. A word is
worth its letters' live prices × a length bonus, so long words pay far
more — and each day brings a market event (Vowel Boom, Consonant Crash,
Long Word Rush, Rare Letter Rally, Market Frenzy) that changes what words
are worth that day. Time your big words for the right event.

## How to play

1. **Spell a word** — click letters on your rack, or type on your keyboard.
   Words must be real English, 3–7 letters.
2. **Sell it** — press Enter or SELL. You earn the word's coin price.
3. **Watch the market move** — sold letters rise, the rest fall.
4. **Next day** — a new event, a fresh rack, one shuffle. After day 10 the
   market closes: total profit, best word and a grade (Word Tycoon down to
   Pasar Pemula).

## Controls

- Click a rack letter or type A–Z to add it to your word
- **Enter** — sell the word · **Backspace** — remove last letter ·
  **Esc** — clear word
- **Shuffle** — redraw the rack (once per day)
- **Next Day** — end the day and draw a new event

## Run it

```sh
node serve.ts --port 8123
# open http://127.0.0.1:8123/
```

Screenshots are staged with `?shot=start|play|end&seed=1` (see `shots.json`).
No network requests, no external libraries or fonts — everything is local
under `game/`.

## Files

- `game/index.html` — the page, three screens (how-to-play / play / final)
- `game/styles.css` — all styling
- `game/src/config.js` — prices, events, bonuses, grades
- `game/src/words.js` — dictionary (~3,000 common English words, 3–7 letters)
- `game/src/market.js` — price engine (events, word pricing, market moves)
- `game/src/game.js` — game state, rules, input and rendering
- `game/src/shots.js` — deterministic screenshot scenes
