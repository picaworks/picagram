import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiClockCorrectionProps extends MotionProps {
  /** Arrangement and graduation of the two clock scales. */
  layout: "linear" | "split" | "coarse-fine";
  /** Greatest drift in glyph columns, from 3 to 9. */
  offset: number;
  /** Speed of the drift and correction cycle, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiClockCorrectionProps = {
  layout: "linear", offset: 7, speed: 1, paused: false, time: null, seed: 1,
};

const CLOCK_COLS = 45;
const CLOCK_ROWS = 21;
const CLOCK_LEADING = 1.12;
const CLOCK_INDEX = 22;

function clockCorrectionBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function clockCorrectionEase(t: number): number {
  return t * t * (3 - 2 * t);
}

export const mount: Mount<AsciiClockCorrectionProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("role", null);
  attributes.set("aria-label", null);
  attributes.set("aria-hidden", "true");
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const scales = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());

  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, CLOCK_LEADING);
    return Math.max(1, Math.min(27, Math.floor(Math.min(
      (scales.el.clientWidth - 12) / (CLOCK_COLS * cell.w / 100),
      (scales.el.clientHeight - 12) / (CLOCK_ROWS * CLOCK_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(scales.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: CLOCK_LEADING,
    renderer: "canvas", fixedCells: true, color: "",
  }, () => loop?.redraw());
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!alive) return;
    const size = fitFont();
    if (size !== fontSize) {
      fontSize = size;
      grid.update({ fontSize });
    }
  }) : null;
  observer?.observe(scales.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - CLOCK_COLS) / 2);
    const oy = Math.floor((grid.rows - CLOCK_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => grid.set(x + ox, y + oy, mark, color);
    const write = (x: number, y: number, text: string, color?: string): void => grid.write(x + ox, y + oy, text, color);
    const { accent, muted } = palette.colors;
    const split = props.layout === "split";
    const coarse = props.layout === "coarse-fine";
    const top = split ? 4 : 6;
    const bottom = split ? 17 : 15;
    const referenceStep = coarse ? 8 : 6;
    const correctionStep = coarse ? 4 : 6;
    const speed = clockCorrectionBound(props.speed, 1, 0.5, 1.75);
    const seed = clockCorrectionBound(props.seed, 1, 1, 99);
    const t = 0.13 + milliseconds * speed / 11000 + (seed - 1) * 0.003;
    const phase = t - Math.floor(t);
    const drift = phase < 0.53 ? clockCorrectionEase(phase / 0.53) :
      phase < 0.88 ? 1 - clockCorrectionEase((phase - 0.53) / 0.35) : 0;
    const offset = Math.round(drift * clockCorrectionBound(props.offset, 7, 3, 9));
    const moving = CLOCK_INDEX + offset;

    grid.clear();
    for (const row of [top, bottom]) {
      if (split) {
        write(3, row, "╞" + "═".repeat(14) + "╡", muted);
        write(26, row, "╞" + "═".repeat(14) + "╡", muted);
      } else {
        write(3, row, "╞" + "═".repeat(37) + "╡", muted);
      }
    }
    function divisions(index: number, row: number, step: number, lower: boolean): void {
      const direction = lower ? 1 : -1;
      for (let n = -10; n <= 10; n++) {
        const x = index + n * (step / 2);
        if (x < 4 || x > 40 || (split && x > 17 && x < 27)) continue;
        const major = n % 2 === 0;
        const junction = lower ? major ? "╤" : "┬" : major ? "╧" : "┴";
        put(x, row, junction, major ? undefined : muted);
        if (major) put(x, row + direction, "│");
      }
    }
    divisions(CLOCK_INDEX, top, referenceStep, false);
    divisions(moving, bottom, correctionStep, true);
    write(CLOCK_INDEX - 2 * referenceStep - 1, top - 2, "−2", muted);
    put(CLOCK_INDEX, top - 2, "0");
    write(CLOCK_INDEX + 2 * referenceStep, top - 2, "+2", muted);
    put(CLOCK_INDEX, top, "╋");
    put(CLOCK_INDEX, top + 1, "▼");
    put(moving, bottom - 1, "▲", accent);
    put(moving, bottom, "╋", accent);

    // A dimension line retains the reference point as the lower scale catches up.
    const middle = Math.floor((top + bottom) / 2);
    for (let y = top + 2; y < middle; y++) put(CLOCK_INDEX, y, "┆", muted);
    for (let y = middle + 1; y < bottom - 1; y++) put(moving, y, "┆", muted);
    if (offset > 0) {
      put(CLOCK_INDEX, middle, "└", muted);
      write(CLOCK_INDEX + 1, middle, "─".repeat(offset - 1), muted);
      put(moving, middle, "┐", muted);
    } else {
      put(CLOCK_INDEX, middle, "◆", accent);
    }
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 18, paused: props.paused, time: props.time, still: 1400, frame });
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
      scales.remove();
      restore();
      attributes.restore();
    },
  };
};
