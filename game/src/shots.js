// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world, steered by the same word finder a
// player could use, so every frame is what a short game really looks like
// and the same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 34;

/** Pick a word on the board and spell it out, letter by letter. */
function playOneWord(world) {
  const need = world.requiredLetter();
  const path = world.findWordPath(need);
  if (path === null) {
    world.shuffle();
    return false;
  }
  for (const cell of path) world.selectCell(cell);
  world.submit();
  return true;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Three linked words in the chain, then a fourth word half-spelled, so
    // the frame shows a real chain, the score, the feedback, the teal
    // next-letter dots and a live selection.
    playOneWord(world);
    playOneWord(world);
    playOneWord(world);
    // The refill guarantees need-letter tiles, not a full word starting
    // with one — if this board has none, shuffle and try again so the
    // frame always shows a live half-spelled word.
    let path = world.findWordPath(world.requiredLetter());
    for (let tries = 0; path === null && tries < 3; tries += 1) {
      world.shuffle();
      path = world.findWordPath(world.requiredLetter());
    }
    if (path !== null) {
      for (const cell of path.slice(0, Math.max(2, path.length - 1))) world.selectCell(cell);
      // A shuffle above would have overwritten the feedback line; put the
      // chain message back so the frame reads as a live game.
      const last = world.state.chain[world.state.chain.length - 1];
      const gain = world.state.lastGain === null ? 0 : world.state.lastGain.points;
      world.state.message = `CHAIN +${gain}! “${last.toUpperCase()}” links on — next word starts with “${world.requiredLetter().toUpperCase()}”.`;
      world.state.messageKind = 'good';
    }
    for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) world.step(STEP);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // End: keep playing words as a hurried player would, until the clock
  // runs out or the chain reaches a strong round (26 words — a great
  // human round in 90 seconds), then show the game-over screen.
  let guard = 0;
  while (world.state.timeLeft > 0 && guard < 20000 && world.state.wordsFound < 26) {
    guard += 1;
    world.step(STEP);
    if (guard % 60 === 0) playOneWord(world);
  }
  world.state.timeLeft = 0;
  world.state.running = false;
  return { screen: SCREEN_OVER, best: world.state.score };
}
