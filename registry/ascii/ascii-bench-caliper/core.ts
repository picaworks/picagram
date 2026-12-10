import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiBenchCaliperProps extends MotionProps {
  /** The jaw shape and the corresponding test specimen. */
  instrument: "outside" | "step" | "plate";
  /** Illustrative width of the specimen in whole scale divisions. */
  size: number;
  /** Rate of the measuring stroke. */
  speed: number;
}

export const defaults: AsciiBenchCaliperProps = {
  instrument: "outside",
  size: 10,
  speed: 1,
  paused: false,
  time: null,
  seed: 1,
};

const CALIPER_COLS = 45;
const CALIPER_ROWS = 21;
const CALIPER_LEADING = 1.12;
const CALIPER_ORIGIN = 10;

function caliperBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function caliperEase(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export const mount: Mount<AsciiBenchCaliperProps> = (host, initial = {}) => {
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
  const metric = measureCell(GRID_FONT, 100, CALIPER_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (CALIPER_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (CALIPER_ROWS * CALIPER_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: CALIPER_LEADING,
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
    const ox = Math.floor((grid.cols - CALIPER_COLS) / 2);
    const oy = Math.floor((grid.rows - CALIPER_ROWS) / 2);
    const { fg, muted, accent } = palette.colors;
    const put = (x: number, y: number, char: string, color: string = fg): void => {
      grid.set(ox + x, oy + y, char, color);
    };
    const across = (left: number, right: number, y: number, char: string, color: string = fg): void => {
      for (let x = left; x <= right; x++) put(x, y, char, color);
    };
    const post = (x: number, top: number, bottom: number, char: string): void => {
      for (let y = top; y <= bottom; y++) put(x, y, char);
    };

    const instrument = props.instrument;
    const size = Math.round(caliperBound(props.size, 10, 6, 16));
    const speed = caliperBound(props.speed, 1, 0.5, 2);
    const seed = Math.round(caliperBound(props.seed, 1, 1, 99));
    const clock = Math.max(0, Number.isFinite(milliseconds) ? milliseconds : 0) * speed / 6250
      + 0.14 + (seed - 1) * 0.002;
    const phase = clock - Math.floor(clock);
    const opening = Math.max(1 - caliperEase((phase - 0.06) / 0.40), caliperEase((phase - 0.71) / 0.26));
    const gap = size + Math.round(12 * opening);
    const moving = CALIPER_ORIGIN + gap;
    const end = CALIPER_ORIGIN + size - 1;
    grid.clear();

    // Fixed beam and reference scale. Heavy marks are full and half blocks.
    across(7, 40, 6, "▀");
    across(7, 40, 8, "▄");
    put(7, 7, "▌");
    put(40, 7, "▐");
    for (let x = CALIPER_ORIGIN; x < 40; x++) {
      put(x, 7, (x - CALIPER_ORIGIN) % 5 === 0 ? "┬" : "╷", muted);
    }
    for (let x = CALIPER_ORIGIN; x <= 35; x += 5) {
      grid.write(ox + x, oy + 4, String(x - CALIPER_ORIGIN));
    }
    put(moving, 5, "▼", accent);
    across(moving + 1, moving + 3, 7, "─", muted);
    put(moving + 4, 7, "▐");

    if (instrument === "step") {
      for (let y = 10; y <= 16; y++) {
        const shoulder = y < 13 ? end - 3 : end;
        across(CALIPER_ORIGIN, shoulder, y, y === 10 || y === 16 ? "─" : "╱", muted);
        put(CALIPER_ORIGIN, y, y === 10 ? "┌" : y === 16 ? "└" : "│", muted);
        put(shoulder, y, y === 10 || y === 13 ? "┐" : y === 16 ? "┘" : "│", muted);
      }
      post(8, 8, 15, "█");
      post(9, 9, 12, "█");
      post(moving + 2, 8, 16, "█");
      post(moving + 1, 12, 16, "█");
      across(moving, moving + 2, 16, "▀");
    } else if (instrument === "plate") {
      for (let y = 10; y <= 16; y++) {
        across(CALIPER_ORIGIN, end, y, y === 10 || y === 16 ? "─" : y % 2 ? "╴" : "·", muted);
        put(CALIPER_ORIGIN, y, y === 10 ? "┌" : y === 16 ? "└" : "│", muted);
        put(end, y, y === 10 ? "┐" : y === 16 ? "┘" : "│", muted);
      }
      post(7, 8, 14, "█");
      across(7, 9, 14, "█");
      post(moving + 2, 8, 14, "█");
      across(moving, moving + 2, 14, "█");
    } else {
      for (let y = 11; y <= 16; y++) {
        across(CALIPER_ORIGIN + 1, end - 1, y, y === 11 || y === 16 ? "─" : (y % 2 ? "·" : "░"), muted);
        put(CALIPER_ORIGIN, y, y === 11 ? "┌" : y === 16 ? "└" : "│", muted);
        put(end, y, y === 11 ? "┐" : y === 16 ? "┘" : "│", muted);
      }
      post(8, 8, 16, "█");
      post(9, 8, 15, "█");
      put(9, 16, "▀");
      post(moving, 8, 15, "█");
      post(moving + 1, 8, 16, "█");
      put(moving, 16, "▀");
    }

    across(CALIPER_ORIGIN, moving, 18, "─", muted);
    put(CALIPER_ORIGIN - 1, 18, "├", muted);
    put(moving, 18, "┤", muted);
    const label = `${gap} mm`;
    grid.write(ox + Math.floor((CALIPER_ORIGIN + moving - label.length) / 2), oy + 19, label);
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 20, paused: props.paused, time: props.time, still: 2520, frame });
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
