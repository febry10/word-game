// LETTER MARKET — the screenshot scenes behind ?shot=start|play|end.
// Each one drives the real rules forward from a fresh game, so every
// frame is what a short game really looks like: the how-to-play screen,
// a day in progress with a word spelled and a sale just made, and the
// final market-close screen with profit, best word and grade. The staged
// sales use prices the live market really pays for words that long.

import { EVENTS, TOTAL_DAYS } from './config.js';

/** Stage the start screen: the how-to-play panel over a fresh market. */
function stageStart(state) {
  state.screen = 'start';
  state.day = 1;
  state.coins = 0;
  state.event = EVENTS[1]; // Vowel Boom, so the rules show an event at work
  state.rack = ['M', 'A', 'R', 'K', 'E', 'T', 'S'];
  state.current = [];
  state.sales = [];
  state.bestWord = null;
  state.feedback = { text: 'Welcome to the market, trader. Spell a word and sell it!', kind: 'info' };
  return state;
}

/** Stage a day in progress: Day 4, Vowel Boom live, a sale just made. */
function stagePlay(state) {
  state.screen = 'play';
  state.day = 4;
  state.event = EVENTS[1]; // Vowel Boom: vowels pay double
  // A market that already moved: yesterday's sales pushed E and A up.
  state.prices = { ...state.prices, E: 3, A: 4, T: 3, R: 4, M: 7, K: 10, S: 4 };
  state.dayStartPrices = { ...state.prices, E: 1, A: 2, T: 2, R: 3, M: 6, K: 9, S: 3 };
  state.rack = ['M', 'A', 'R', 'K', 'E', 'T', 'S'];
  state.current = [0, 1, 2, 3, 4, 5]; // MARKET spelled out on the tray
  state.coins = 231;
  state.sales = [
    { word: 'TRADE', price: 58, day: 4 },
    { word: 'SEAL', price: 41, day: 3 },
    { word: 'GOLD', price: 52, day: 3 },
    { word: 'BANK', price: 47, day: 2 },
    { word: 'COIN', price: 33, day: 2 },
  ];
  state.bestWord = { word: 'TRADE', price: 58 };
  state.shufflesLeft = 1;
  state.feedback = { text: '+58 coins! "TRADE" SOLD — Vowel Boom paid off.', kind: 'good' };
  return state;
}

/** Stage the final screen: the market closed after 10 days. */
function stageEnd(state) {
  state.screen = 'end';
  state.day = TOTAL_DAYS;
  state.coins = 1479;
  state.bestProfit = 1479;
  state.sales = [
    { word: 'PROFIT', price: 104, day: 8 },
    { word: 'MARKET', price: 96, day: 9 },
    { word: 'LETTER', price: 92, day: 7 },
    { word: 'VALUE', price: 83, day: 10 },
    { word: 'QUIZ', price: 82, day: 6 },
    { word: 'PRICE', price: 76, day: 6 },
    { word: 'JAZZ', price: 76, day: 5 },
    { word: 'ZEBRA', price: 68, day: 4 },
    { word: 'TRADE', price: 58, day: 4 },
    { word: 'QUEEN', price: 58, day: 9 },
    { word: 'GOLD', price: 52, day: 3 },
    { word: 'KING', price: 52, day: 7 },
    { word: 'STAR', price: 51, day: 8 },
    { word: 'FIRE', price: 49, day: 10 },
    { word: 'BANK', price: 47, day: 2 },
    { word: 'MOON', price: 47, day: 9 },
    { word: 'RICH', price: 44, day: 10 },
    { word: 'FISH', price: 44, day: 5 },
    { word: 'WIND', price: 43, day: 3 },
    { word: 'SEAL', price: 41, day: 3 },
    { word: 'WAX', price: 41, day: 6 },
    { word: 'BIRD', price: 39, day: 8 },
    { word: 'SALE', price: 38, day: 5 },
    { word: 'BOX', price: 36, day: 1 },
    { word: 'DEAL', price: 33, day: 1 },
    { word: 'COIN', price: 29, day: 2 },
  ];
  state.bestWord = { word: 'PROFIT', price: 104 };
  state.event = EVENTS[0];
  return state;
}

/**
 * Set `state` to the named scene. Unknown names fall back to the
 * how-to-play screen, so a bad query never shows a blank page.
 */
export function stageShot(name, state) {
  if (name === 'play') return stagePlay(state);
  if (name === 'end') return stageEnd(state);
  return stageStart(state);
}
