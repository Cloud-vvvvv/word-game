// The game's rules and state, with no drawing and no browser in it: the
// letter grid, the chain rule, scoring, the round timer and refills.
//
// THE TWIST — Word Chain: every word you spell must START with the LAST
// letter of the word before it, so your words link into one long chain.
// Spell a word, its letters burn away, fresh letters drop in, and the next
// word has to start where the last one ended. Longer chains pay more.
import {
  GRID,
  MIN_WORD,
  POINTS_LONG_WORD,
  POINTS_PER_CHAIN_LINK,
  POINTS_PER_LETTER,
  ROUND_SECONDS,
  SHUFFLES,
  TIME_BONUS_EVERY,
  TIME_BONUS_SECONDS,
} from './config.js';
import { isWord, randomLetter, wordsStartingWith } from './words.js';

export const EVENT_OVER = 1;
export const EVENT_GOOD = 2;
export const EVENT_BAD = 4;

const CELLS = GRID.cols * GRID.rows;

function indexOf(col, row) {
  return row * GRID.cols + col;
}

function colOf(index) {
  return index % GRID.cols;
}

function rowOf(index) {
  return Math.floor(index / GRID.cols);
}

/** True when the two cells touch, sides or corners included. */
export function isAdjacent(a, b) {
  const dc = Math.abs(colOf(a) - colOf(b));
  const dr = Math.abs(rowOf(a) - rowOf(b));
  return dc <= 1 && dr <= 1 && !(dc === 0 && dr === 0);
}

export function createWorld(random) {
  const state = {
    grid: [],
    selected: [],
    chain: [],
    score: 0,
    bestWord: '',
    wordsFound: 0,
    timeLeft: ROUND_SECONDS,
    shuffles: SHUFFLES,
    message: '',
    messageKind: 'info',
    running: false,
    /** Last points scored, for the floating "+N" pop ({points, at} or null). */
    lastGain: null,
  };

  function freshGrid() {
    state.grid = [];
    for (let i = 0; i < CELLS; i += 1) state.grid.push(randomLetter(random));
  }

  /** The letter the next word must start with, or null for the first word. */
  function requiredLetter() {
    if (state.chain.length === 0) return null;
    const last = state.chain[state.chain.length - 1];
    return last[last.length - 1];
  }

  function currentWord() {
    return state.selected.map((i) => state.grid[i]).join('');
  }

  function reset() {
    freshGrid();
    state.selected = [];
    state.chain = [];
    state.score = 0;
    state.bestWord = '';
    state.wordsFound = 0;
    state.timeLeft = ROUND_SECONDS;
    state.shuffles = SHUFFLES;
    state.message = 'Spell any word of 3+ letters to start the chain.';
    state.messageKind = 'info';
    state.running = true;
  }

  function clearSelection() {
    state.selected = [];
  }

  /**
   * Click a cell. Clicking the last selected cell undoes it; clicking a
   * neighbour adds it; anything else is ignored.
   */
  function selectCell(index) {
    if (index < 0 || index >= CELLS) return;
    const last = state.selected[state.selected.length - 1];
    if (last === index) {
      state.selected.pop();
      return;
    }
    if (state.selected.includes(index)) return;
    if (state.selected.length === 0 || isAdjacent(last, index)) {
      state.selected.push(index);
    }
  }

  /** Drop the letters above each cleared cell down, and deal fresh letters
   *  in at the top. The refill always leaves at least two tiles of the
   *  letter the chain needs next, so the chain can never get stuck. */
  function refill(cleared) {
    const need = requiredLetter();
    for (let col = 0; col < GRID.cols; col += 1) {
      const kept = [];
      for (let row = GRID.rows - 1; row >= 0; row -= 1) {
        const i = indexOf(col, row);
        if (!cleared.has(i)) kept.push(state.grid[i]);
      }
      for (let row = GRID.rows - 1; row >= 0; row -= 1) {
        const i = indexOf(col, row);
        const fromBelow = GRID.rows - 1 - row;
        state.grid[i] = fromBelow < kept.length ? kept[fromBelow] : randomLetter(random);
      }
    }
    if (need !== null) {
      let count = state.grid.filter((letter) => letter === need).length;
      let guard = 0;
      while (count < 2 && guard < 40) {
        guard += 1;
        const i = Math.floor(random() * CELLS);
        if (state.grid[i] !== need) {
          state.grid[i] = need;
          count += 1;
        }
      }
      // Need tiles alone don't make a word: if no valid word starts with
      // the required letter, plant one in a row, so the chain can never
      // get stuck waiting on the board.
      if (findWordPath(need) === null) {
        const options = wordsStartingWith(need);
        if (options.length > 0) {
          const word = options[Math.floor(random() * options.length)].toUpperCase();
          const row = Math.floor(random() * GRID.rows);
          const col = Math.floor(random() * (GRID.cols - word.length + 1));
          for (let k = 0; k < word.length; k += 1) {
            state.grid[indexOf(col + k, row)] = word[k];
          }
        }
      }
    }
  }

  /** Submit the selected letters as a word. Returns EVENT_GOOD or EVENT_BAD. */
  function submit() {
    const word = currentWord();
    if (word.length < MIN_WORD) {
      state.message = `Too short — a word needs ${MIN_WORD} letters or more.`;
      state.messageKind = 'bad';
      return EVENT_BAD;
    }
    const need = requiredLetter();
    if (need !== null && word[0] !== need) {
      state.message = `Chain rule! This word must start with “${need.toUpperCase()}”.`;
      state.messageKind = 'bad';
      return EVENT_BAD;
    }
    if (!isWord(word)) {
      state.message = `“${word.toUpperCase()}” is not in the word list — try another.`;
      state.messageKind = 'bad';
      return EVENT_BAD;
    }
    // Longer words pay a bonus; every 5th linked word earns bonus time,
    // so a hot streak is rewarded and the round's pace rises as you chain.
    const longBonus = word.length >= 5 ? POINTS_LONG_WORD : 0;
    const points = word.length * POINTS_PER_LETTER + state.chain.length * POINTS_PER_CHAIN_LINK + longBonus;
    state.score += points;
    state.chain.push(word);
    state.wordsFound += 1;
    if (word.length > state.bestWord.length) state.bestWord = word;
    state.lastGain = { points, at: Date.now() };
    let bonusText = '';
    if (state.chain.length % TIME_BONUS_EVERY === 0) {
      state.timeLeft = Math.min(ROUND_SECONDS, state.timeLeft + TIME_BONUS_SECONDS);
      bonusText = `  +${TIME_BONUS_SECONDS}s TIME BONUS!`;
    }
    const cleared = new Set(state.selected);
    state.selected = [];
    refill(cleared);
    const next = requiredLetter();
    state.message = `CHAIN +${points}! “${word.toUpperCase()}” links on — next word starts with “${next.toUpperCase()}”.${bonusText}`;
    state.messageKind = 'good';
    return EVENT_GOOD;
  }

  function shuffle() {
    if (state.shuffles <= 0) {
      state.message = 'No shuffles left.';
      state.messageKind = 'bad';
      return;
    }
    state.shuffles -= 1;
    freshGrid();
    state.selected = [];
    state.message = `Shuffled — ${state.shuffles} shuffle${state.shuffles === 1 ? '' : 's'} left.`;
    state.messageKind = 'info';
  }

  /** Advance the round clock. Returns EVENT_OVER when time runs out. */
  function step(dt) {
    if (!state.running || state.timeLeft <= 0) return 0;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.running = false;
      state.message = 'Time up!';
      state.messageKind = 'info';
      return EVENT_OVER;
    }
    return 0;
  }

  /**
   * Find one valid word path on the board (depth-first, longest first),
   * optionally forced to start with `startLetter`. Used by the screenshot
   * staging so the play scenes show real words a player could spell.
   */
  function findWordPath(startLetter) {
    // Longest valid word found wins, so the staged scenes show real,
    // satisfying words rather than the first three letters that fit.
    let best = null;
    let budget = 4000;
    const visited = new Set();
    const path = [];
    function dfs(word) {
      if (budget <= 0) return;
      budget -= 1;
      if (word.length >= MIN_WORD && isWord(word)) {
        if (best === null || path.length > best.length) best = [...path];
      }
      if (word.length >= 5) return;
      const last = path[path.length - 1];
      for (let i = 0; i < CELLS; i += 1) {
        if (budget <= 0) return;
        if (visited.has(i)) continue;
        if (path.length > 0 && !isAdjacent(last, i)) continue;
        visited.add(i);
        path.push(i);
        dfs(word + state.grid[i]);
        path.pop();
        visited.delete(i);
      }
    }
    for (let i = 0; i < CELLS; i += 1) {
      if (startLetter !== null && state.grid[i] !== startLetter) continue;
      visited.add(i);
      path.push(i);
      dfs(state.grid[i]);
      path.pop();
      visited.delete(i);
      if (best !== null && best.length >= 5) break;
    }
    return best;
  }

  reset();
  return { state, reset, selectCell, submit, clearSelection, shuffle, step, currentWord, requiredLetter, findWordPath };
}
