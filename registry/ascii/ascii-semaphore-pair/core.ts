import { quadrant } from "../../../lib/blocks";
import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiSemaphorePairProps extends MotionProps {
  /** Structure supporting the two signal pivots. */
  layout: "gantry" | "mast" | "posts";
  /** Length of each blade in glyph columns, from 8 to 12. */
  reach: number;
  /** Speed of the signaling sequence, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiSemaphorePairProps = {
  layout: "gantry", reach: 11, speed: 1, paused: false, time: null, seed: 1,
};

const SEMAPHORE_COLS = 45;
const SEMAPHORE_ROWS = 22;
const SEMAPHORE_LEADING = 1.1;
const semaphoreSignal = [[0, -52], [-58, -52], [-58, 19], [18, 19], [18, -52], [0, -52]] as const;

function semaphoreRange(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export const mount: Mount<AsciiSemaphorePairProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("role", null);
  attributes.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const track = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());
  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, SEMAPHORE_LEADING);
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (track.el.clientWidth - 12) / (SEMAPHORE_COLS * cell.w / 100),
      (track.el.clientHeight - 12) / (SEMAPHORE_ROWS * SEMAPHORE_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(track.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: SEMAPHORE_LEADING,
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
  observer?.observe(track.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    grid.clear();
    const ox = Math.floor((grid.cols - SEMAPHORE_COLS) / 2);
    const oy = Math.floor((grid.rows - SEMAPHORE_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => grid.set(x + ox, y + oy, mark, color);
    const write = (x: number, y: number, text: string, color?: string): void => grid.write(x + ox, y + oy, text, color);
    const { accent, muted } = palette.colors;
    function mast(x: number, top: number, base: number): void {
      for (let y = top; y < base; y++) write(x - 1, y, y % 3 === 0 ? "├┤" : "││");
      write(x - 2, base, "╞══╡");
    }

    let left: readonly [number, number] = [14, 8];
    let right: readonly [number, number] = [30, 8];
    if (props.layout === "mast") {
      left = [17, 7]; right = [28, 11];
      mast(22, 5, 19);
      write(17, 7, "┌───┤");
      write(22, 11, "├─────┐");
      write(17, 20, "└─────────┘");
      write(14, 21, "─ ─ ─ ─ ─ ─ ─ ─ ─", muted);
    } else if (props.layout === "posts") {
      left = [15, 9]; right = [29, 9];
      mast(left[0], left[1], 18);
      mast(right[0], right[1], 18);
      write(11, 20, "───────", muted);
      write(25, 20, "───────", muted);
    } else {
      mast(8, 14, 19);
      mast(37, 14, 19);
      mast(left[0], left[1], 13);
      mast(right[0], right[1], 13);
      write(6, 14, "┌" + "─".repeat(32) + "┐");
      write(6, 15, "│" + "╲╱".repeat(16) + "│", muted);
      write(6, 16, "└" + "─".repeat(32) + "┘");
    }

    const speed = semaphoreRange(props.speed, 1, 0.5, 1.75);
    const seed = semaphoreRange(props.seed, 1, 1, 99);
    const t = 0.10 + milliseconds * speed / 1580 + (seed - 1) * 0.011;
    const step = Math.floor(t);
    const from = semaphoreSignal[((step % 5) + 5) % 5]!;
    const to = semaphoreSignal[((step % 5) + 5) % 5 + 1]!;
    const p = Math.max(0, Math.min(1, (t - step - 0.06) / 0.68));
    const advance = p * p * (3 - 2 * p);
    const length = semaphoreRange(props.reach, 11, 8, 12);
    const aspect = grid.aspect;

    function blade(pivot: readonly [number, number], index: 0 | 1): void {
      const [cx, cy] = pivot;
      const angle = (from[index] + (to[index] - from[index]) * advance) * Math.PI / 180;
      const vx = Math.cos(angle) * (index === 0 ? -1 : 1);
      const vy = Math.sin(angle);
      const color = from[index] === to[index] ? undefined : accent;
      const reach = Math.ceil(length + 1);
      const rise = Math.ceil(reach * aspect + 1);
      for (let y = cy - rise; y <= cy + rise; y++) {
        for (let x = cx - reach; x <= cx + reach; x++) {
          const covers = (dx: number, dy: number): boolean => {
            const px = x - cx + dx;
            const py = (y - cy + dy) / aspect;
            const along = px * vx + py * vy;
            const across = Math.abs(px * vy - py * vx);
            const half = along < 2 ? 0.58 : along > length - 1.3 ? 0.86 : 1.22;
            return along >= -0.45 && along <= length && across < half;
          };
          const mark = quadrant(covers(-0.25, -0.25), covers(0.25, -0.25), covers(-0.25, 0.25), covers(0.25, 0.25));
          if (mark !== " ") put(x, y, mark, color);
        }
      }
      put(cx, cy, "⊙");
    }
    blade(left, 0);
    blade(right, 1);
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 22, paused: props.paused, time: props.time, still: 900, frame });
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
      track.remove();
      restore();
      attributes.restore();
    },
  };
};
