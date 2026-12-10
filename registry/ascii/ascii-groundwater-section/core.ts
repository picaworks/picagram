import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiGroundwaterSectionProps extends MotionProps {
  /** The terrain and the structure that makes water elevation visible. */
  geology: "spring" | "well" | "confined";
  /** Maximum vertical excursion of the illustrated water level in cells. */
  travel: number;
  /** Duration of one rise and fall in milliseconds. */
  cycle: number;
}

export const defaults: AsciiGroundwaterSectionProps = {
  geology: "spring",
  travel: 3,
  cycle: 7200,
  paused: false,
  time: null,
  seed: 1,
};

const WATER_SECTION_COLS = 46;
const WATER_SECTION_ROWS = 22;
const WATER_SECTION_LEADING = 1.12;
const WATER_SECTION_L = 3;
const WATER_SECTION_R = 42;
const WATER_SECTION_BASE = 19;

function waterSectionBound(value: number, fallback: number, low: number, high: number): number {
  return Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : fallback;
}

function waterSectionSurface(geology: AsciiGroundwaterSectionProps["geology"], x: number): number {
  if (geology === "spring") {
    if (x <= 19) return 4;
    if (x <= 34) return 4 + Math.floor((x - 19) / 1.5);
    return 14;
  }
  if (geology === "well") return 5 + Math.max(0, 2 - Math.floor(Math.abs(x - 23) / 8));
  return x < 12 ? 4 : x < 32 ? 5 : 6;
}

function waterSectionContact(geology: AsciiGroundwaterSectionProps["geology"], x: number): number {
  return geology === "spring" ? Math.min(13, waterSectionSurface(geology, x) + 2)
    : waterSectionSurface(geology, x) + (geology === "confined" ? 4 : 2);
}

function waterSectionBed(geology: AsciiGroundwaterSectionProps["geology"], x: number): number {
  if (geology === "confined") return x < 17 ? 15 : x < 34 ? 16 : 17;
  if (geology === "well") return x < 26 ? 16 : 17;
  return 17;
}

export const mount: Mount<AsciiGroundwaterSectionProps> = (host, initial = {}) => {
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
  const metric = measureCell(GRID_FONT, 100, WATER_SECTION_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (WATER_SECTION_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (WATER_SECTION_ROWS * WATER_SECTION_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: WATER_SECTION_LEADING,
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

  function draw(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - WATER_SECTION_COLS) / 2);
    const oy = Math.floor((grid.rows - WATER_SECTION_ROWS) / 2);
    const { fg, muted, accent } = palette.colors;
    const put = (x: number, y: number, char: string, color: string): void => {
      grid.set(ox + x, oy + y, char, color);
    };
    const geology = props.geology;
    const travel = Math.round(waterSectionBound(props.travel, 3, 1, 3));
    const cycle = waterSectionBound(props.cycle, 7200, 3600, 10000);
    const seed = Math.round(waterSectionBound(props.seed, 1, 1, 99));
    const phase = ((Number.isFinite(milliseconds) ? milliseconds : 0) / cycle + (seed - 1) / 310) * Math.PI * 2;
    const motion = -Math.round(Math.sin(phase) * travel);
    const waterAt = (x: number): number => geology === "spring"
      ? 11 + motion + Math.floor((x - WATER_SECTION_L) / 18)
      : Math.max(waterSectionContact(geology, x) + 1, 12 + motion);
    const line = (x: number, row: number, previous: number, color: string): void => {
      put(x, row, row > previous ? "╲" : row < previous ? "╱" : "─", color);
    };

    grid.clear();
    for (let x = WATER_SECTION_L; x <= WATER_SECTION_R; x++) {
      const top = waterSectionSurface(geology, x);
      const upper = waterSectionContact(geology, x);
      const bottom = waterSectionBed(geology, x);
      const previousX = Math.max(WATER_SECTION_L, x - 1);
      const wet = waterAt(x);
      const saturated = geology === "confined" ? upper + 1 : Math.max(top + 1, upper + 1, wet + 1);
      line(x, top, waterSectionSurface(geology, previousX), fg);
      if (upper > top) line(x, upper, waterSectionContact(geology, previousX), muted);
      line(x, bottom, waterSectionBed(geology, previousX), fg);
      put(x, WATER_SECTION_BASE, "─", muted);
      for (let y = top + 1; y < upper; y++) {
        if ((x + y * 2) % 4 < 2) put(x, y, geology === "confined" ? "╴" : "·", muted);
      }
      for (let y = Math.max(top, upper) + 1; y < bottom; y++) {
        const wetGravel = y >= saturated;
        if (wetGravel && (x + y) % 4 !== 0) put(x, y, y % 2 === 0 ? "≋" : "─", muted);
        else if (!wetGravel && (x + 2 * y) % 5 === 0) put(x, y, "∙", muted);
      }
      for (let y = bottom + 1; y < WATER_SECTION_BASE; y++) {
        if ((x + y) % 4 !== 0) put(x, y, "╱", muted);
      }
      if (geology !== "confined" && wet < bottom) {
        const head = Math.max(top, wet);
        const lastHead = Math.max(waterSectionSurface(geology, previousX), waterAt(previousX));
        line(x, head, lastHead, accent);
      }
    }
    for (const x of [WATER_SECTION_L - 1, WATER_SECTION_R + 1]) {
      const edge = x < WATER_SECTION_L ? WATER_SECTION_L : WATER_SECTION_R;
      for (let y = waterSectionSurface(geology, edge); y < WATER_SECTION_BASE; y++) put(x, y, "│", muted);
      put(x, WATER_SECTION_BASE, x < WATER_SECTION_L ? "└" : "┘", muted);
    }

    if (geology !== "spring") {
      const bore = geology === "well" ? 21 : 29;
      const bottom = waterSectionBed(geology, bore);
      const head = geology === "well" ? waterAt(bore) : 8 + motion;
      const left = bore - 2;
      const right = bore + 2;
      for (let y = 3; y <= bottom; y++) {
        for (let x = left + 1; x < right; x++) put(x, y, y > head ? "≈" : " ", y > head ? muted : fg);
        put(left, y, y < bottom - 1 ? "│" : "┆", fg);
        put(right, y, y < bottom - 1 ? "│" : "┆", fg);
        if (geology === "confined" && y % 2 === 0) put(right + 2, y, "╴", muted);
      }
      for (let x = left + 1; x < right; x++) {
        put(x, 3, "─", fg);
        put(x, head, "━", accent);
      }
      put(left, 3, "┌", fg);
      put(right, 3, "┐", fg);
    } else {
      for (const [x, y] of [[7, 3], [9, 2], [11, 3], [16, 3]] as const) put(x, y, "╵", muted);
    }
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 18, paused: props.paused, time: props.time, still: 850, frame: draw });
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
