// LETTER MARKET — every tuning number, price and event in one place.
// A word-trading game: 10 trading days, a live letter market, one rack of
// 7 letters per day. Prices move after every sale you make.

/** Trading days in one full game. */
export const TOTAL_DAYS = 10;

/** Letters on the rack each day. */
export const RACK_SIZE = 7;

/** Shortest word the market will buy. */
export const MIN_WORD_LENGTH = 3;

/** Longest word the dictionary holds. */
export const MAX_WORD_LENGTH = 7;

/** How many times the rack can be shuffled in one day. */
export const SHUFFLES_PER_DAY = 1;

/**
 * Starting coin price of every letter. Common letters are cheap, rare
 * letters are dear — that is the whole market: a word is worth the sum
 * of its letters' live prices.
 */
export const BASE_PRICES = {
  A: 2, B: 6, C: 6, D: 4, E: 1, F: 7, G: 5, H: 7, I: 2, J: 10,
  K: 9, L: 4, M: 6, N: 3, O: 2, P: 6, Q: 12, R: 3, S: 3, T: 2,
  U: 4, V: 8, W: 8, X: 10, Y: 8, Z: 12,
};

/** Letters that count as vowels for the Vowel Boom event. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Rare letters for the Rare Rally event. */
export const RARE_LETTERS = ['J', 'Q', 'X', 'Z'];

/**
 * Length bonus: longer words sell for a multiple of their letter sum.
 * A 7-letter word pays two and a half times its letters.
 */
export const LENGTH_BONUS = { 3: 1, 4: 1.2, 5: 1.5, 6: 2, 7: 2.5 };

/**
 * Market events, one drawn per day. Each one changes what a word is
 * worth that day, and the banner on screen always says which is live.
 */
export const EVENTS = [
  {
    id: 'calm', name: 'Calm Market', icon: '🌤', blurb: 'No surprises today — steady prices.',
    describe: () => 'Prices as listed.',
  },
  {
    id: 'vowel-boom', name: 'Vowel Boom!', icon: '🔊', blurb: 'Vowels pay DOUBLE today.',
    describe: () => 'Vowels ×2',
  },
  {
    id: 'consonant-crash', name: 'Consonant Crash!', icon: '📉', blurb: 'Consonants sell at HALF price today.',
    describe: () => 'Consonants ×½',
  },
  {
    id: 'long-rush', name: 'Long Word Rush!', icon: '🚀', blurb: 'Words of 6+ letters pay DOUBLE today.',
    describe: () => '6+ letter words ×2',
  },
  {
    id: 'rare-rally', name: 'Rare Letter Rally!', icon: '💎', blurb: 'J, Q, X, Z pay TRIPLE today.',
    describe: () => 'J Q X Z ×3',
  },
  {
    id: 'frenzy', name: 'Market Frenzy!', icon: '🎉', blurb: 'Everything pays ×1.5 today!',
    describe: () => 'All words ×1.5',
  },
];

/**
 * How a sale moves the market: letters you sold get dearer (demand up),
 * the other letters still on your rack cool a little — letters off the
 * rack do not move, so the market never spirals down. Prices are whole
 * coins, never below the floor or above the cap.
 */
export const PRICE_RISE_SOLD = 1.15;
export const PRICE_COOL_OTHER = 0.97;
export const MIN_PRICE = 1;
export const MAX_PRICE = 30;

/** Grades handed out on the final screen, by total profit. */
export const GRADES = [
  { min: 2500, title: 'WORD TYCOON', blurb: 'The market bows to you.' },
  { min: 1800, title: 'Market Broker', blurb: 'A sharp trader with a sharper tongue.' },
  { min: 1200, title: 'Seasoned Trader', blurb: 'Steady hands, steady profit.' },
  { min: 700, title: 'Pedagang Keliling', blurb: 'A travelling peddler finding their feet.' },
  { min: 0, title: 'Pasar Pemula', blurb: 'Every tycoon starts with one word.' },
];

/** Where the best profit is kept between visits (this browser only). */
export const BEST_KEY = 'letter-market.best-profit';

export const PALETTE = {
  bg: '#171029',
  panel: '#241a3d',
  panelSoft: '#322550',
  cream: '#fff6dd',
  muted: '#cbbdf0',
  gold: '#ffd94d',
  green: '#7ed957',
  red: '#ff6b6b',
  blue: '#7ec8f2',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
