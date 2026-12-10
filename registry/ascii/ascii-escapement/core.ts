import { braille, brailleDot } from "../../../lib/blocks";
import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiEscapementProps extends MotionProps {
  /** The mounting frame around the mechanism. */
  support: "bench" | "pendulum" | "cutaway";
  /** Time between successive pallet catches in milliseconds. */
  beat: number;
  /** Number of teeth on the escape wheel. */
  teeth: number;
}

export const defaults: AsciiEscapementProps = {
  support: "bench",
  beat: 960,
  teeth: 14,
  paused: false,
  time: null,
  seed: 1,
};

type EscapePoint = readonly [number, number];

const ESCAPE_COLS = 45;
const ESCAPE_ROWS = 26;
const ESCAPE_LEADING = 1.12;
const ESCAPE_CENTER: EscapePoint = [44, 54];
const ESCAPE_PIVOT: EscapePoint = [44, 15];
const ESCAPE_TIP = 25;
const ESCAPE_THROW = 0.21;

function escapeBound(value: number, fallback: number, low: number, high: number): number {
  return Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : fallback;
}

function escapeEase(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function escapePolar(origin: EscapePoint, radius: number, angle: number): EscapePoint {
  return [origin[0] + radius * Math.cos(angle), origin[1] + radius * Math.sin(angle)];
}

function escapeLocal(point: EscapePoint, angle: number): EscapePoint {
  const x = point[0] - ESCAPE_PIVOT[0];
  const y = point[1] - ESCAPE_PIVOT[1];
  return [ESCAPE_PIVOT[0] + x * Math.cos(angle) - y * Math.sin(angle),
    ESCAPE_PIVOT[1] + x * Math.sin(angle) + y * Math.cos(angle)];
}

export const mount: Mount<AsciiEscapementProps> = (host, initial = {}) => {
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
  const metric = measureCell(GRID_FONT, 100, ESCAPE_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (ESCAPE_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (ESCAPE_ROWS * ESCAPE_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: ESCAPE_LEADING,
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

  const background = new Uint8Array(ESCAPE_COLS * ESCAPE_ROWS);
  const wheel = new Uint8Array(background.length);
  const anchor = new Uint8Array(background.length);

  function dot(masks: Uint8Array, x: number, y: number): void {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= ESCAPE_COLS * 2 || py >= ESCAPE_ROWS * 4) return;
    const i = (py >> 2) * ESCAPE_COLS + (px >> 1);
    masks[i] = (masks[i] ?? 0) | brailleDot(py % 4, px % 2);
  }

  function line(masks: Uint8Array, a: EscapePoint, b: EscapePoint): void {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    for (let i = 0; i <= steps; i++) dot(masks, a[0] + dx * i / steps, a[1] + dy * i / steps);
  }

  function chain(masks: Uint8Array, points: readonly EscapePoint[]): void {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if (a && b) line(masks, a, b);
    }
  }

  function ring(masks: Uint8Array, center: EscapePoint, radius: number): void {
    const steps = Math.max(18, Math.ceil(radius * 5));
    let prior = escapePolar(center, radius, 0);
    for (let i = 1; i <= steps; i++) {
      const current = escapePolar(center, radius, i * Math.PI * 2 / steps);
      line(masks, prior, current);
      prior = current;
    }
  }

  function supports(angle: number): void {
    if (props.support === "pendulum") {
      chain(background, [[9, 94], [12, 7], [76, 7], [79, 94]]);
      line(background, [12, 15], [76, 15]);
      line(background, [12, 54], [76, 54]);
      const bob = escapeLocal([44, 95], angle * 0.45);
      line(background, ESCAPE_PIVOT, bob);
      ring(wheel, bob, 5);
      ring(wheel, bob, 3);
    } else if (props.support === "cutaway") {
      chain(background, [[40, 15], [74, 15], [81, 23], [81, 87], [67, 87]]);
      chain(background, [[44, 54], [73, 54], [81, 42]]);
      chain(background, [[50, 54], [72, 65], [72, 87]]);
      chain(background, [[60, 87], [84, 87], [84, 91], [60, 91], [60, 87]]);
    } else {
      chain(background, [[11, 84], [11, 22], [23, 15], [65, 15], [77, 22], [77, 84]]);
      line(background, [11, 54], [77, 54]);
      chain(background, [[7, 85], [81, 85], [81, 90], [7, 90], [7, 85]]);
    }
    ring(wheel, ESCAPE_PIVOT, 3.7);
    ring(wheel, ESCAPE_CENTER, 4.4);
    line(wheel, [42, 54], [46, 54]);
    line(wheel, [44, 52], [44, 56]);
  }

  function frame(milliseconds: number): void {
    if (!alive) return;
    background.fill(0);
    wheel.fill(0);
    anchor.fill(0);
    const teeth = Math.round(escapeBound(props.teeth, 14, 10, 18));
    const pitch = Math.PI * 2 / teeth;
    const beat = escapeBound(props.beat, 960, 540, 1500);
    const seed = Math.round(escapeBound(props.seed, 1, 1, 99));
    const clock = Math.max(0, Number.isFinite(milliseconds) ? milliseconds : 0) / beat + 0.12 + (seed - 1) * 0.002;
    const index = Math.floor(clock);
    const phase = clock - index;
    const side = index % 2 === 0 ? 1 : -1;
    const transfer = escapeEase((phase - 0.48) / 0.44);
    const advance = escapeEase((phase - 0.61) / 0.31);
    const anchorAngle = side * ESCAPE_THROW * (1 - 2 * transfer);

    // The two contact angles differ by a half tooth pitch modulo a full pitch.
    // Each pallet starts withdrawing before the next tooth is allowed to advance.
    const spread = pitch * (Math.round(1.5 / pitch - 0.5) + 0.5) * 0.5;
    const contact = -Math.PI / 2 + spread;
    const rotation = contact + ((index % (teeth * 2)) + advance) * pitch * 0.5;
    supports(anchorAngle);

    ring(wheel, ESCAPE_CENTER, 15.8);
    ring(wheel, ESCAPE_CENTER, 17.1);
    for (let i = 0; i < 4; i++) {
      const angle = rotation + i * Math.PI / 2;
      line(wheel, escapePolar(ESCAPE_CENTER, 4.4, angle), escapePolar(ESCAPE_CENTER, 15.8, angle));
    }
    for (let i = 0; i < teeth; i++) {
      const angle = rotation + i * pitch;
      chain(wheel, [
        escapePolar(ESCAPE_CENTER, 20, angle - pitch * 0.48),
        escapePolar(ESCAPE_CENTER, 20, angle - pitch * 0.30),
        escapePolar(ESCAPE_CENTER, ESCAPE_TIP, angle - pitch * 0.065),
        escapePolar(ESCAPE_CENTER, ESCAPE_TIP, angle),
        escapePolar(ESCAPE_CENTER, 20, angle + pitch * 0.22),
        escapePolar(ESCAPE_CENTER, 20, angle + pitch * 0.52),
      ]);
    }

    for (const arm of [-1, 1] as const) {
      const tip = escapePolar(ESCAPE_CENTER, ESCAPE_TIP, -Math.PI / 2 + arm * spread);
      const locked = escapeLocal(tip, -arm * ESCAPE_THROW);
      const joint: EscapePoint = [ESCAPE_PIVOT[0] + arm * 16, ESCAPE_PIVOT[1] + 3.5];
      const shoulder: EscapePoint = [ESCAPE_PIVOT[0] + arm * 6, ESCAPE_PIVOT[1] + 0.5];
      const face: EscapePoint = [locked[0] + arm * 3, locked[1] - 2];
      const outline: EscapePoint[] = [shoulder, joint, face, locked,
        [locked[0] - arm * 3, locked[1] - 4], [joint[0] - arm * 1.5, joint[1] + 3],
        [shoulder[0], shoulder[1] + 2], shoulder];
      chain(anchor, outline.map((point) => escapeLocal(point, anchorAngle)));
    }
    line(anchor, escapeLocal([39, 15], anchorAngle), escapeLocal([49, 15], anchorAngle));

    const ox = Math.floor((grid.cols - ESCAPE_COLS) / 2);
    const oy = Math.floor((grid.rows - ESCAPE_ROWS) / 2);
    const { fg, muted, accent } = palette.colors;
    grid.clear();
    for (let i = 0; i < background.length; i++) {
      const gear = wheel[i] ?? 0;
      const locked = anchor[i] ?? 0;
      const support = background[i] ?? 0;
      const mask = gear | locked | support;
      if (mask) grid.set(ox + i % ESCAPE_COLS, oy + Math.floor(i / ESCAPE_COLS), braille(mask), locked ? accent : gear ? fg : muted);
    }
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 24, paused: props.paused, time: props.time, still: 1040, frame });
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
