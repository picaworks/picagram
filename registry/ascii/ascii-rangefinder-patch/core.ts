import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiRangefinderPatchProps extends MotionProps {
  /** The subject used to judge when the split image is aligned. */
  subject: "rail" | "corner" | "post";
  /** Maximum horizontal separation of the two halves in cells. */
  separation: number;
  /** Rate of the focus sweep. */
  speed: number;
}

export const defaults: AsciiRangefinderPatchProps = {
  subject: "rail",
  separation: 5,
  speed: 1,
  paused: false,
  time: null,
  seed: 1,
};

const FINDER_COLS = 40;
const FINDER_ROWS = 20;
const FINDER_LEADING = 1.12;
const FINDER_STILL = 3250;

function finderBound(value: number, fallback: number, low: number, high: number): number {
  return Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : fallback;
}

function finderEase(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export const mount: Mount<AsciiRangefinderPatchProps> = (host, initial = {}) => {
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
  const metric = measureCell(GRID_FONT, 100, FINDER_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (FINDER_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (FINDER_ROWS * FINDER_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0,
    fontFamily: GRID_FONT,
    fontSize,
    lineHeight: FINDER_LEADING,
    renderer: "canvas",
    fixedCells: true,
    color: "",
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

  function draw(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - FINDER_COLS) / 2);
    const oy = Math.floor((grid.rows - FINDER_ROWS) / 2);
    const put = (x: number, y: number, glyph: string, color?: string): void => {
      grid.set(ox + x, oy + y, glyph, color);
    };
    const horizontal = (left: number, right: number, y: number, color: string): void => {
      for (let x = left; x <= right; x++) put(x, y, "─", color);
    };
    const vertical = (x: number, top: number, bottom: number, color: string): void => {
      for (let y = top; y <= bottom; y++) put(x, y, "│", color);
    };

    const { fg, muted, accent } = palette.colors;
    const speed = finderBound(props.speed, 1, 0.5, 2);
    const separation = Math.round(finderBound(props.separation, 5, 2, 6));
    const seed = Math.round(finderBound(props.seed, 1, 1, 99));
    const clock = (Number.isFinite(milliseconds) ? milliseconds : 0) * speed / 5600 + (seed - 1) / 170;
    const phase = clock - Math.floor(clock);
    const distance = Math.max(1 - finderEase((phase - 0.04) / 0.45), finderEase((phase - 0.71) / 0.28));
    const shift = Math.round(separation * distance) * (props.subject === "corner" ? -1 : 1);
    grid.clear();

    // The framing and horizontal split are fixed in screen space.
    for (const [x, y, mark, ix, iy] of [
      [2, 2, "┌", 1, 1], [37, 2, "┐", -1, 1],
      [2, 16, "└", 1, -1], [37, 16, "┘", -1, -1],
    ] as const) {
      put(x, y, mark, fg);
      for (let i = 1; i <= 4; i++) put(x + ix * i, y, "─", muted);
      for (let i = 1; i <= 2; i++) put(x, y + iy * i, "│", muted);
    }
    horizontal(10, 29, 4, muted);
    horizontal(10, 29, 15, muted);
    vertical(9, 5, 14, muted);
    vertical(30, 5, 14, muted);
    for (const [x, y, mark] of [[9, 4, "┌"], [30, 4, "┐"], [9, 15, "└"], [30, 15, "┘"]] as const) {
      put(x, y, mark, muted);
    }
    for (let x = 11; x <= 28; x += 2) put(x, 10, "╌", muted);
    put(8, 10, "╶", accent);
    put(31, 10, "╴", accent);
    put(9, 10, "├", muted);
    put(30, 10, "┤", muted);

    function subjectRow(y: number, delta: number, ghost: boolean): void {
      function sample(x: number, glyph: string, tone = fg): void {
        const at = x + delta;
        if (at > 9 && at < 30) put(at, y, ghost ? "░" : glyph, ghost ? muted : tone);
      }
      if (props.subject === "corner") {
        const inset = y <= 6 ? 0 : y === 7 ? 1 : 3;
        const edge = 15 + inset;
        if (y === 6) for (let x = 16; x <= 26; x++) sample(x, "▀");
        if (y === 13) for (let x = 19; x <= 25; x++) sample(x, "▄");
        sample(edge, y <= 7 ? "╲" : "▌");
        sample(edge + 1, "█");
        if (y !== 6 && y !== 13) sample(26, "│", muted);
      } else if (props.subject === "post") {
        sample(17, "▐");
        sample(18, "█");
        sample(19, "█");
        sample(20, "▌");
        sample(23, "│", muted);
        if (y === 7 || y === 12) for (let x = 21; x <= 25; x++) sample(x, "─");
      } else {
        const edge = 28 - Math.floor((y - 4) * 1.44);
        sample(edge - 1, "╱");
        sample(edge, "█");
        sample(edge + 1, "╱");
        sample(edge + 5, "╱", muted);
      }
    }
    for (let y = 5; y <= 9; y++) {
      if (shift) subjectRow(y, 0, true);
      subjectRow(y, shift, false);
    }
    for (let y = 10; y <= 14; y++) subjectRow(y, 0, false);

    // Index the actual cell offset below the finder.
    for (let x = 13; x <= 25; x++) put(x, 17, x === 19 ? "┼" : "─", muted);
    put(19 + shift, 17, "╋", fg);
    put(19, 18, "0", fg);
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 18, paused: props.paused, time: props.time, still: FINDER_STILL, frame: draw });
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
