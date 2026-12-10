import { GRID_FONT } from "../../../lib/font";
import { createBraillePlot } from "../../../lib/braille-plot";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiSeamAllowanceProps extends MotionProps {
  /** Cut shape of the paper pattern. */
  pattern: "pocket" | "collar" | "sleeve";
  /** Distance between the cut edge and stitch line, from 1 to 3. */
  allowance: number;
  /** Stitch travel speed, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiSeamAllowanceProps = {
  pattern: "pocket", allowance: 2, speed: 1, paused: false, time: null, seed: 1,
};

type SeamPoint = readonly [number, number];
interface SeamPattern {
  cut: readonly SeamPoint[];
  deep: readonly SeamPoint[];
  notches: readonly (readonly [number, number])[];
  grain: SeamPoint;
  grainLength: number;
  crosswise?: boolean;
}
const SEAM_COLS = 48;
const SEAM_ROWS = 24;
const SEAM_LEADING = 1.10;
const seamPatterns: Readonly<Record<AsciiSeamAllowanceProps["pattern"], SeamPattern>> = {
  pocket: {
    cut: [[8, 4], [39, 4], [39, 14], [25, 21], [22, 21], [8, 14]],
    deep: [[12, 6.7], [35, 6.7], [35, 13], [24.5, 18.5], [22.5, 18.5], [12, 13]],
    notches: [[0, 0.5], [1, 0.52], [5, 0.48]],
    grain: [23, 9], grainLength: 6,
  },
  collar: {
    cut: [[4, 11], [10, 5], [20, 7], [28, 7], [38, 5], [43, 11], [39, 17], [30, 15], [22, 14], [13, 15], [8, 18]],
    deep: [[8.4, 10.9], [12, 7.4], [20, 9.05], [28, 9.05], [36, 7.4], [39.7, 11], [37, 14.6], [30, 12.95], [22, 11.9], [13.7, 13], [9.7, 15.25]],
    notches: [[2, 0.5], [0, 0.42], [4, 0.58]],
    grain: [16, 11], grainLength: 15, crosswise: true,
  },
  sleeve: {
    cut: [[6, 20], [7, 13], [11, 10], [14, 5], [19, 2], [28, 2], [33, 5], [36, 10], [41, 13], [42, 20]],
    deep: [[10, 17.2], [10.8, 13.85], [14, 11.45], [17, 6.95], [20.6, 4.45], [26.4, 4.45], [30, 6.95], [33, 11.45], [37.2, 13.85], [38, 17.2]],
    notches: [[2, 0.62], [6, 0.60], [6, 0.28]],
    grain: [23, 7], grainLength: 8,
  },
};

function seamPoint(a: SeamPoint, b: SeamPoint, t: number): SeamPoint {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function seamBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export const mount: Mount<AsciiSeamAllowanceProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("role", null);
  attributes.set("aria-label", null);
  attributes.set("aria-hidden", "true");
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const paper = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());
  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, SEAM_LEADING);
    return Math.max(1, Math.min(25, Math.floor(Math.min(
      (paper.el.clientWidth - 12) / (SEAM_COLS * cell.w / 100),
      (paper.el.clientHeight - 12) / (SEAM_ROWS * SEAM_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(paper.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: SEAM_LEADING,
    renderer: "canvas", fixedCells: true, color: "",
  }, () => { prepare(); loop?.redraw(); });
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!alive) return;
    const size = fitFont();
    if (size !== fontSize) {
      fontSize = size;
      grid.update({ fontSize });
    }
  }) : null;
  observer?.observe(paper.el);

  const plot = createBraillePlot(SEAM_COLS, SEAM_ROWS);
  let shape = seamPatterns[props.pattern] ?? seamPatterns.pocket;
  let stitches: { a: SeamPoint; b: SeamPoint; length: number }[] = [];
  let seamLength = 0;

  function prepare(): void {
    shape = seamPatterns[props.pattern] ?? seamPatterns.pocket;
    const inset = 0.25 + seamBound(props.allowance, 2, 1, 3) * 0.25;
    const inner = shape.cut.map((point, i) => seamPoint(point, shape.deep[i]!, inset));
    stitches = [];
    seamLength = 0;
    plot.clear();
    const draw = (a: SeamPoint, b: SeamPoint): void => plot.line(a[0] * 2, a[1] * 4, b[0] * 2, b[1] * 4);
    for (let i = 0; i < shape.cut.length; i++) {
      const a = shape.cut[i]!;
      const j = (i + 1) % shape.cut.length;
      const b = shape.cut[j]!;
      const dx = b[0] - a[0];
      const dy = (b[1] - a[1]) / grid.aspect;
      const length = Math.hypot(dx, dy);
      let start = a;
      const notches = shape.notches.filter(([edge]) => edge === i).sort((a, b) => a[1] - b[1]);
      for (const [, t] of notches) {
        const w = 0.84 / length;
        const enter = seamPoint(a, b, t - w);
        const exit = seamPoint(a, b, t + w);
        const center = seamPoint(a, b, t);
        const tip: SeamPoint = [center[0] + dy / length * 1.75, center[1] - dx / length * grid.aspect * 1.75];
        draw(start, enter);
        draw(enter, tip);
        draw(tip, exit);
        start = exit;
      }
      draw(start, b);
      const p = inner[i]!;
      const q = inner[j]!;
      const run = Math.hypot(q[0] - p[0], (q[1] - p[1]) / grid.aspect);
      stitches.push({ a: p, b: q, length: run });
      for (let d = 0; d < run; d += 0.27) {
        if ((seamLength + d) % 2.6 >= 1.70) continue;
        const [x, y] = seamPoint(p, q, d / run);
        plot.dot(x * 2, y * 4);
      }
      seamLength += run;
    }
  }

  function frame(milliseconds: number): void {
    if (!alive) return;
    grid.clear();
    const ox = Math.floor((grid.cols - SEAM_COLS) / 2);
    const oy = Math.floor((grid.rows - SEAM_ROWS) / 2);
    plot.paint(grid, ox, oy);
    const [gx, gy] = shape.grain;
    if (shape.crosswise) {
      grid.write(gx + ox, gy + oy, "‹" + "─".repeat(shape.grainLength - 2) + "›", palette.colors.muted);
    } else {
      for (let i = 0; i < shape.grainLength; i++) {
        grid.set(gx + ox, gy + oy + i, i === 0 ? "⌃" : i === shape.grainLength - 1 ? "⌄" : "│", palette.colors.muted);
      }
    }
    const seed = seamBound(props.seed, 1, 1, 99);
    const speed = seamBound(props.speed, 1, 0.5, 1.75);
    const cycle = 0.07 + (seed - 1) * 0.007 + milliseconds * speed / 12800;
    let distance = (cycle - Math.floor(cycle)) * seamLength;
    for (const segment of stitches) {
      if (distance < segment.length) {
        const [x, y] = seamPoint(segment.a, segment.b, distance / segment.length);
        grid.set(Math.round(x) + ox, Math.round(y) + oy, "●", palette.colors.accent);
        break;
      }
      distance -= segment.length;
    }
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  prepare();
  loop = createLoop({ el: host, fps: 19, paused: props.paused, time: props.time, still: 1700, frame });
  return {
    update(next) {
      if (!alive) return;
      const prior = props;
      props = { ...props, ...next };
      if (prior.pattern !== props.pattern || prior.allowance !== props.allowance) prepare();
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
      attributes.restore();
    },
  };
};
