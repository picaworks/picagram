import { braille, brailleDot } from "../../../lib/blocks";
import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiPlotterQueueProps extends MotionProps {
  /** Drawing sent to the plotter. */
  drawing: "contours" | "plan" | "lettering";
  /** Drawing and paper feed speed, from 0.5 to 2. */
  speed: number;
  /** Drawing completion from 0 to 100, or -1 to run the plotter continuously. */
  progress: number;
}

export const defaults: AsciiPlotterQueueProps = {
  drawing: "contours",
  speed: 1,
  progress: -1,
  paused: false,
  time: null,
  seed: 1,
};

type PlotterPoint = readonly [number, number];
type PlotterStroke = readonly PlotterPoint[];
interface PlotterStep { x: number; y: number; down: boolean }

const PLOTTER_COLS = 44;
const PLOTTER_ROWS = 23;
const PLOTTER_PAPER_X = 5;
const PLOTTER_PAPER_Y = 4;
const PLOTTER_PAPER_COLS = 34;
const PLOTTER_PAPER_ROWS = 16;
const PLOTTER_LINE_HEIGHT = 1.12;

function plotterBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function plotterStrokes(drawing: AsciiPlotterQueueProps["drawing"]): PlotterStroke[] {
  if (drawing === "plan") {
    return [
      [[18, 54], [6, 54], [6, 9], [61, 9], [61, 54], [28, 54]],
      [[25, 9], [25, 28], [15, 28]],
      [[6, 28], [11, 28]],
      [[43, 9], [43, 28], [47, 28]],
      [[54, 28], [61, 28]],
      [[33, 54], [33, 38], [43, 38]],
      [[51, 38], [61, 38]],
      [[37, 49], [45, 49], [45, 44], [37, 44], [37, 49]],
    ];
  }
  if (drawing === "lettering") {
    return [
      [[7, 51], [7, 12], [13, 12], [17, 16], [17, 27], [13, 31], [7, 31]],
      [[22, 12], [31, 12]],
      [[26, 12], [26, 51]],
      [[22, 51], [31, 51]],
      [[46, 15], [43, 12], [38, 12], [35, 19], [35, 43], [38, 51], [43, 51], [46, 47]],
      [[49, 51], [56, 12], [63, 51]],
      [[52, 34], [60, 34]],
    ];
  }
  return [1, 0.71, 0.43].map((scale) => Array.from({ length: 65 }, (_, i): PlotterPoint => {
    const a = Math.PI * 2 * i / 64 + 0.74;
    const hollow = Math.pow(Math.max(0, Math.cos(a - 5.1)), 8);
    const radius = 1 + 0.10 * Math.sin(3 * a - 0.8) + 0.06 * Math.cos(2 * a) - 0.26 * hollow;
    return [33 + scale * (26 * radius * Math.cos(a) - 2), 32 + scale * (24 * radius * Math.sin(a) + 2)];
  }));
}

function plotterSteps(strokes: PlotterStroke[]): PlotterStep[] {
  const steps: PlotterStep[] = [];
  let current: PlotterPoint = [2, 4];
  function trace(next: PlotterPoint, down: boolean): void {
    const start = current;
    const dx = next[0] - start[0];
    const dy = next[1] - start[1];
    const length = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (down ? 0.85 : 2.4)));
    if (down) steps.push({ x: start[0], y: start[1], down });
    for (let i = 1; i <= length; i++) {
      steps.push({ x: start[0] + dx * i / length, y: start[1] + dy * i / length, down });
    }
    current = next;
  }
  for (const stroke of strokes) {
    const first = stroke[0];
    if (!first) continue;
    trace(first, false);
    for (const point of stroke.slice(1)) trace(point, true);
  }
  return steps;
}

export const mount: Mount<AsciiPlotterQueueProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("role", null);
  attributes.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const drawing = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());

  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, PLOTTER_LINE_HEIGHT);
    return Math.max(1, Math.min(25, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) / (PLOTTER_COLS * cell.w / 100),
      (drawing.el.clientHeight - 12) / (PLOTTER_ROWS * PLOTTER_LINE_HEIGHT),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: PLOTTER_LINE_HEIGHT,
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
  observer?.observe(drawing.el);

  const marks = new Uint8Array(PLOTTER_PAPER_COLS * PLOTTER_PAPER_ROWS);
  let steps = plotterSteps(plotterStrokes(props.drawing));
  let inkSteps = steps.filter((step) => step.down);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - PLOTTER_COLS) / 2);
    const oy = Math.floor((grid.rows - PLOTTER_ROWS) / 2);
    const put = (x: number, y: number, glyph: string, color?: string): void => grid.set(x + ox, y + oy, glyph, color);
    const write = (x: number, y: number, text: string): void => grid.write(x + ox, y + oy, text);
    const outline = (left: number, top: number, right: number, bottom: number): void => {
      write(left, top, "┌" + "─".repeat(right - left - 1) + "┐");
      for (let y = top + 1; y < bottom; y++) {
        put(left, y, "│");
        put(right, y, "│");
      }
      write(left, bottom, "└" + "─".repeat(right - left - 1) + "┘");
    };
    grid.clear();
    outline(0, 0, PLOTTER_COLS - 1, PLOTTER_ROWS - 1);
    write(0, 2, "╞" + "═".repeat(PLOTTER_COLS - 2) + "╡");
    write(0, 20, "╞" + "═".repeat(PLOTTER_COLS - 2) + "╡");
    for (let y = 3; y < 20; y++) {
      put(2, y, "│");
      put(PLOTTER_COLS - 3, y, "│");
    }
    for (const x of [5, 11, 17, 23, 29, 35]) {
      write(x, 1, "┄┄");
      write(x, 21, "▪▪");
    }

    const speed = plotterBound(props.speed, 1, 0.5, 2);
    const manual = Number.isFinite(props.progress) && props.progress >= 0;
    const percent = plotterBound(props.progress, 0, 0, 100);
    const seed = plotterBound(props.seed, 1, 1, 99);
    const t = Number.isFinite(milliseconds) ? milliseconds : 0;
    const raw = 0.32 + (seed - 1) * 0.001 + t * speed / 14400;
    const phase = raw - Math.floor(raw);
    const feeding = !manual && phase > 0.86;
    const feed = feeding ? Math.floor((phase - 0.86) / 0.14 * (PLOTTER_PAPER_ROWS + 1)) : 0;
    const source = manual ? inkSteps : steps;
    const length = Math.ceil(source.length * (manual ? percent / 100 : Math.min(1, phase / 0.83)));
    const point = source[length - 1] ?? { x: 2, y: 4, down: false };

    // Move the finished sheet out through the feed rollers while a new one enters above it.
    const sheet = (shift: number): void => {
      const left = PLOTTER_PAPER_X - 1;
      const right = PLOTTER_PAPER_X + PLOTTER_PAPER_COLS;
      const top = PLOTTER_PAPER_Y - 1 + shift;
      const bottom = PLOTTER_PAPER_Y + PLOTTER_PAPER_ROWS + shift;
      for (let y = Math.max(3, top); y < Math.min(20, bottom); y++) {
        put(left, y, "│");
        put(right, y, "│");
      }
      if (top >= 3 && top < 20) write(left, top, "┌" + "─".repeat(PLOTTER_PAPER_COLS) + "┐");
    };
    sheet(feed);
    if (feed > 0) sheet(feed - PLOTTER_PAPER_ROWS - 1);

    marks.fill(0);
    for (let i = 0; i < length; i++) {
      const step = source[i];
      if (!step?.down) continue;
      const x = Math.round(step.x);
      const y = Math.round(step.y);
      const index = (y >> 2) * PLOTTER_PAPER_COLS + (x >> 1);
      marks[index] = (marks[index] ?? 0) | brailleDot(y & 3, x & 1);
    }
    const tipX = Math.round(point.x);
    const tipY = Math.round(point.y);
    const penX = feeding ? PLOTTER_PAPER_X : PLOTTER_PAPER_X + (tipX >> 1);
    const penY = feeding ? 4 : PLOTTER_PAPER_Y + (tipY >> 2);
    const gantryY = Math.max(3, penY - 1);
    put(2, gantryY, "╟");
    put(PLOTTER_COLS - 3, gantryY, "╢");
    for (let x = 3; x < PLOTTER_COLS - 3; x++) put(x, gantryY, "┄", palette.colors.muted);

    for (let i = 0; i < marks.length; i++) {
      const mask = marks[i];
      const y = PLOTTER_PAPER_Y + Math.floor(i / PLOTTER_PAPER_COLS) + feed;
      if (mask && y < 20) put(PLOTTER_PAPER_X + i % PLOTTER_PAPER_COLS, y, braille(mask));
    }
    put(penX - 1, gantryY, "╸");
    put(penX, gantryY, "█", palette.colors.accent);
    put(penX + 1, gantryY, "╺");
    if (!feeding && point.down) {
      const tipMark = marks[(tipY >> 2) * PLOTTER_PAPER_COLS + (tipX >> 1)] ?? 0;
      put(penX, penY, braille(tipMark), palette.colors.accent);
    }
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 18, paused: props.paused || props.progress >= 0, time: props.time, still: 2550, frame });
  return {
    update(next) {
      if (!alive) return;
      const before = props;
      props = { ...props, ...next };
      if (before.drawing !== props.drawing) {
        steps = plotterSteps(plotterStrokes(props.drawing));
        inkSteps = steps.filter((step) => step.down);
      }
      palette.refresh();
      loop?.update({ paused: props.paused || props.progress >= 0, time: props.time });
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
      attributes.restore();
    },
  };
};
