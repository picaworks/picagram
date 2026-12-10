import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface SnowplowPassProps extends MotionProps {
  /** Service lane and terrain arrangement. */
  layout: "straight" | "depot" | "ridge";
  /** Width of the snow strip swept by the blade. */
  snowWidth: number;
  /** Seconds for a pass and a covered return. */
  cycle: number;
}

export const defaults: SnowplowPassProps = {
  layout: "straight", snowWidth: 2.8, cycle: 12, paused: false, time: null, seed: 1,
};
const snowplowView: PixelView = { bounds: [[-13.6, -5.85, -0.85], [13.6, 5.90, 4.55]], yaw: 32, elevation: 36 };
const plowStart = -11.30;
const plowEnd = 10.46;
type PlowPath = { y: (x: number) => number; z: (x: number) => number };

function plowSmooth(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function snowplowPath(layout: SnowplowPassProps["layout"]): PlowPath {
  return {
    y: (x) => layout === "depot" ? -1.17 + 2.53 * plowSmooth((x + 4.0) / 9.7)
      : layout === "ridge" ? -0.67 + 0.13 * Math.min(19.0, Math.max(0, x + 9.1)) : -0.42,
    z: (x) => layout === "ridge" ? 0.43 + 0.63 * plowSmooth((x + 8.48) / 17.1) : 0.40,
  };
}

function snowplowPoint(path: PlowPath, x: number, lane: number, height: number): PixelPoint {
  return [x, path.y(x) + lane, path.z(x) + height];
}

function snowplowBuild(layout: SnowplowPassProps["layout"], path: PlowPath): PixelFace[] {
  const faces: PixelFace[] = [];
  const ridge = layout === "ridge";
  const depot = layout === "depot";
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, tone: number) =>
    pixelBox(faces, [x, y, z], [w, d, h], { tone });

  pixelPrism(faces, [[-13.45, -3.56], [-11.8, -5.39], [7.8, -5.51], [11.1, -4.48], [13.41, -2.09],
    [13.38, 4.28], [11.3, 5.58], [-9.62, 5.42], [-13.45, 3.17]], -0.8, 0.8, { tone: 0.40 });
  for (let i = 0; i < 18; i++) {
    const a = -13.47 + i * 1.495;
    const b = a + 1.495;
    const ll = snowplowPoint(path, a, -2.06, 0.0);
    const lr = snowplowPoint(path, a, 2.06, 0.0);
    const rl = snowplowPoint(path, b, -2.06, 0.0);
    const rr = snowplowPoint(path, b, 2.06, 0.0);
    faces.push({ points: [ll, rl, rr, lr], tone: 0.62 });
    for (const side of [[ll, rl], [rr, lr]] as const) {
      const [s, e] = side;
      faces.push({ points: [[s[0], s[1], 0.0], [e[0], e[1], 0.0], e, s], tone: 0.47 });
    }
    if (i > 3 && i < 15) {
      const y = path.y(a + 0.32) + 1.98;
      box(a + 0.32, y, path.z(a + 0.32) - 0.07, 1.06, 0.18, 0.19, 0.58);
    }
  }
  // The two canopies cover the truck at the beginning and end of its pass.
  for (const [west, east, reference] of [[-13.42, -8.14, plowStart], [8.08, 13.39, plowEnd]]) {
    const y = path.y(reference!);
    const z = path.z(reference!);
    const span = east! - west!;
    const slope = depot ? 0.25 : 0.54;
    box(west!, y - 2.15, 0, span, 0.31, z + 2.56, 0.55);
    box(west!, y + 1.89, 0, span, 0.29, z + 2.45, 0.49);
    for (const x of [west! + 0.16, east! - 0.28]) {
      box(x, y - 1.92, z, 0.29, 0.32, 2.53, 0.68);
      box(x, y + 1.60, z, 0.29, 0.34, 2.53, 0.68);
    }
    faces.push({ points: [[west!, y - 2.22, z + 2.69], [east!, y - 2.22, z + 2.69],
      [east!, y + 2.23, z + 2.69 + slope], [west!, y + 2.23, z + 2.69 + slope]], tone: 0.70, edge: true });
    box(west!, y + 1.87, z + 2.35, span, 0.37, 0.34 + slope, 0.57);
    const outer = west! < 0 ? west! + 0.05 : east! - 0.25;
    box(outer, y - 1.88, z, 0.21, 3.78, 2.5, 0.50);
  }
  if (ridge) {
    pixelPrism(faces, [[-7.70, -4.34], [-5.75, -5.13], [4.7, -5.22], [7.10, -4.04],
      [4.97, -2.73], [-1.30, -2.95], [-7.42, -3.55]], 0.0, 0.83, { tone: 0.46 });
    pixelPrism(faces, [[-5.83, -4.26], [-3.82, -4.77], [3.66, -4.80], [5.33, -4.14],
      [3.28, -3.49], [-4.61, -3.63]], 0.82, 0.48, { tone: 0.27 });
  } else if (depot) {
    box(-5.67, -5.00, 0.0, 6.22, 1.53, 0.67, 0.48);
    box(-4.99, -4.96, 0.67, 3.14, 1.43, 0.14, 0.55);
    box(-2.33, -5.09, 0.67, 1.95, 1.52, 1.31, 0.53);
    box(-2.52, -5.20, 1.96, 2.35, 1.73, 0.20, 0.66);
  } else {
    pixelPrism(faces, [[-7.42, -4.72], [4.89, -4.68], [7.13, -3.92], [3.63, -3.14],
      [-5.82, -3.12], [-7.69, -3.87]], 0.0, 0.38, { tone: 0.29 });
    for (const x of [-5.5, -0.55, 4.55]) {
      box(x, -3.61, 0.34, 0.22, 0.21, 0.93, 0.68);
    }
  }

  // A short shoulder and its edge give the cleared band a finite width.
  for (let i = 0; i < 5; i++) {
    const x = -6.8 + i * 3.02;
    const y = path.y(x) + 2.78;
    pixelPrism(faces, [[x - 0.43, y], [x + 0.65, y + 0.055], [x + 0.92, y + 0.60],
      [x + 0.17, y + 0.86], [x - 0.67, y + 0.47]], 0, 0.21 + i % 2 * 0.14, { tone: 0.32 });
  }
  return faces;
}

function snowplowTruck(out: PixelFace[], path: PlowPath, x: number, width: number): void {
  const yaw = Math.atan2(path.y(x + 0.04) - path.y(x - 0.04), 0.08);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const vehicle: PixelFace[] = [];
  const box = (a: number, b: number, z: number, w: number, d: number, h: number, tone: number, cab = false) =>
    pixelBox(vehicle, [a, b, z], [w, d, h], { tone, ink: cab ? "accent" : "fg" });
  box(-1.84, -0.89, 0.43, 3.35, 1.78, 0.28, 0.49);
  box(-1.69, -0.82, 0.70, 1.60, 1.64, 0.76, 0.62);
  box(-0.08, -0.78, 0.70, 1.31, 1.56, 1.10, 0.84, true);
  box(1.16, -0.71, 0.68, 0.48, 1.42, 0.43, 0.75, true);
  box(-0.18, -0.87, 1.79, 1.38, 1.74, 0.16, 0.78, true);
  for (const side of [-1, 1]) {
    const y = side * 0.792;
    vehicle.push({ points: [[0.13, y, 1.23], [1.02, y, 1.23], [0.99, y, 1.69], [0.13, y, 1.69]], tone: 0.22 });
    for (const at of [-1.19, 0.91]) {
      pixelRod(vehicle, [at, side * 0.74, 0.41], [at, side * 1.02, 0.41], 0.40, { tone: 0.31 }, 8);
      pixelRod(vehicle, [at, side * 1.025, 0.41], [at, side * 1.067, 0.41], 0.20, { tone: 0.62 }, 6);
    }
    pixelRod(vehicle, [1.39, side * 0.61, 0.76], [1.98 + side * 0.19, side * 0.64, 0.51], 0.103, { tone: 0.65 }, 6);
  }
  vehicle.push({ points: [[1.24, -0.61, 1.25], [1.24, 0.61, 1.25], [1.241, 0.60, 1.72], [1.241, -0.60, 1.72]], tone: 0.25 });
  const half = width * 0.5;
  const blade = (y: number, top: boolean): PixelPoint => [2.14 + y * 0.28 - (top ? 0.18 : 0), y, top ? 0.81 : 0.035];
  vehicle.push({ points: [blade(-half, false), blade(half, false), blade(half, true), blade(-half, true)], tone: 0.78, edge: true });
  const step = (point: PixelPoint): PixelPoint => {
    const [a, b, z] = point;
    const u = x + a * c - b * s;
    return [u, path.y(x) + a * s + b * c, path.z(u) + z];
  };
  for (const face of vehicle) out.push({ ...face, points: face.points.map(step) });
}

function snowplowSnow(out: PixelFace[], path: PlowPath, x: number, width: number, restore: number): void {
  const half = width * 0.5;
  const yaw = Math.atan2(path.y(x + 0.04) - path.y(x - 0.04), 0.08);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const bladeEnd = (y: number): readonly [number, number] => {
    const along = 2.14 + 0.28 * y;
    const u = x + along * c - y * s;
    return [u, path.y(x) + along * s + y * c - path.y(u)];
  };
  const [nearX, nearLane] = bladeEnd(half);
  const [farX, farLane] = bladeEnd(-half);
  const cut = (lane: number): number => {
    const t = (lane - farLane) / Math.max(0.01, nearLane - farLane);
    return farX + (nearX - farX) * Math.max(0, Math.min(1, t));
  };
  for (let i = 0; i < 18; i++) {
    const a = -13.44 + i * 1.49;
    const b = a + 1.49;
    for (const [l, r] of [[-1, 0], [0, 1]]) {
      const left = l! * half;
      const right = r! * half;
      const leftEdge = Math.max(a, Math.min(b, cut(left)));
      const rightEdge = Math.max(a, Math.min(b, cut(right)));
      if (leftEdge < b || rightEdge < b) {
        out.push({ points: [snowplowPoint(path, leftEdge, left, 0.105), snowplowPoint(path, b, left, 0.105),
          snowplowPoint(path, b, right, 0.105), snowplowPoint(path, rightEdge, right, 0.105)], tone: 0.27 + 0.018 * (i % 4) });
      }
      if (restore > 0) {
        out.push({ points: [snowplowPoint(path, a, left, 0.11), snowplowPoint(path, b, left, 0.11),
          snowplowPoint(path, b, right, 0.11), snowplowPoint(path, a, right, 0.11)], tone: 0.62 - restore * (0.35 - 0.018 * (i % 4)) });
      }
    }
    const cleared = Math.min(b, nearX);
    if (cleared > a && restore < 1) {
      const height = (0.24 + i % 4 * 0.028) * (1 - restore);
      const edge = half + 0.08;
      const p = snowplowPoint(path, a, edge, 0.018);
      const q = snowplowPoint(path, cleared, edge, 0.018);
      const u = snowplowPoint(path, a, edge + 0.27, height);
      const v = snowplowPoint(path, cleared, edge + 0.27, height);
      out.push({ points: [p, q, v, u], tone: 0.35 }, { points: [u, v, snowplowPoint(path, cleared, edge + 0.49, 0.09), snowplowPoint(path, a, edge + 0.49, 0.09)], tone: 0.49 });
    }
  }
}

export const mount: Mount<SnowplowPassProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const renderer = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let path = snowplowPath(props.layout);
  let fixed = snowplowBuild(props.layout, path);

  function resize(): void {
    const { canvas, cssWidth, cssHeight } = surface;
    const step = Math.max(3, Math.ceil(cssWidth / 352), Math.ceil(cssHeight / 278));
    canvas.width = Math.max(1, Math.floor(cssWidth / step));
    canvas.height = Math.max(1, Math.floor(cssHeight / step));
    Object.assign(canvas.style, {
      width: `${canvas.width * step}px`, height: `${canvas.height * step}px`,
      left: `${Math.floor((cssWidth - canvas.width * step) / 2)}px`,
      top: `${Math.floor((cssHeight - canvas.height * step) / 2)}px`, right: "auto", bottom: "auto",
    });
  }

  function frame(ms: number): void {
    if (!alive) return;
    const speed = Number.isFinite(props.cycle) ? Math.max(8, Math.min(18, props.cycle)) : 12;
    const width = Number.isFinite(props.snowWidth) ? Math.max(2.2, Math.min(3.4, props.snowWidth)) : 2.8;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const t = ms / (speed * 1000) + 0.22 + (seed - 1) * 0.002;
    const phase = (t % 1 + 1) % 1;
    const returnStart = 0.77;
    const progress = Math.min(1, phase / returnStart);
    const x = plowStart + (plowEnd - plowStart) * progress;
    const restore = plowSmooth((phase - returnStart) / (1 - returnStart));
    const moving: PixelFace[] = [];
    snowplowSnow(moving, path, x, width, restore);
    // The departure and re-entry are both inside a covered bay.
    if (phase <= returnStart) snowplowTruck(moving, path, x, width);
    renderer.draw(fixed, moving, palette.colors, snowplowView);
    attrs.set("data-pica-ready", "true");
  }

  resize();
  const loop = createLoop({ el: host, fps: 12, paused: props.paused, time: props.time, still: 1950, frame });
  return {
    update(next) {
      if (!alive) return;
      const old = props;
      props = { ...props, ...next };
      if (old.layout !== props.layout) {
        path = snowplowPath(props.layout);
        fixed = snowplowBuild(props.layout, path);
      }
      palette.refresh();
      loop.update({ paused: props.paused, time: props.time });
      loop.redraw();
    },
    destroy() {
      if (!alive) return;
      alive = false;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
