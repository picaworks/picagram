import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiProofreadersMarginProps extends MotionProps {
  /** Placement of the specimen and its corrections. */
  layout: "outer" | "facing" | "footnote";
  /** Number of corrections the cycle reveals, from 2 to 4. */
  marks: number;
  /** Correction sequence speed, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiProofreadersMarginProps = {
  layout: "outer", marks: 4, speed: 1, paused: false, time: null, seed: 1,
};

type MarginLine = readonly [number, number, string];
type MarginCorrection = readonly [number, number, number, number, string];
const MARGIN_COLS = 46;
const MARGIN_ROWS = 24;
const MARGIN_LEADING = 1.16;

const marginOuter: readonly MarginLine[] = [
  [9, 4, "The tide left a silver"],
  [9, 6, "line along the quay."],
  [9, 8, "A small boat turned in"],
  [9, 11, "the reach. A bell rang"],
  [9, 13, "over the water, then"],
  [9, 15, "fell quiet again."],
  [9, 18, "By dusk the light had"],
  [9, 20, "moved to the far shore."],
];
const marginFacing: readonly MarginLine[] = [
  [7, 5, "At first light"], [25, 5, "The wind rose"],
  [7, 7, "we took the"],    [25, 7, "from the west"],
  [7, 9, "ridge path."],   [25, 9, "and we waited."],
  [7, 13, "Rain swept"],   [25, 13, "Back on the"],
  [7, 15, "the low land"], [25, 15, "ridge we found"],
  [7, 17, "below us."],    [25, 17, "the old gate."],
];
const marginFoot: readonly MarginLine[] = [
  [9, 4, "The lane was washed"],
  [9, 6, "clean that morning."],
  [9, 8, "A band of light lay"],
  [9, 11, "beneath the shutters"],
  [9, 13, "and held along the sill"],
  [9, 15, "until the shop opened."],
];
const marginOuterMarks: readonly MarginCorrection[] = [
  [29, 5, 38, 5, "sp."], [31, 12, 38, 12, "stet"], [26, 16, 38, 16, "¶"], [33, 21, 38, 21, "!"],
];
const marginFacingMarks: readonly MarginCorrection[] = [
  [10, 8, 5, 8, "sp."], [35, 6, 41, 6, "¶"], [10, 16, 5, 16, "tr."], [36, 16, 42, 16, "!"],
];
const marginFootMarks: readonly MarginCorrection[] = [
  [29, 5, 42, 22, "1 sp."], [31, 9, 40, 21, "2 ¶"],
  [32, 12, 38, 20, "3 tr."], [32, 16, 36, 19, "4 stet"],
];

function marginBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export const mount: Mount<AsciiProofreadersMarginProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const paper = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());

  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, MARGIN_LEADING);
    return Math.max(1, Math.min(25, Math.floor(Math.min(
      (paper.el.clientWidth - 12) / (MARGIN_COLS * cell.w / 100),
      (paper.el.clientHeight - 12) / (MARGIN_ROWS * MARGIN_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(paper.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: MARGIN_LEADING,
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
  observer?.observe(paper.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - MARGIN_COLS) / 2);
    const oy = Math.floor((grid.rows - MARGIN_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => grid.set(x + ox, y + oy, mark, color);
    const write = (x: number, y: number, text: string, color?: string): void => grid.write(x + ox, y + oy, text, color);
    const { accent, muted } = palette.colors;
    const foot = props.layout === "footnote";
    const facing = props.layout === "facing";
    const lines = foot ? marginFoot : facing ? marginFacing : marginOuter;
    const notes = foot ? marginFootMarks : facing ? marginFacingMarks : marginOuterMarks;
    grid.clear();
    for (const [x, y, line] of lines) write(x, y, line);
    if (foot) write(9, 18, "──────────", muted);
    if (facing) for (let y = 4; y <= 19; y++) put(22, y, "┆", muted);

    const count = Math.round(marginBound(props.marks, 4, 2, 4));
    const speed = marginBound(props.speed, 1, 0.5, 1.75);
    const seed = marginBound(props.seed, 1, 1, 99);
    const cycle = count * 2 + 0.48;
    const time = 0.82 + milliseconds * speed / 1660 + (seed - 1) * 0.008;
    const phase = ((time % cycle) + cycle) % cycle;
    const progress = Math.min(phase, count, cycle - phase);
    const active = Math.min(count - 1, Math.floor(progress));

    for (const [i, [x, y, toX, toY, text]] of notes.slice(0, count).entries()) {
      const reveal = Math.min(1, Math.max(0, progress - i));
      if (reveal <= 0) continue;
      const color = i === active ? accent : muted;
      const across = Math.abs(toX - x);
      const down = toY - y;
      const steps = Math.floor((across + down + 1) * Math.min(1, reveal / 0.7));
      const dir = Math.sign(toX - x);
      put(x, y, "⌃", color);
      for (let n = 1; n <= Math.min(steps, across); n++) {
        put(x + n * dir, y, n === across ? foot ? "┐" : "·" : "─", color);
      }
      for (let n = 1; n <= down && across + n <= steps; n++) put(toX, y + n, n < down ? "│" : "┘", color);
      if (reveal >= 0.7) {
        const markX = foot || dir < 0 ? toX - text.length - 1 : toX + 1;
        write(markX, toY, text);
      }
    }
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 18, paused: props.paused, time: props.time, still: 1350, frame });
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
      paper.remove();
      restore();
      attrs.restore();
    },
  };
};
