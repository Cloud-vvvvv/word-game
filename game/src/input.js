// Keyboard and pointer input. One-shot presses (start, submit, pause) are
// queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice. Pointer clicks on the
// canvas are reported as logical playfield coordinates.
import { FIELD } from './config.js';
import { buttonAt, cellAt } from './render.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SUBMIT = 4;
export const ACTION_UNDO = 8;
export const ACTION_CLEAR = 16;
export const ACTION_SHUFFLE = 32;
export const ACTION_MUTE = 64;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let hover = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_UNDO;
    } else if (event.code === 'KeyS') {
      if (!event.repeat) actions |= ACTION_SHUFFLE;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    actions = 0;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(event);
    click = { x, y };
    const cell = cellAt(x, y);
    const button = buttonAt(x, y);
    if (cell >= 0) click.cell = cell;
    if (button !== null) click.button = button;
  });

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
  });

  return {
    takeHover() {
      return hover;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
