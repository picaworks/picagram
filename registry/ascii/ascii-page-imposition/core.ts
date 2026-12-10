import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiPageImpositionProps extends MotionProps {
  /** Printed sheet arrangement and fold sequence. */
  layout: "four-page" | "eight-page" | "accordion";
  /** Fold and return speed, from 0.5 to 1.75. */
  speed: number;
}

export const defaults: AsciiPageImpositionProps = {
  layout: "four-page",
  speed: 1,
  paused: false,
  time: null,
  seed: 1,
};

type ImpositionPoint = readonly [number, number];
type ImpositionFold = readonly [number, number];
interface ImpositionPage {
  x: number;
  y: number;
  width: number;
  height: number;
  face: number;
  reverse: number;
  horizontal?: ImpositionFold;
  vertical?: ImpositionFold;
}

const IMPOSITION_COLS = 43;
const IMPOSITION_ROWS = 24;
const IMPOSITION_LINE_HEIGHT = 1.12;

function impositionBound(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function impositionEase(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function impositionProject(page: ImpositionPage, u: number, v: number): ImpositionPoint {
  let x = page.x + u * page.width;
  let y = page.y + v * page.height;
  let z = 0;
  if (page.horizontal) {
    const [axis, angle] = page.horizontal;
    const offset = y - axis;
    y = axis + offset * Math.cos(angle);
    z = -offset * Math.sin(angle);
  }
  if (page.vertical) {
    const [axis, angle] = page.vertical;
    const offset = x - axis;
    x = axis + offset * Math.cos(angle) + z * Math.sin(angle);
    z = -offset * Math.sin(angle) + z * Math.cos(angle);
  }
  return [x + 0.10 * z, y - 0.29 * z];
}

export const mount: Mount<AsciiPageImpositionProps> = (host, initial = {}) => {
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
    const cell = measureCell(GRID_FONT, 100, IMPOSITION_LINE_HEIGHT);
    return Math.max(1, Math.min(27, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) / (IMPOSITION_COLS * cell.w / 100),
      (drawing.el.clientHeight - 12) / (IMPOSITION_ROWS * IMPOSITION_LINE_HEIGHT),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: IMPOSITION_LINE_HEIGHT,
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

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - IMPOSITION_COLS) / 2);
    const oy = Math.floor((grid.rows - IMPOSITION_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => {
      grid.set(Math.round(x) + ox, Math.round(y) + oy, mark, color);
    };
    function line(a: ImpositionPoint, b: ImpositionPoint, color?: string): void {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const length = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
      const glyph = Math.abs(dy) < 0.32 * Math.abs(dx) ? "─" : Math.abs(dx) < 0.65 * Math.abs(dy) ? "│" : dx * dy > 0 ? "╲" : "╱";
      for (let i = 0; i <= length; i++) {
        const t = i / Math.max(1, length);
        put(a[0] + dx * t, a[1] + dy * t, glyph, color);
      }
    }

    function panel(page: ImpositionPage): void {
      const a = impositionProject(page, 0, 0);
      const b = impositionProject(page, 1, 0);
      const c = impositionProject(page, 1, 1);
      const d = impositionProject(page, 0, 1);
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const vx = d[0] - a[0];
      const vy = d[1] - a[1];
      const area = ux * vy - uy * vx;
      const points = [a, b, c, d] as const;

      // The blank material clears glyphs on underlying pages only within its projected polygon.
      if (Math.abs(area) > 0.1) {
        const left = Math.ceil(Math.min(...points.map((point) => point[0])));
        const right = Math.floor(Math.max(...points.map((point) => point[0])));
        const top = Math.ceil(Math.min(...points.map((point) => point[1])));
        const bottom = Math.floor(Math.max(...points.map((point) => point[1])));
        for (let y = top; y <= bottom; y++) {
          for (let x = left; x <= right; x++) {
            const u = ((x - a[0]) * vy - (y - a[1]) * vx) / area;
            const v = (ux * (y - a[1]) - uy * (x - a[0])) / area;
            if (u >= 0 && u <= 1 && v >= 0 && v <= 1) put(x, y, " ");
          }
        }
      }

      line(a, b);
      line(b, c);
      line(c, d);
      line(d, a);
      for (const point of points) put(point[0], point[1], "·");
      if (Math.abs(ux) < 6 || Math.abs(vy) < 4) return;

      // The reverse has its own folio; turning an edge on hides both sides until a face opens.
      const number = area > 0 ? page.face : page.reverse;
      const text = String(number).padStart(2, "0");
      const label = impositionProject(page, ux > 0 ? 0.26 : 0.74, vy > 0 ? 0.32 : 0.68);
      put(label[0], label[1], text[0] ?? "");
      put(label[0] + 1, label[1], text[1] ?? "");
      for (const row of [0.55, 0.73]) {
        const y = vy > 0 ? row : 1 - row;
        const first = ux > 0 ? 0.26 : 0.74;
        const last = ux > 0 ? 0.73 - (row - 0.55) : 0.27 + (row - 0.55);
        line(impositionProject(page, first, y), impositionProject(page, last, y), palette.colors.muted);
      }
    }

    const speed = impositionBound(props.speed, 0.5, 1.75, 1);
    const seed = impositionBound(props.seed, 1, 99, 1);
    const t = Number.isFinite(milliseconds) ? milliseconds : 0;
    const clock = 0.025 + (seed - 1) * 0.001 + t * speed / 13000;
    const phase = clock - Math.floor(clock);
    const progress = impositionEase((Math.min(phase, 1 - phase) - 0.05) / 0.41);
    const accent = palette.colors.accent;
    grid.clear();

    if (props.layout === "eight-page") {
      const topAngle = Math.PI * impositionEase(progress * 2);
      const leftAngle = Math.PI * impositionEase(progress * 2 - 1);
      const horizontal: ImpositionFold = [11, topAngle];
      const vertical: ImpositionFold = [21, leftAngle];
      panel({ x: 21, y: 11, width: 18, height: 10, face: 3, reverse: 6 });
      panel({ x: 21, y: 1, width: 18, height: 10, face: 5, reverse: 4, horizontal });
      panel({ x: 3, y: 11, width: 18, height: 10, face: 2, reverse: 7, vertical });
      panel({ x: 3, y: 1, width: 18, height: 10, face: 1, reverse: 8, horizontal, vertical });
      if (progress < 0.5) line([3, 11], [39, 11], accent);
      else line([21, 11], [21, 21], accent);
    } else if (props.layout === "accordion") {
      const rightAngle = Math.PI * impositionEase(progress * 2);
      const leftAngle = Math.PI * impositionEase(progress * 2 - 1);
      panel({ x: 27, y: 7, width: 12, height: 13, face: 5, reverse: 6, vertical: [27, rightAngle] });
      panel({ x: 15, y: 7, width: 12, height: 13, face: 3, reverse: 4 });
      panel({ x: 3, y: 7, width: 12, height: 13, face: 2, reverse: 1, vertical: [15, leftAngle] });
      const x = progress < 0.5 ? 27 : 15;
      line([x, 7], [x, 20], accent);
    } else {
      const angle = Math.PI * progress;
      panel({ x: 21, y: 7, width: 18, height: 13, face: 3, reverse: 4 });
      panel({ x: 3, y: 7, width: 18, height: 13, face: 2, reverse: 1, vertical: [21, angle] });
      line([21, 7], [21, 20], accent);
    }

    // Short crop marks sit beyond the widest sheet rather than moving with its leaves.
    for (const x of [3, 39]) {
      put(x, 22, "╷", palette.colors.muted);
      put(x === 3 ? 1 : 41, 21, x === 3 ? "╴" : "╶", palette.colors.muted);
    }
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 20, paused: props.paused, time: props.time, still: 1200, frame });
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
      attributes.restore();
    },
  };
};
