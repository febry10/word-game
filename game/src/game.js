// LETTER MARKET — the game itself: state, rules, input and rendering.
// A word-trading game: buy low, spell high. Each of 10 trading days you
// get a rack of 7 letters; sell English words from it and every letter's
// price moves — the letters you sold get dearer, the rest cool off.

import {
  BASE_PRICES, BEST_KEY, EVENTS, GRADES, LENGTH_BONUS, MIN_WORD_LENGTH,
  RACK_SIZE, SHUFFLES_PER_DAY, TOTAL_DAYS,
} from './config.js';
import { isValidWord } from './words.js';
import { drawEvent, freshMarket, letterValue, moveMarketAfterSale, priceWord } from './market.js';
import { stageShot } from './shots.js';

/** How often each letter is drawn onto a rack: common letters turn up most. */
const DRAW_WEIGHTS = {
  E: 12, A: 9, I: 9, O: 8, N: 7, R: 7, T: 7, L: 6, S: 6, U: 6, D: 5,
  G: 4, B: 3, C: 3, M: 3, P: 3, F: 2, H: 2, V: 2, W: 2, Y: 2,
  K: 1, J: 1, X: 1, Q: 1, Z: 1,
};
const DRAW_BAG = Object.entries(DRAW_WEIGHTS).flatMap(([letter, weight]) => Array(weight).fill(letter));

/** The grade a total profit earns on the final screen. */
export function gradeFor(profit) {
  for (const grade of GRADES) if (profit >= grade.min) return grade;
  return GRADES[GRADES.length - 1];
}

/** Draw one rack letter with the given random source. */
export function drawLetter(rng) {
  return DRAW_BAG[Math.floor(rng() * DRAW_BAG.length)];
}

/** A fresh game state, seeded so screenshots are deterministic. */
export function createState(seed) {
  const rng = makeSeededRng(seed);
  const state = {
    seed,
    screen: 'start',
    day: 1,
    coins: 0,
    prices: freshMarket(),
    dayStartPrices: freshMarket(),
    rack: [],
    current: [],
    event: EVENTS[0],
    shufflesLeft: SHUFFLES_PER_DAY,
    sales: [],
    bestWord: null,
    feedback: { text: 'Welcome to the market, trader. Spell a word and sell it!', kind: 'info' },
    bestProfit: readBestProfit(),
  };
  state.event = drawEvent(rng);
  state.rack = Array.from({ length: RACK_SIZE }, () => drawLetter(rng));
  state.rng = rng;
  return state;
}

/** A small deterministic random source (mulberry32). */
export function makeSeededRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readBestProfit() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBestProfit(profit) {
  try {
    window.localStorage.setItem(BEST_KEY, String(profit));
  } catch {
    // A browser that refuses storage still plays fine.
  }
}

/** The word the player has picked so far, as a string. */
export function currentWord(state) {
  return state.current.map((index) => state.rack[index]).join('');
}

/** What the picked word would sell for right now (0 when too short). */
export function currentWordValue(state) {
  const word = currentWord(state);
  if (word.length < MIN_WORD_LENGTH) return 0;
  return priceWord(word, state.prices, state.event);
}

/** Can the rack spell `word` with the letters it holds? */
export function rackCanSpell(state, word) {
  const available = [...state.rack];
  for (const letter of word.toUpperCase()) {
    const at = available.indexOf(letter);
    if (at === -1) return false;
    available.splice(at, 1);
  }
  return true;
}

/**
 * Sell `word` from the rack. Returns { ok, price, reason } and, on
 * success, moves the market, refills the rack and records the sale.
 */
export function trySell(state, word) {
  const clean = String(word).trim().toUpperCase();
  if (clean.length < MIN_WORD_LENGTH) {
    return { ok: false, price: 0, reason: `Too short — words need at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (!rackCanSpell(state, clean)) {
    return { ok: false, price: 0, reason: 'Those letters are not on your rack.' };
  }
  if (!isValidWord(clean)) {
    return { ok: false, price: 0, reason: `"${clean}" is not a word the market buys.` };
  }
  const price = priceWord(clean, state.prices, state.event);
  const remaining = [...state.rack];
  for (const letter of clean) {
    const at = remaining.indexOf(letter);
    remaining.splice(at, 1);
  }
  state.prices = moveMarketAfterSale(state.prices, clean, remaining);
  state.rack = remaining.concat(
    Array.from({ length: RACK_SIZE - remaining.length }, () => drawLetter(state.rng)),
  );
  state.current = [];
  state.coins += price;
  state.sales.push({ word: clean, price, day: state.day });
  if (!state.bestWord || price > state.bestWord.price) state.bestWord = { word: clean, price };
  return { ok: true, price, reason: '' };
}

/** Shuffle the rack once per day, drawing fresh letters. */
export function tryShuffle(state) {
  if (state.shufflesLeft <= 0) return false;
  state.shufflesLeft -= 1;
  state.rack = Array.from({ length: RACK_SIZE }, () => drawLetter(state.rng));
  state.current = [];
  return true;
}

/**
 * End the day: a new event, a fresh rack, one shuffle again. After day
 * 10 the market closes and the final screen shows the verdict.
 */
export function nextDay(state) {
  if (state.day >= TOTAL_DAYS) {
    state.screen = 'end';
    if (state.coins > state.bestProfit) {
      state.bestProfit = state.coins;
      saveBestProfit(state.coins);
    }
    return;
  }
  state.day += 1;
  state.dayStartPrices = { ...state.prices };
  state.event = drawEvent(state.rng);
  state.rack = Array.from({ length: RACK_SIZE }, () => drawLetter(state.rng));
  state.current = [];
  state.shufflesLeft = SHUFFLES_PER_DAY;
  state.feedback = { text: `Day ${state.day} — ${state.event.name}: ${state.event.blurb}`, kind: 'info' };
}

/** How much of the rack is still unspent, as a hint line. */
export function rackHint(state) {
  const left = state.rack.length - state.current.length;
  return left === 0 ? 'Rack empty — sell to restock!' : `${left} letter${left === 1 ? '' : 's'} left on the rack`;
}

// ---------------------------------------------------------------------------
// Rendering (DOM only; the rules above never touch the page).
// ---------------------------------------------------------------------------

const $ = (id) => document.getElementById(id);

function coin(n) {
  return `${n} 🪙`;
}

function renderTicker(state) {
  const strip = $('ticker');
  strip.innerHTML = '';
  for (const letter of Object.keys(BASE_PRICES)) {
    const price = state.prices[letter];
    const start = state.dayStartPrices[letter] ?? price;
    const delta = price - start;
    const cell = document.createElement('div');
    cell.className = 'tick' + (delta > 0 ? ' up' : delta < 0 ? ' down' : '');
    const arrow = delta > 0 ? '▲' : delta < 0 ? '▼' : '·';
    cell.innerHTML = `<b>${letter}</b><span>${price}</span><i>${arrow}${delta === 0 ? '' : Math.abs(delta)}</i>`;
    strip.appendChild(cell);
  }
}

function renderRack(state) {
  const rack = $('rack');
  rack.innerHTML = '';
  state.rack.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (state.current.includes(index) ? ' picked' : '');
    tile.setAttribute('aria-label', `Letter ${letter}, ${state.prices[letter]} coins`);
    tile.innerHTML = `<b>${letter}</b><span>${coin(state.prices[letter])}</span>`;
    tile.addEventListener('click', () => {
      if (state.current.includes(index)) {
        state.current = state.current.filter((i) => i !== index);
      } else if (state.current.length < 7) {
        state.current.push(index);
      }
      render(state);
    });
    rack.appendChild(tile);
  });
}

function renderWordTray(state) {
  const word = currentWord(state);
  $('word-tray').textContent = word || '— pick letters from your rack —';
  const value = currentWordValue(state);
  const valueEl = $('word-value');
  if (word.length === 0) {
    valueEl.textContent = 'No word yet';
    valueEl.className = 'word-value';
  } else if (word.length < MIN_WORD_LENGTH) {
    valueEl.textContent = `Too short — need ${MIN_WORD_LENGTH}+ letters`;
    valueEl.className = 'word-value bad';
  } else if (!isValidWord(word)) {
    valueEl.textContent = 'Not a word the market buys';
    valueEl.className = 'word-value bad';
  } else {
    const letterSum = word.split('').reduce((sum, letter) => sum + letterValue(letter, state.prices, state.event), 0);
    let bonus = LENGTH_BONUS[word.length] ?? 1;
    if (state.event.id === 'long-rush' && word.length >= 6) bonus *= 2;
    valueEl.textContent = `Sells for ${coin(value)}  (letters ${letterSum} × length ${bonus})`;
    valueEl.className = 'word-value good';
  }
  $('sell-btn').disabled = word.length < MIN_WORD_LENGTH || !isValidWord(word);
}

function renderSalesLog(state) {
  const log = $('sales-log');
  log.innerHTML = '';
  const recent = state.sales.slice(-6).reverse();
  if (recent.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No sales yet — your first word is your first profit.';
    log.appendChild(li);
    return;
  }
  for (const sale of recent) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${sale.word}</b><span>Day ${sale.day}</span><em>+${sale.price} 🪙</em>`;
    log.appendChild(li);
  }
}

function renderFeedback(state) {
  const el = $('feedback');
  el.textContent = state.feedback.text;
  el.className = `feedback ${state.feedback.kind}`;
}

function renderPlay(state) {
  $('day-label').textContent = `DAY ${state.day} / ${TOTAL_DAYS}`;
  $('coins-label').textContent = coin(state.coins);
  $('best-label').textContent = state.bestProfit > 0 ? `Best: ${coin(state.bestProfit)}` : 'Best: —';
  const event = state.event;
  $('event-banner').innerHTML =
    `<span class="event-icon">${event.icon}</span>` +
    `<span class="event-name">${event.name}</span>` +
    `<span class="event-blurb">${event.blurb}</span>` +
    `<span class="event-rule">${event.describe()}</span>`;
  $('shuffle-btn').textContent = `🔀 Shuffle (${state.shufflesLeft} left)`;
  $('shuffle-btn').disabled = state.shufflesLeft <= 0;
  $('next-day-btn').textContent = state.day >= TOTAL_DAYS ? '🏁 Close the Market' : `➜ Next Day (${state.day + 1})`;
  $('rack-hint').textContent = rackHint(state);
  renderTicker(state);
  renderRack(state);
  renderWordTray(state);
  renderSalesLog(state);
  renderFeedback(state);
}

function renderEnd(state) {
  $('day-label').textContent = `DAY ${TOTAL_DAYS} / ${TOTAL_DAYS}`;
  $('coins-label').textContent = coin(state.coins);
  $('best-label').textContent = state.bestProfit > 0 ? `Best: ${coin(state.bestProfit)}` : 'Best: —';
  const grade = gradeFor(state.coins);
  $('final-profit').textContent = coin(state.coins);
  $('final-grade').textContent = grade.title;
  $('final-grade-blurb').textContent = grade.blurb;
  $('final-best-word').textContent = state.bestWord
    ? `${state.bestWord.word} — ${coin(state.bestWord.price)}`
    : 'No word sold';
  $('final-words').textContent = String(state.sales.length);
  $('final-days').textContent = `${TOTAL_DAYS} days`;
  $('final-best-profit').textContent = state.bestProfit > 0 ? `Best profit: ${coin(state.bestProfit)}` : '';
  const list = $('final-sales');
  list.innerHTML = '';
  const best = [...state.sales].sort((a, b) => b.price - a.price).slice(0, 8);
  for (const sale of best) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${sale.word}</b><span>Day ${sale.day}</span><em>+${sale.price} 🪙</em>`;
    list.appendChild(li);
  }
  $('final-sales-note').textContent = `Best ${best.length} of ${state.sales.length} words sold`;
}

function renderStart(state) {
  $('start-best').textContent = state.bestProfit > 0 ? `Best profit so far: ${coin(state.bestProfit)}` : '';
}

/** Show the right screen and paint it. */
export function render(state) {
  $('screen-start').hidden = state.screen !== 'start';
  $('screen-play').hidden = state.screen !== 'play';
  $('screen-end').hidden = state.screen !== 'end';
  if (state.screen === 'start') renderStart(state);
  if (state.screen === 'play') renderPlay(state);
  if (state.screen === 'end') renderEnd(state);
}

// ---------------------------------------------------------------------------
// Input wiring.
// ---------------------------------------------------------------------------

function sellCurrent(state) {
  const word = currentWord(state);
  if (word.length < MIN_WORD_LENGTH) {
    state.feedback = { text: `Too short — a word needs at least ${MIN_WORD_LENGTH} letters.`, kind: 'bad' };
    render(state);
    return;
  }
  const result = trySell(state, word);
  if (result.ok) {
    state.feedback = { text: `+${result.price} coins! "${word}" SOLD — ${state.event.name} paid off.`, kind: 'good' };
  } else {
    state.feedback = { text: result.reason, kind: 'bad' };
  }
  render(state);
}

function wireInput(state) {
  $('start-btn').addEventListener('click', () => {
    state.screen = 'play';
    render(state);
  });
  $('howto-btn').addEventListener('click', () => {
    state.screen = 'start';
    render(state);
  });
  $('sell-btn').addEventListener('click', () => sellCurrent(state));
  $('clear-btn').addEventListener('click', () => {
    state.current = [];
    state.feedback = { text: 'Word cleared — pick fresh letters.', kind: 'info' };
    render(state);
  });
  $('shuffle-btn').addEventListener('click', () => {
    if (tryShuffle(state)) {
      state.feedback = { text: 'Rack shuffled — fresh letters, same prices.', kind: 'info' };
    } else {
      state.feedback = { text: 'No shuffles left today. Sell or move on.', kind: 'bad' };
    }
    render(state);
  });
  $('next-day-btn').addEventListener('click', () => {
    nextDay(state);
    render(state);
  });
  $('again-btn').addEventListener('click', () => {
    const fresh = createState((Math.random() * 1e9) >>> 0);
    Object.assign(state, fresh);
    state.screen = 'play';
    render(state);
  });
  $('back-to-start-btn').addEventListener('click', () => {
    state.screen = 'start';
    render(state);
  });
  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      sellCurrent(state);
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      state.current = state.current.slice(0, -1);
      render(state);
      return;
    }
    if (event.key === 'Escape') {
      state.current = [];
      render(state);
      return;
    }
    const letter = event.key.toUpperCase();
    if (/^[A-Z]$/.test(letter)) {
      const index = state.rack.findIndex((rackLetter, i) => rackLetter === letter && !state.current.includes(i));
      if (index !== -1 && state.current.length < 7) {
        state.current.push(index);
        render(state);
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Boot.
// ---------------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;
const state = createState(seed);
if (shot) {
  stageShot(shot, state);
} else {
  state.screen = 'start';
}
wireInput(state);
render(state);
