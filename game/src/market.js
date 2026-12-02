// LETTER MARKET — the live letter market: prices, events and sales.
// Every letter has a coin price that moves after every sale you make,
// and one market event per day changes what words are worth.

import {
  BASE_PRICES, EVENTS, LENGTH_BONUS, MAX_PRICE, MIN_PRICE, PRICE_COOL_OTHER,
  PRICE_RISE_SOLD, RARE_LETTERS, VOWELS,
} from './config.js';

/** A small deterministic random source, so screenshots never change. */
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh market: every letter at its starting price. */
export function freshMarket() {
  const prices = {};
  for (const letter of Object.keys(BASE_PRICES)) prices[letter] = BASE_PRICES[letter];
  return prices;
}

/** Pick one of the six events with the given random source. */
export function drawEvent(rng) {
  return EVENTS[Math.floor(rng() * EVENTS.length)];
}

/**
 * What one letter is worth today: its live price, times the day's
 * event multiplier for that letter.
 */
export function letterValue(letter, prices, event) {
  const base = prices[letter] ?? BASE_PRICES[letter] ?? 1;
  let mult = 1;
  if (event) {
    if (event.id === 'vowel-boom' && VOWELS.includes(letter)) mult = 2;
    if (event.id === 'consonant-crash' && !VOWELS.includes(letter)) mult = 0.5;
    if (event.id === 'rare-rally' && RARE_LETTERS.includes(letter)) mult = 3;
    if (event.id === 'frenzy') mult = 1.5;
  }
  return base * mult;
}

/**
 * What a word sells for today: the sum of its letters' live values,
 * times the length bonus, times the day's long-word event if it applies.
 * Returns the coin price, rounded to whole coins.
 */
export function priceWord(word, prices, event) {
  const letters = word.toUpperCase().split('');
  let sum = 0;
  for (const letter of letters) sum += letterValue(letter, prices, event);
  let mult = LENGTH_BONUS[letters.length] ?? 1;
  if (event && event.id === 'long-rush' && letters.length >= 6) mult *= 2;
  return Math.max(1, Math.round(sum * mult));
}

/**
 * Move the market after a sale: letters in the sold word get dearer
 * (demand rises), the other letters still on the rack cool a little.
 * Letters off the rack do not move, so the market never spirals down.
 * Rises round up and falls round down, so the market always visibly
 * moves — a rise of at least 1 coin, a fall of at least 1 coin where
 * there is room to fall. Prices stay within floor and cap.
 */
export function moveMarketAfterSale(prices, soldWord, rackLetters) {
  const sold = new Set(soldWord.toUpperCase().split(''));
  const cooling = new Set((rackLetters ?? []).map((letter) => letter.toUpperCase()));
  const next = {};
  for (const letter of Object.keys(prices)) {
    if (sold.has(letter)) {
      next[letter] = Math.min(MAX_PRICE, Math.max(MIN_PRICE, Math.ceil(prices[letter] * PRICE_RISE_SOLD)));
    } else if (cooling.has(letter)) {
      next[letter] = Math.max(MIN_PRICE, Math.floor(prices[letter] * PRICE_COOL_OTHER));
    } else {
      next[letter] = prices[letter];
    }
  }
  return next;
}
