// Every tuning number, colour and on-screen position in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Seconds in one round. */
export const ROUND_SECONDS = 90;

/** Grid size: 5 columns by 5 rows. */
export const GRID = { cols: 5, rows: 5, x: 56, y: 104, cell: 96, gap: 10 };

/** Minimum letters in a word. */
export const MIN_WORD = 3;

/** Points per letter, plus this many per word already in the chain. */
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_CHAIN_LINK = 5;

/** Bonus for a 5-letter word. */
export const POINTS_LONG_WORD = 10;

/** Every 5th linked word earns this many bonus seconds (capped at 90).
 *  +3s, not +5s: a word a second would otherwise outrun the clock. */
export const TIME_BONUS_EVERY = 5;
export const TIME_BONUS_SECONDS = 3;

/** Shuffles per round. */
export const SHUFFLES = 3;

/** Buttons in the right-hand panel (logical coordinates). */
export const BUTTONS = {
  submit: { x: 620, y: 216, w: 196, h: 54, label: 'SUBMIT  ⏎' },
  clear: { x: 832, y: 216, w: 150, h: 54, label: 'CLEAR  ⌫' },
  shuffle: { x: 998, y: 216, w: 226, h: 54, label: 'SHUFFLE  (3)' },
};

/**
 * Cohesive palette: deep indigo night, warm amber for the chain's energy,
 * teal for the link rule, soft white tiles. Every screen uses only these.
 */
export const PALETTE = {
  backdropTop: '#0d1020',
  backdropBottom: '#181c33',
  glowAmber: 'rgba(255, 209, 102, 0.10)',
  glowTeal: 'rgba(45, 212, 191, 0.09)',
  panel: '#1d2236',
  panelEdge: '#39415e',
  panelHi: '#262c47',
  gridCellTop: '#2e3550',
  gridCellBottom: '#222840',
  gridCellHot: '#3a4360',
  text: '#f4f6fb',
  muted: '#a3abc2',
  accent: '#ffd166',
  accentHi: '#ffe3a1',
  accentDark: '#f5a623',
  accentText: '#241a05',
  good: '#4ade80',
  bad: '#ff6b6b',
  chain: '#2dd4bf',
  chainDark: '#0f766e',
  tile: '#eef1f8',
  tileText: '#1c2130',
  selected: '#ffd166',
  selectedText: '#241a05',
  start: '#4ade80',
  timeBar: '#ffd166',
  timeLow: '#ff6b6b',
  gold: '#fbbf24',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-chain.best';
