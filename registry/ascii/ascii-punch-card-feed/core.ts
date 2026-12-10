import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiPunchCardFeedProps extends MotionProps {
  /** Card pattern and the guides that hold that stock. */
  pattern: "alphabet" | "stripe" | "block";
  /** How long the feed holds each row in milliseconds. */
  interval: number;
  /** Amount of the optional marks that go through as punches. */
  density: number;
}

export const defaults: AsciiPunchCardFeedProps = {
  pattern: "alphabet",
  interval: 1050,
  density: 0.75,
  paused: false,
  time: null,
  seed: 1,
};

const PUNCH_COLS = 43;
const PUNCH_ROWS = 21;
const PUNCH_LEADING = 1.12;
const PUNCH_DIE = 8;
const PUNCH_CARD_ROWS = 8;
const PUNCH_PITCH = 10;
const PUNCH_LETTER = ["01110", "11011", "10001", "10001", "11111", "10001", "10001", "10001"];

function punchBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function punchHole(pattern: AsciiPunchCardFeedProps["pattern"], row: number, col: number, density: number, seed: number): boolean {
  if (col === 0) return true;
  if (pattern === "alphabet" && col <= 5) return PUNCH_LETTER[row]?.[col - 1] === "1";
  if (pattern === "stripe" && col < 3) return col === 1 || row % 2 === 0;
  const group = (row * 3 + col * 5 + seed) % 11;
  if (pattern === "stripe") return (row === 1 || row === 5 || col >= 7) && group < 10 * density;
  if (pattern === "block") return (row < 3) === (col < 5) && group < 12 * density;
  return col > 6 && group < 7 * density;
}

export const mount: Mount<AsciiPunchCardFeedProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const drawing = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());
  const metric = measureCell(GRID_FONT, 100, PUNCH_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(25, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (PUNCH_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (PUNCH_ROWS * PUNCH_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: PUNCH_LEADING,
    renderer: "canvas", fixedCells: true, color: "",
  }, () => loop?.redraw());
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!alive) return;
    const next = fitFont();
    if (next !== fontSize) {
      fontSize = next;
      grid.update({ fontSize });
    }
  }) : null;
  observer?.observe(drawing.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - PUNCH_COLS) / 2);
    const oy = Math.floor((grid.rows - PUNCH_ROWS) / 2);
    const { fg, muted, accent } = palette.colors;
    const put = (x: number, y: number, char: string, color: string = fg): void => {
      grid.set(ox + x, oy + y, char, color);
    };
    const bar = (left: number, right: number, y: number, char: string, color: string): void => {
      for (let x = left; x <= right; x++) put(x, y, char, color);
    };
    const pattern = props.pattern;
    const density = punchBound(props.density, 0.75, 0.35, 1);
    const interval = punchBound(props.interval, 1050, 600, 1650);
    const seed = Math.round(punchBound(props.seed, 1, 1, 99));
    const elapsed = Math.max(0, Number.isFinite(milliseconds) ? milliseconds : 0);
    const clock = elapsed / interval + 5.08 + (seed - 1) * 0.002;
    const step = Math.floor(clock);
    const phase = clock - step;
    const advance = phase >= 0.86 ? 1 : 0;
    const stroke = phase > 0.19 && phase < 0.70 && step % PUNCH_PITCH < PUNCH_CARD_ROWS;
    const strike = phase > 0.37 && phase < 0.56 && stroke;
    const pinRow = strike ? PUNCH_DIE : stroke ? PUNCH_DIE - 1 : PUNCH_DIE - 2;
    const left = pattern === "stripe" ? 10 : 7;
    const right = 42 - left;
    const columns = Math.floor((right - left - 3) / 3) + 1;
    const column = (i: number): number => left + 2 + i * 3;
    grid.clear();

    for (let y = PUNCH_DIE; y <= 18; y++) {
      const relative = step + advance + PUNCH_DIE - y;
      if (relative < 0) continue;
      const row = relative % PUNCH_PITCH;
      if (row >= PUNCH_CARD_ROWS) continue;
      const lead = row === 0;
      const tail = row === PUNCH_CARD_ROWS - 1;
      put(left, y, lead ? "╰" : tail ? "┌" : "│", muted);
      put(right, y, lead ? "╯" : tail ? "┐" : "│", muted);
      for (let i = 0; i < columns; i++) {
        const x = column(i);
        const committed = relative < step || (relative === step && phase >= 0.37);
        if (committed && punchHole(pattern, row, i, density, seed)) put(x, y, "▪");
        else if (!lead) put(x, y, "·", muted);
      }
      if (lead) {
        for (let x = left + 1; x < right; x++) {
          if ((x - left - 2) % 3 !== 0) put(x, y, "─", muted);
        }
      }
    }

    const lm = left - 4;
    const rm = right + 4;
    bar(lm + 1, rm - 1, 3, "═", fg);
    bar(lm + 1, rm - 1, 5, "─", fg);
    put(lm, 3, "╔");
    put(rm, 3, "╗");
    put(lm, 5, "╠");
    put(rm, 5, "╣");
    for (let y = 4; y <= 11; y++) {
      if (y !== 5) {
        put(lm, y, "║");
        put(rm, y, "║");
      }
    }
    bar(lm + 1, left - 1, 8, "═", muted);
    bar(right + 1, rm - 1, 8, "═", muted);
    if (pattern === "block") {
      bar(lm, left - 1, 12, "▀", fg);
      bar(right + 1, rm, 12, "▀", fg);
    } else {
      for (const [x, char] of [[left - 1, "┤"], [right + 1, "├"]] as const) {
        put(x, 8, char, muted);
        put(x, 9, "│", muted);
        put(x, 10, "│", muted);
      }
    }

    // The head travels only while the current row is held in the die.
    for (let i = 0; i < columns; i++) {
      const active = punchHole(pattern, step % PUNCH_PITCH, i, density, seed);
      const tip = active ? pinRow : PUNCH_DIE - 2;
      const color = i === 0 ? accent : fg;
      for (let y = 6; y < tip; y++) put(column(i), y, "│", color);
      put(column(i), tip, tip === PUNCH_DIE ? "▾" : "╵", color);
    }
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 20, paused: props.paused, time: props.time, still: 1490, frame });
  return {
    update(next) {
      if (!alive) return;
      props = { ...props, ...next };
      palette.refresh();
      loop?.update({ paused: props.paused, time: props.time });
      loop?.redraw();
    },
    destroy() {
      if (!alive) return;
      alive = false;
      observer?.disconnect();
      loop?.destroy();
      palette.destroy();
      grid.destroy();
      drawing.remove();
      restore();
      attrs.restore();
    },
  };
};
