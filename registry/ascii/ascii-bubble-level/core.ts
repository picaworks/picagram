import { quadrant } from "../../../lib/blocks";
import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiBubbleLevelProps extends MotionProps {
  /** The instrument body and arrangement of its vials. */
  layout: "bench" | "twin" | "incline";
  /** Tilt amplitude of the demonstration from 0.2 to 0.9 of the safe travel. */
  tilt: number;
  /** Rate of the settling sequence, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiBubbleLevelProps = {
  layout: "bench", tilt: 0.65, speed: 1, paused: false, time: null, seed: 1,
};

type LevelPoint = readonly [number, number];
const LEVEL_COLS = 45;
const LEVEL_ROWS = 24;
const LEVEL_LEADING = 1.09;

function levelBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function levelResponse(clock: number): number {
  const step = Math.floor(clock);
  const phase = clock - step;
  const decay = 5.8;
  const frequency = 8.9;
  const t = Math.min(1, phase / 0.82);
  const settling = Math.exp(-decay * t) * (Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t));
  const decayTail = Math.min(1, (1 - t) * 4);
  const direction = step % 2 === 0 ? 1 : -1;
  return direction * (1 - 2 * settling * decayTail);
}

export const mount: Mount<AsciiBubbleLevelProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const instrument = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());

  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, LEVEL_LEADING);
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (instrument.el.clientWidth - 12) / (LEVEL_COLS * cell.w / 100),
      (instrument.el.clientHeight - 12) / (LEVEL_ROWS * LEVEL_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(instrument.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: LEVEL_LEADING,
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
  observer?.observe(instrument.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - LEVEL_COLS) / 2);
    const oy = Math.floor((grid.rows - LEVEL_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => grid.set(x + ox, y + oy, mark, color);
    const write = (x: number, y: number, text: string, color?: string): void => grid.write(x + ox, y + oy, text, color);
    const { accent, muted } = palette.colors;
    const speed = levelBound(props.speed, 1, 0.5, 1.75);
    const tilt = levelBound(props.tilt, 0.65, 0.2, 0.9);
    const seed = levelBound(props.seed, 1, 1, 99);
    const clock = 0.23 + milliseconds * speed / 3400 + (seed - 1) * 0.006;
    const aspect = grid.aspect;
    grid.clear();

    function body(left: number, top: number, right: number, bottom: number): void {
      write(left, top, "┌" + "═".repeat(right - left - 1) + "┐");
      write(left, bottom, "└" + "═".repeat(right - left - 1) + "┘");
      for (let y = top + 1; y < bottom; y++) {
        put(left, y, "│");
        put(right, y, "│");
      }
    }

    function vial(a: LevelPoint, b: LevelPoint, radius: number, motion: number, active: boolean): void {
      const dx = b[0] - a[0];
      const dy = (b[1] - a[1]) / aspect;
      const length = Math.hypot(dx, dy);
      const vx = dx / length;
      const vy = dy / length;
      const bulbLength = Math.min(4.55, length * 0.19);
      const bulbWidth = radius * 0.64;
      const center = length * 0.5;
      const travel = Math.max(0, center - bulbLength - 1.7);
      const bubble = center + travel * Math.max(-1, Math.min(1, motion));
      const left = Math.floor(Math.min(a[0], b[0]) - radius - 1);
      const right = Math.ceil(Math.max(a[0], b[0]) + radius + 1);
      const top = Math.floor(Math.min(a[1], b[1]) - radius * aspect - 1);
      const bottom = Math.ceil(Math.max(a[1], b[1]) + radius * aspect + 1);
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const mask = [0, 0, 0];
          for (let sub = 0; sub < 4; sub++) {
            const px = x - a[0] + (sub & 1 ? 0.25 : -0.25);
            const py = (y - a[1] + (sub & 2 ? 0.25 : -0.25)) / aspect;
            const along = px * vx + py * vy;
            const across = Math.abs(-px * vy + py * vx);
            const end = Math.min(along, length - along);
            const bezelled = radius - Math.max(0, 1.6 - end) * 0.68;
            const shell = end >= 0 && across <= bezelled && (end < 0.68 || across >= bezelled - 0.72);
            const tick = Math.abs(Math.abs(along - center) - bulbLength - 0.7) < 0.46
              && across >= radius - 0.68 && across < radius + 1.18;
            const air = ((along - bubble) / bulbLength) ** 2 + (across / bulbWidth) ** 2;
            if (air <= 1.03 && air > 0.48) mask[2] = (mask[2] ?? 0) | (1 << sub);
            if (shell) mask[0] = (mask[0] ?? 0) | (1 << sub);
            if (tick) mask[1] = (mask[1] ?? 0) | (1 << sub);
          }
          const air = mask[2] ?? 0;
          const tick = mask[1] ?? 0;
          const mark = air || tick || mask[0] || 0;
          if (mark) put(x, y, quadrant(Boolean(mark & 1), Boolean(mark & 2), Boolean(mark & 4), Boolean(mark & 8)),
            air ? active ? accent : undefined : tick ? undefined : muted);
        }
      }
    }

    const motion = levelResponse(clock) * tilt;
    if (props.layout === "twin") {
      body(3, 5, 42, 19);
      for (let y = 6; y < 19; y++) put(30, y, "║");
      vial([7, 12], [27, 12], 3.5, motion, true);
      vial([36, 7], [36, 17], 2.95, -levelResponse(clock - 0.18) * tilt, false);
      write(8, 21, "───", muted);
      write(35, 21, "───", muted);
    } else if (props.layout === "incline") {
      body(3, 4, 41, 20);
      vial([8, 8], [36, 15], 3.5, motion, true);
      write(7, 18, "└──┴──┴──┴──┴──┴──┴──┘", muted);
      write(7, 19, "−       0           +");
    } else {
      body(3, 6, 41, 17);
      vial([8, 12], [36, 12], 3.85, motion, true);
      write(6, 18, "╚══╝");
      write(35, 18, "╚══╝");
      write(4, 20, "─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─", muted);
    }
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 22, paused: props.paused, time: props.time, still: 430, frame });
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
      instrument.remove();
      restore();
      attrs.restore();
    },
  };
};
