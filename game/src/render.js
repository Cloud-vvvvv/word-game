// Everything the player sees, drawn on one canvas: the title screen with
// the rules and the twist, the board with its chain panel, and the end of
// a round. Every screen is drawn from the world state, so a screenshot of
// a staged scene is a screenshot of the real game.
//
// Visual language: deep indigo night, warm amber for the chain's energy,
// teal for the link rule. Tiles are soft white on dark slate; the selected
// path glows amber; tiles holding the letter the chain needs next are
// ringed in teal so the rule is visible at a glance.
import { BUTTONS, FIELD, FONT, GRID, PALETTE, ROUND_SECONDS } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

/** Logical size of one grid cell, including its gap. */
const CELL = GRID.cell + GRID.gap;

export function cellAt(x, y) {
  const col = Math.floor((x - GRID.x) / CELL);
  const row = Math.floor((y - GRID.y) / CELL);
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return -1;
  const insideX = x - GRID.x - col * CELL < GRID.cell;
  const insideY = y - GRID.y - row * CELL < GRID.cell;
  return insideX && insideY ? row * GRID.cols + col : -1;
}

export function buttonAt(x, y) {
  for (const [name, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return name;
  }
  return null;
}

function inRect(p, r) {
  return p !== null && p !== undefined && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function fit(now) {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    // Night gradient + two soft colour glows, so the board never sits on
    // a flat slab of dark.
    const bg = ctx.createLinearGradient(0, -oy / scale, 0, FIELD.height + oy / scale);
    bg.addColorStop(0, PALETTE.backdropTop);
    bg.addColorStop(1, PALETTE.backdropBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(-ox / scale, -oy / scale, canvas.width / scale, canvas.height / scale);
    const pulse = 0.75 + 0.25 * Math.sin((now || 0) / 900);
    let glow = ctx.createRadialGradient(180, 60, 10, 180, 60, 420);
    glow.addColorStop(0, PALETTE.glowAmber.replace('0.10', (0.10 * pulse).toFixed(3)));
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    glow = ctx.createRadialGradient(1150, 700, 10, 1150, 700, 460);
    glow.addColorStop(0, PALETTE.glowTeal);
    glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function text(str, x, y, size, color, align = 'left', weight = 600, spacing = 0) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(str, x, y);
    if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }

  function roundRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function gradientRect(x, y, w, h, r, top, bottom, stroke) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    roundRect(x, y, w, h, r, g, stroke);
  }

  function drawHeader(state, best, screen) {
    text('WORD CHAIN', 56, 34, 34, PALETTE.text, 'left', 800, 2);
    // Amber rule under the title, a small signature of the brand.
    ctx.fillStyle = PALETTE.accent;
    ctx.fillRect(58, 56, 64, 4);
    text('Link by link — every word starts where the last one ended.', 308, 36, 16, PALETTE.muted);
    // Score in a pill, so the number reads even at a glance.
    roundRect(1050, 12, 174, 44, 12, PALETTE.panel, PALETTE.panelEdge);
    text('SCORE', 1066, 34, 13, PALETTE.muted, 'left', 700, 1);
    text(String(state.score), 1208, 35, 24, PALETTE.accent, 'right', 800);
    text(`BEST  ${Math.max(best, state.score)}`, 1224, 66, 15, PALETTE.muted, 'right');
    // Floating "+N" pop in the empty header space for a moment after a
    // word links on (right of the tagline, clear of the score pill).
    // Only during play — on the title and game-over screens it would
    // peek out from behind the overlay panel.
    if (screen === SCREEN_PLAY && state.lastGain !== null && state.lastGain !== undefined) {
      const age = Date.now() - state.lastGain.at;
      if (age < 1400) {
        ctx.globalAlpha = Math.max(0, 1 - age / 1400);
        text(`+${state.lastGain.points}`, 990, 86 - age / 120, 20, PALETTE.good, 'center', 800);
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawGrid(state, now) {
    const need = state.chain.length === 0 ? null : state.chain[state.chain.length - 1].slice(-1);
    for (let i = 0; i < state.grid.length; i += 1) {
      const col = i % GRID.cols;
      const row = Math.floor(i / GRID.cols);
      const x = GRID.x + col * CELL;
      const y = GRID.y + row * CELL;
      const isSelected = state.selected.includes(i);
      const isNeed = need !== null && !isSelected && state.grid[i] === need;
      if (isSelected) {
        ctx.save();
        ctx.shadowColor = 'rgba(255, 209, 102, 0.55)';
        ctx.shadowBlur = 22;
        gradientRect(x - 2, y - 2, GRID.cell + 4, GRID.cell + 4, 16, PALETTE.accentHi, PALETTE.accentDark, null);
        ctx.restore();
      } else {
        gradientRect(x, y, GRID.cell, GRID.cell, 14, PALETTE.gridCellTop, PALETTE.gridCellBottom, isNeed ? PALETTE.chain : PALETTE.panelEdge);
        // Top highlight, so tiles read as raised, not flat.
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.fillRect(x + 10, y + 3, GRID.cell - 20, 3);
        if (isNeed) {
          // Teal dot: this tile holds the letter the chain needs next.
          ctx.fillStyle = PALETTE.chain;
          ctx.beginPath();
          ctx.arc(x + GRID.cell - 14, y + 14, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (state.selected.length > 1) {
      ctx.save();
      ctx.strokeStyle = PALETTE.accent;
      ctx.shadowColor = 'rgba(255, 209, 102, 0.7)';
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // Marching dashes give the path a sense of motion.
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -((now || 0) / 40) % 24;
      ctx.beginPath();
      state.selected.forEach((idx, n) => {
        const cx = GRID.x + (idx % GRID.cols) * CELL + GRID.cell / 2;
        const cy = GRID.y + Math.floor(idx / GRID.cols) * CELL + GRID.cell / 2;
        if (n === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < state.grid.length; i += 1) {
      const col = i % GRID.cols;
      const row = Math.floor(i / GRID.cols);
      const x = GRID.x + col * CELL;
      const y = GRID.y + row * CELL;
      const selIndex = state.selected.indexOf(i);
      const isSelected = selIndex >= 0;
      // The most recently picked letter pops a touch larger.
      const pop = isSelected && selIndex === state.selected.length - 1 ? 56 : 52;
      text(state.grid[i], x + GRID.cell / 2, y + GRID.cell / 2 + 2, pop, isSelected ? PALETTE.selectedText : PALETTE.tile, 'center', 800);
      if (isSelected) {
        roundRect(x + GRID.cell - 30, y + 8, 22, 22, 11, PALETTE.selectedText, null);
        text(String(selIndex + 1), x + GRID.cell - 19, y + 20, 14, PALETTE.selected, 'center', 800);
      }
    }
  }

  function drawPanel(state, screen, hover, now) {
    const x = 620;
    gradientRect(x, 96, 604, 104, 16, PALETTE.panelHi, PALETTE.panel, PALETTE.panelEdge);
    text('CURRENT WORD', x + 24, 122, 14, PALETTE.muted, 'left', 700, 1);
    const word = state.selected.map((i) => state.grid[i]).join('');
    text(word === '' ? '— pick letters —' : word, x + 24, 162, 40, word === '' ? PALETTE.muted : PALETTE.text, 'left', 800, word === '' ? 0 : 3);
    const need = state.chain.length === 0 ? null : state.chain[state.chain.length - 1].slice(-1);
    if (need === null) {
      text('First word: anything, 3+ letters.', x + 24, 190, 16, PALETTE.chain);
    } else {
      text('Next word must start with', x + 24, 190, 16, PALETTE.chain);
      // The required letter as a chip, so the rule is unmissable.
      const label = `“${need.toUpperCase()}”`;
      ctx.font = `800 18px ${FONT}`;
      const w = ctx.measureText(label).width + 22;
      roundRect(x + 232, 176, w, 28, 14, PALETTE.chainDark, PALETTE.chain);
      text(label, x + 232 + w / 2, 191, 18, '#ffffff', 'center', 800);
    }

    // Feedback line, between the buttons and the chain panel.
    const color = state.messageKind === 'good' ? PALETTE.good : state.messageKind === 'bad' ? PALETTE.bad : PALETTE.muted;
    text(state.message, x, 284, 16, color);

    // Buttons, with a hover lift.
    for (const [name, b] of Object.entries(BUTTONS)) {
      const isHover = inRect(hover, b);
      const disabled = name === 'shuffle' && state.shuffles <= 0;
      const y = isHover && !disabled ? b.y - 2 : b.y;
      const label = b.label.replace('(3)', `(${state.shuffles})`);
      if (name === 'submit') {
        ctx.save();
        ctx.shadowColor = 'rgba(245, 166, 35, 0.45)';
        ctx.shadowBlur = isHover ? 18 : 10;
        gradientRect(b.x, y, b.w, b.h, 12, PALETTE.accentHi, PALETTE.accentDark, null);
        ctx.restore();
        text(label, b.x + b.w / 2, y + b.h / 2 + 1, 18, PALETTE.accentText, 'center', 800);
      } else {
        gradientRect(b.x, y, b.w, b.h, 12, isHover ? PALETTE.gridCellHot : PALETTE.panelHi, PALETTE.panel, disabled ? PALETTE.panelEdge : isHover ? PALETTE.accent : PALETTE.panelEdge);
        text(label, b.x + b.w / 2, y + b.h / 2 + 1, 18, disabled ? PALETTE.muted : PALETTE.text, 'center', 800);
      }
    }

    // Chain panel: the linked words, each one's first letter in teal —
    // that letter is the link to the word before it.
    gradientRect(x, 302, 604, 214, 16, PALETTE.panelHi, PALETTE.panel, PALETTE.panelEdge);
    text(`THE CHAIN  ·  ${state.chain.length} word${state.chain.length === 1 ? '' : 's'}  ·  ${state.wordsFound} found`, x + 24, 328, 15, PALETTE.muted, 'left', 700);
    if (state.chain.length === 0) {
      text('Your words will link up here, one after another,', x + 24, 362, 17, PALETTE.muted);
      text('each starting with the last letter of the one before.', x + 24, 388, 17, PALETTE.muted);
      // Ghost example, so the panel is never an empty box.
      text('GUEST  →  TOWER  →  RATE', x + 24, 428, 18, PALETTE.panelEdge, 'left', 800);
      text('try it — link your first two words', x + 24, 458, 15, PALETTE.muted);
    } else {
      const shown = state.chain.slice(-6);
      // Thin teal spine linking the rows.
      ctx.strokeStyle = PALETTE.chain;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 34, 362);
      ctx.lineTo(x + 34, 360 + (shown.length - 1) * 26);
      ctx.stroke();
      ctx.globalAlpha = 1;
      shown.forEach((w, n) => {
        const y = 360 + n * 26;
        const idx = state.chain.length - shown.length + n;
        text(`${idx + 1}.`, x + 48, y, 17, PALETTE.muted, 'left', 700);
        const upper = w.toUpperCase();
        if (idx === 0) {
          text(upper, x + 78, y, 19, PALETTE.text, 'left', 800);
        } else {
          text(upper[0], x + 78, y, 19, PALETTE.chain, 'left', 800);
          ctx.font = `800 19px ${FONT}`;
          const w0 = ctx.measureText(upper[0]).width;
          text(upper.slice(1), x + 78 + w0, y, 19, PALETTE.text, 'left', 800);
        }
        text(`+${upper.length * 10 + idx * 5}`, x + 300, y, 15, PALETTE.muted, 'left', 700);
      });
      const nextNeed = state.chain[state.chain.length - 1].slice(-1).toUpperCase();
      text(`Next link starts with “${nextNeed}” — look for the teal dots on the board.`, x + 24, 360 + shown.length * 26 + 8, 15, PALETTE.chain);
    }

    // Time bar.
    const frac = Math.max(0, state.timeLeft / ROUND_SECONDS);
    const low = frac < 0.25;
    const pulse = low ? 0.65 + 0.35 * Math.sin((now || 0) / 180) : 1;
    ctx.globalAlpha = pulse;
    text(`TIME  ${Math.ceil(state.timeLeft)}s`, x, 546, 18, low ? PALETTE.timeLow : PALETTE.text, 'left', 800);
    ctx.globalAlpha = 1;
    roundRect(x, 560, 604, 18, 9, PALETTE.panel, PALETTE.panelEdge);
    if (frac > 0) {
      const g = ctx.createLinearGradient(x, 0, x + 604, 0);
      g.addColorStop(0, low ? PALETTE.timeLow : PALETTE.timeBar);
      g.addColorStop(1, low ? PALETTE.timeLow : PALETTE.chain);
      roundRect(x, 560, Math.max(18, 604 * frac), 18, 9, g, null);
    }
    text('90 seconds a round · 5-letter words +10 · every 5th link earns +3s', x, 606, 15, PALETTE.muted);
  }

  function drawFooter() {
    text('Click adjacent letters to spell  ·  Enter = submit  ·  Backspace = undo  ·  Esc = clear  ·  S = shuffle  ·  P = pause  ·  M = mute', 640, 668, 16, PALETTE.muted, 'center');
  }

  function overlay(w, h, fill) {
    ctx.fillStyle = 'rgba(9, 11, 19, 0.66)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 30;
    roundRect((FIELD.width - w) / 2, (FIELD.height - h) / 2, w, h, 22, fill, PALETTE.panelEdge);
    ctx.restore();
    // Amber top rule, the panel's signature.
    ctx.fillStyle = PALETTE.accent;
    ctx.fillRect((FIELD.width - w) / 2 + 40, (FIELD.height - h) / 2, 72, 4);
  }

  function drawChainDiagram(cx, y) {
    // GUEST → TOWER → RATE, with each linking letter in teal.
    const chips = ['GUEST', 'TOWER', 'RATE'];
    const gap = 26;
    ctx.font = `800 22px ${FONT}`;
    const widths = chips.map((c) => ctx.measureText(c).width + 36);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (chips.length - 1) * 2;
    let x = cx - total / 2;
    chips.forEach((chip, n) => {
      roundRect(x, y, widths[n], 48, 12, PALETTE.panelHi, n === 0 ? PALETTE.panelEdge : PALETTE.chain);
      const upper = chip;
      if (n === 0) {
        text(upper, x + widths[n] / 2, y + 25, 22, PALETTE.text, 'center', 800);
      } else {
        text(upper[0], x + 18, y + 25, 22, PALETTE.chain, 'left', 800);
        const w0 = ctx.measureText(upper[0]).width;
        text(upper.slice(1), x + 18 + w0, y + 25, 22, PALETTE.text, 'left', 800);
      }
      x += widths[n];
      if (n < chips.length - 1) {
        text('→', x + gap, y + 25, 24, PALETTE.accent, 'center', 800);
        x += gap * 2;
      }
    });
  }

  function drawTitle(best) {
    overlay(920, 580, PALETTE.panel);
    const cx = FIELD.width / 2;
    const top = (FIELD.height - 580) / 2;
    text('WORD CHAIN', cx, top + 62, 66, PALETTE.accent, 'center', 800, 4);
    text('Link by link — every word starts where the last one ended.', cx, top + 112, 20, PALETTE.text, 'center');
    text('THE TWIST', cx, top + 152, 15, PALETTE.chain, 'center', 800, 2);
    drawChainDiagram(cx, top + 176);
    text('HOW TO PLAY', cx, top + 268, 15, PALETTE.chain, 'center', 800, 2);
    const steps = [
      ['1', 'Click letters next to each other to spell a word (3+ letters).'],
      ['2', 'Enter submits it — start with the right letter and it links on.'],
      ['3', 'Used letters burn away, fresh ones fall in. 90 seconds — chain as many as you can!'],
    ];
    steps.forEach(([num, line], n) => {
      const y = top + 300 + n * 32;
      ctx.fillStyle = PALETTE.accent;
      ctx.beginPath();
      ctx.arc(cx - 330, y, 13, 0, Math.PI * 2);
      ctx.fill();
      text(num, cx - 330, y + 1, 15, PALETTE.accentText, 'center', 800);
      text(line, cx - 306, y, 18, PALETTE.text, 'left');
    });
    // A real PLAY button, not just a line of text.
    ctx.save();
    ctx.shadowColor = 'rgba(74, 222, 128, 0.4)';
    ctx.shadowBlur = 16;
    gradientRect(cx - 150, top + 420, 300, 56, 28, '#86efac', PALETTE.start, null);
    ctx.restore();
    text('▶  PLAY', cx, top + 449, 24, '#052e12', 'center', 800, 1);
    text('Mouse + keyboard  ·  Enter submit  ·  Backspace undo  ·  S shuffle (3 per round)', cx, top + 500, 16, PALETTE.muted, 'center');
    if (best > 0) {
      roundRect(cx - 90, top + 524, 180, 30, 15, PALETTE.panelHi, PALETTE.panelEdge);
      text(`★  Best score: ${best}`, cx, top + 540, 16, PALETTE.accent, 'center', 800);
    }
  }

  function drawOver(state, best) {
    overlay(920, 540, PALETTE.panel);
    const cx = FIELD.width / 2;
    const top = (FIELD.height - 540) / 2;
    text('TIME UP!', cx, top + 58, 56, PALETTE.accent, 'center', 800, 3);
    if (state.score > 0 && state.score >= best) {
      roundRect(cx - 78, top + 92, 156, 30, 15, PALETTE.accent, null);
      text('★ NEW BEST!', cx, top + 108, 16, PALETTE.accentText, 'center', 800);
    }
    // Stat boxes: score, words, best word.
    const stats = [
      ['FINAL SCORE', String(state.score)],
      ['WORDS LINKED', String(state.wordsFound)],
      ['BEST WORD', state.bestWord === '' ? '—' : state.bestWord.toUpperCase()],
    ];
    stats.forEach(([label, value], n) => {
      const x = cx - 330 + n * 230;
      roundRect(x, top + 138, 210, 84, 14, PALETTE.panelHi, PALETTE.panelEdge);
      text(label, x + 105, top + 164, 13, PALETTE.muted, 'center', 700, 1);
      text(value, x + 105, top + 196, 28, n === 0 ? PALETTE.accent : PALETTE.text, 'center', 800);
    });
    if (state.chain.length > 0) {
      text('YOUR CHAIN', cx, top + 262, 15, PALETTE.chain, 'center', 800, 2);
      // Wrapped chips, so a long chain never truncates to "…".
      const words = state.chain.map((w) => w.toUpperCase());
      const maxW = 800;
      const lines = [];
      let line = [];
      let lineW = 0;
      ctx.font = `800 18px ${FONT}`;
      words.forEach((w) => {
        const wW = ctx.measureText(w).width + 20;
        const add = line.length === 0 ? wW : wW + 34;
        if (lineW + add > maxW && line.length > 0) {
          lines.push(line);
          line = [w];
          lineW = wW;
        } else {
          line.push(w);
          lineW += add;
        }
      });
      if (line.length > 0) lines.push(line);
      lines.slice(0, 3).forEach((ln, li) => {
        const y = top + 296 + li * 40;
        let total = 0;
        ln.forEach((w) => { total += ctx.measureText(w).width + 20 + 34; });
        total -= 34;
        let x = cx - total / 2;
        ln.forEach((w, wi) => {
          const wW = ctx.measureText(w).width + 20;
          roundRect(x, y - 17, wW, 34, 10, PALETTE.panelHi, PALETTE.panelEdge);
          text(w, x + wW / 2, y + 1, 18, PALETTE.text, 'center', 800);
          x += wW;
          if (wi < ln.length - 1) {
            text('→', x + 17, y + 1, 18, PALETTE.chain, 'center', 800);
            x += 34;
          }
        });
      });
      if (lines.length > 3) text(`…and ${state.chain.length - lines.slice(0, 3).flat().length} more words`, cx, top + 296 + 3 * 40, 15, PALETTE.muted, 'center');
    } else {
      text('No word linked this round.', cx, top + 290, 19, PALETTE.muted, 'center');
    }
    ctx.save();
    ctx.shadowColor = 'rgba(74, 222, 128, 0.4)';
    ctx.shadowBlur = 16;
    gradientRect(cx - 190, top + 428, 380, 56, 28, '#86efac', PALETTE.start, null);
    ctx.restore();
    text('▶  PLAY AGAIN', cx, top + 457, 24, '#052e12', 'center', 800, 1);
    text('How many words can you link before the clock runs out?', cx, top + 508, 16, PALETTE.muted, 'center');
  }

  function drawPaused() {
    overlay(520, 240, PALETTE.panel);
    const cx = FIELD.width / 2;
    const top = (FIELD.height - 240) / 2;
    text('PAUSED', cx, top + 70, 44, PALETTE.text, 'center', 800, 3);
    text('Press P or click to keep playing.', cx, top + 140, 18, PALETTE.muted, 'center');
  }

  function draw(state, screen, best, fx) {
    const now = fx !== undefined && fx !== null && fx.now !== undefined ? fx.now : 0;
    const hover = fx !== undefined && fx !== null ? fx.hover : null;
    fit(now);
    drawHeader(state, best, screen);
    if (screen === SCREEN_TITLE) {
      drawGrid(state, now);
      drawPanel(state, screen, hover, now);
      drawTitle(best);
    } else if (screen === SCREEN_OVER) {
      drawGrid(state, now);
      drawPanel(state, screen, hover, now);
      drawOver(state, best);
    } else {
      drawGrid(state, now);
      drawPanel(state, screen, hover, now);
      if (screen === SCREEN_PAUSED) drawPaused();
    }
    drawFooter();
  }

  return { draw };
}
