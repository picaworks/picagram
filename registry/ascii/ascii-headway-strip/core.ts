import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiHeadwayStripProps extends MotionProps {
  /** Track geometry and station arrangement. */
  track: "straight" | "stops" | "terminal";
  /** Time separation between the vehicles as a fraction of a circuit. */
  spacing: number;
  /** Time for a complete circuit in milliseconds. */
  cycle: number;
}

export const defaults: AsciiHeadwayStripProps = {
  track: "straight",
  spacing: 0.2,
  cycle: 8500,
  paused: false,
  time: null,
  seed: 1,
};

type HeadwayPoint = readonly [number, number];

interface HeadwayPath {
  points: readonly HeadwayPoint[];
  cumulative: number[];
  length: number;
  stops: number[];
  mainEnd: number;
}

const HEADWAY_COLS = 46;
const HEADWAY_ROWS = 23;
const HEADWAY_LEADING = 1.12;
const HEADWAY_DWELL = 0.10;

function headwayBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function headwayPath(track: AsciiHeadwayStripProps["track"]): HeadwayPath {
  let points: readonly HeadwayPoint[];
  let stations: number[];
  let mainEnd: number;
  if (track === "stops") {
    points = [[4, 10], [16, 10], [23, 6], [35, 6], [41, 6], [43, 9], [40, 15], [9, 15], [3, 13], [4, 10]];
    stations = [1, 3];
    mainEnd = 4;
  } else if (track === "terminal") {
    points = [[8, 13], [21, 13], [25, 9], [25, 5], [34, 3], [42, 5], [42, 10], [36, 15], [28, 15], [21, 17], [8, 17], [5, 15], [8, 13]];
    stations = [6];
    mainEnd = 7;
  } else {
    points = [[5, 8], [32, 8], [40, 8], [42, 10], [42, 12], [40, 14], [5, 14], [3, 12], [3, 10], [5, 8]];
    stations = [1];
    mainEnd = 2;
  }
  const cumulative = [0];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a && b) length += Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.7);
    cumulative.push(length);
  }
  return { points, cumulative, length, stops: stations, mainEnd };
}

function headwayDistance(time: number, route: HeadwayPath): number {
  const lap = Math.floor(time);
  let phase = time - lap;
  const moving = 1 - route.stops.length * HEADWAY_DWELL;
  for (const station of route.stops) {
    const stop = route.cumulative[station] ?? 0;
    const start = stop * moving / route.length;
    if (phase <= start) break;
    if (phase < start + HEADWAY_DWELL) return lap * route.length + stop;
    phase -= HEADWAY_DWELL;
  }
  return (lap + phase / moving) * route.length;
}

function headwayPoint(distance: number, route: HeadwayPath): HeadwayPoint {
  const along = ((distance % route.length) + route.length) % route.length;
  const end = route.cumulative.findIndex((at) => at > along);
  const a = route.points[end - 1];
  const b = route.points[end];
  if (!a || !b) return route.points[0] ?? [0, 0];
  const start = route.cumulative[end - 1] ?? 0;
  const fraction = (along - start) / ((route.cumulative[end] ?? route.length) - start);
  return [a[0] + fraction * (b[0] - a[0]), a[1] + fraction * (b[1] - a[1])];
}

export const mount: Mount<AsciiHeadwayStripProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  let route = headwayPath(props.track);
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const drawing = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());
  const metric = measureCell(GRID_FONT, 100, HEADWAY_LEADING);

  function fitFont(): number {
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (drawing.el.clientWidth - 12) * 100 / (HEADWAY_COLS * metric.w),
      (drawing.el.clientHeight - 12) / (HEADWAY_ROWS * HEADWAY_LEADING),
    ))));
  }

  let fontSize = fitFont();
  const grid = createGrid(drawing.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: HEADWAY_LEADING,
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
    const ox = Math.floor((grid.cols - HEADWAY_COLS) / 2);
    const oy = Math.floor((grid.rows - HEADWAY_ROWS) / 2);
    const { fg, muted, accent } = palette.colors;
    const put = (x: number, y: number, glyph: string, color: string): void => {
      grid.set(ox + Math.round(x), oy + Math.round(y), glyph, color);
    };
    const line = (a: HeadwayPoint, b: HeadwayPoint, color: string): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= steps; i++) {
        const glyph = dy === 0 ? "─" : dx === 0 ? "│" : dx * dy < 0 ? "╱" : "╲";
        put(a[0] + dx * i / steps, a[1] + dy * i / steps, glyph, color);
      }
    };

    const cycle = headwayBound(props.cycle, 8500, 4500, 12000);
    const spacing = headwayBound(props.spacing, 0.2, 0.16, 0.3);
    const seed = Math.round(headwayBound(props.seed, 1, 1, 99));
    const phase = Math.max(0, Number.isFinite(milliseconds) ? milliseconds : 0) / cycle + 0.12 + (seed - 1) * 0.002;
    const lead = headwayDistance(phase, route);
    const following = headwayDistance(phase - spacing, route);
    grid.clear();

    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1];
      const b = route.points[i];
      if (a && b) line(a, b, i <= route.mainEnd ? fg : muted);
    }
    route.stops.forEach((index, number) => {
      const point = route.points[index];
      if (!point) return;
      const [x, y] = point;
      const upright = x > 39;
      if (upright) put(x + 1, y, "╶", muted);
      else put(x, y - 1, "╷", muted);
      put(x, y, "╋", fg);
      const label = String(number + 1).padStart(2, "0");
      grid.write(ox + x + (upright ? 2 : -1), oy + y - (upright ? 1 : 3), label);
    });

    function car(distance: number, color: string): void {
      for (const behind of [2.3, 1.15, 0]) {
        const [x, y] = headwayPoint(distance - behind, route);
        put(x, y, behind ? "▰" : "█", color);
      }
    }
    car(following, fg);
    car(lead, accent);

    const text = `GAP ${String(Math.round(lead - following)).padStart(2, "0")} u`;
    line([15, 19], [30, 19], muted);
    grid.write(ox + Math.floor((HEADWAY_COLS - text.length) / 2), oy + 20, text);
    grid.flush();
    attrs.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 20, paused: props.paused, time: props.time, still: 2050, frame });
  return {
    update(next) {
      if (!alive) return;
      const previousTrack = props.track;
      props = { ...props, ...next };
      if (props.track !== previousTrack) route = headwayPath(props.track);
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
