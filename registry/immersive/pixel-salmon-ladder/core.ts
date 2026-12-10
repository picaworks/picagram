import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface PixelSalmonLadderProps extends MotionProps {
  /** The arrangement of the pools and open weir slots. */
  layout: "straight" | "side" | "stone";
  /** Size of the salmon relative to the clear passage. */
  fishSize: number;
  /** Relative rate of the swimming and leaping cycle. */
  speed: number;
}

export const defaults: PixelSalmonLadderProps = {
  layout: "straight", fishSize: 1.1, speed: 1, paused: false, time: null, seed: 1,
};

const ladderView: PixelView = { bounds: [[-11.1, -6.8, -1.1], [11.1, 5.2, 4.9]], yaw: 36, elevation: 37 };
const ladderWater = [0.64, 1.45, 2.28] as const;
const ladderReturnY = -5.05;
type LadderLeg = { from: PixelPoint; to: PixelPoint; seconds: number; leap?: boolean; turn?: number; return?: boolean };
type LadderScene = { faces: PixelFace[]; legs: LadderLeg[]; duration: number };

function ladderBuild(layout: PixelSalmonLadderProps["layout"]): LadderScene {
  const side = layout === "side";
  const stone = layout === "stone";
  const splits = side ? [-4.2, 3.5] : stone ? [-3.0, 3.9] : [-3.7, 3.55];
  const gates = side ? [1.35, -1.27] : stone ? [-0.8, 1.0] : [0.25, 0.25];
  const edge = [-10.6, ...splits, 10.6];
  const faces: PixelFace[] = [];
  const block = (x: number, y: number, z: number, w: number, d: number, h: number, tone: number) =>
    pixelBox(faces, [x, y, z], [w, d, h], { tone });

  pixelPrism(faces, [[-11, -5.6], [-9.7, -6.55], [9.65, -6.55], [11, -5.45],
    [11, 4.0], [9.6, 5.05], [-9.65, 5.05], [-11, 3.9]], -1, 1, { tone: 0.35 });
  for (let i = 0; i < 3; i++) {
    const x = edge[i]!;
    const end = edge[i + 1]!;
    const z = ladderWater[i]!;
    block(x, -3.48, 0, end - x, 7.54, z - 0.04, 0.37 + i * 0.035);
    faces.push({ points: [[x, -3.5, z], [end, -3.5, z], [end, 4.06, z], [x, 4.06, z]], tone: 0.26 });
    block(x, 3.59, 0, end - x, 0.96, z + 0.37, stone ? 0.54 : 0.62);
    if (side && i !== 1) {
      block(x + 0.26, 2.92, z - 0.22, end - x - 0.52, 0.67, 0.44, 0.58);
    }
    if (stone && i === 1) {
      pixelPrism(faces, [[end - 3.16, 3.60], [end - 2.75, 3.08], [end - 1.78, 2.80],
        [end - 0.93, 3.04], [end - 0.62, 3.55], [end - 1.00, 3.87]], z - 0.19, 0.51, { tone: 0.66 });
      pixelPrism(faces, [[end - 2.89, 3.63], [end - 2.43, 3.27], [end - 1.46, 3.23],
        [end - 1.08, 3.58], [end - 1.41, 3.78]], z + 0.30, 0.26, { tone: 0.48 });
    }
    for (let line = 0; line < 3; line++) {
      const a = x + 0.55 + line * 0.55;
      const y = 2.0 + line * 0.39;
      faces.push({ points: [[a, y, z + 0.018], [a + 1.23, y, z + 0.018], [a + 1.23, y + 0.075, z + 0.018], [a, y + 0.075, z + 0.018]], tone: 0.36 });
    }
  }

  for (let i = 0; i < 2; i++) {
    const x = splits[i]!;
    const y = gates[i]!;
    const half = stone ? 1.3 : 1.22;
    const lower = ladderWater[i]!;
    const upper = ladderWater[i + 1]!;
    const wall = stone ? 0.69 : 0.52;
    block(x - wall / 2, -3.48, 0, wall, y - half + 3.48, upper + 0.42, 0.7);
    block(x - wall / 2, y + half, 0, wall, 3.75 - y - half, upper + 0.42, 0.7);
    // The low sill is real geometry. The cut between the two wings stays open.
    block(x - wall / 2, y - half, 0, wall, 2 * half, lower - 0.1, 0.55);
    // The broad central spill meets the upper water at the sill and the apron at the lower pool.
    const spill = (a: number, b: number, tone: number): void => {
      faces.push({ points: [[x - 0.76, y + a * 1.08, lower + 0.025],
        [x + 0.055, y + a * 0.93, upper + 0.042],
        [x + 0.055, y + b * 0.93, upper + 0.042],
        [x - 0.76, y + b * 1.08, lower + 0.025]], tone });
    };
    spill(-half * 0.84, -half * 0.46, 0.57);
    spill(-half * 0.46, half * 0.31, 0.91);
    spill(half * 0.31, half * 0.84, 0.67);
    faces.push({ points: [[x - 0.014, y - half * 0.73, upper + 0.044],
      [x + 0.28, y - half * 0.63, upper + 0.035], [x + 0.28, y + half * 0.55, upper + 0.035],
      [x - 0.014, y + half * 0.74, upper + 0.044]], tone: 0.61 });

    // A shallow apron spreads out from the foot of the spill and softens into the lower pool.
    const level = lower + 0.032;
    faces.push({ points: [[x - 0.71, y - half * 0.78, level], [x - 0.71, y + half * 0.82, level],
      [x - 1.45, y + half * 0.97, level], [x - 1.72, y - half * 0.49, level]], tone: 0.49 });
    for (let band = 0; band < 2; band++) {
      const run = x - 1.18 - 0.54 * band;
      const span = half * (0.91 + band * 0.15);
      const rise = lower + 0.044;
      faces.push({ points: [[run, y - span, rise], [run - 0.29, y - 0.18, rise],
        [run - 0.47, y - 0.18, rise], [run - 0.12, y - span, rise]], tone: 0.72 - 0.15 * band },
      { points: [[run - 0.29, y - 0.18, rise], [run - 0.16, y + span * 0.90, rise],
        [run - 0.28, y + span * 0.90, rise], [run - 0.47, y - 0.18, rise]], tone: 0.67 - 0.14 * band });
    }

    if (stone) {
      for (const direction of [-1, 1]) {
        const yy = y + direction * (half + 0.40);
        const shard = direction < 0 ? 0.22 : -0.12;
        const base = upper + 0.39;
        pixelPrism(faces, [[x - 1.00, yy], [x - 0.64 + shard, yy + direction * 0.72],
          [x + 0.29, yy + direction * 0.97], [x + 0.85, yy + direction * 0.53],
          [x + 0.58, yy], [x - 0.21, yy - direction * 0.19]], base, 0.29, { tone: 0.55 });
        pixelPrism(faces, [[x - 0.71, yy + direction * 0.12], [x - 0.49 + shard, yy + direction * 0.58],
          [x + 0.22, yy + direction * 0.75], [x + 0.56, yy + direction * 0.39],
          [x + 0.33, yy + direction * 0.13]], base + 0.28, 0.21 + direction * 0.04, { tone: 0.73 });
      }
    }
  }

  // The covered bypass accepts the downstream return. Its channel connects the open end pools.
  for (let i = 0; i < 3; i++) {
    const x = i === 0 ? -9.95 : edge[i]!;
    const end = i === 2 ? 9.95 : edge[i + 1]!;
    const z = ladderWater[i]!;
    block(x, -6.22, z - 0.16, end - x, 2.3, 0.16, 0.39);
    block(x, -6.45, 0, end - x, 0.34, z + 1.1, 0.51);
    block(Math.max(-7.65, x), -3.91, 0, Math.min(7.62, end) - Math.max(-7.65, x), 0.42, z + 1.1, 0.54);
    block(x, -6.45, z + 1.1, end - x, 2.70, 0.24, 0.63 - i * 0.045);
    if (i !== 1) {
      // Wide apron at the portal where the fish turns into or out of the covered run.
      const turnX = i === 0 ? -10.55 : 7.62;
      block(turnX, -5.44, 0, 2.93, 1.98, z - 0.04, 0.37);
      faces.push({ points: [[turnX, -5.44, z + 0.01], [turnX + 2.93, -5.44, z + 0.01],
        [turnX + 2.93, -3.4, z + 0.01], [turnX, -3.4, z + 0.01]], tone: 0.27 });
    }
  }

  const a = splits[0]!;
  const b = splits[1]!;
  const yA = gates[0]!;
  const yB = gates[1]!;
  const [low, middle, high] = ladderWater;
  const start: PixelPoint = [-8.35, -2.35, low];
  const end: PixelPoint = [8.28, -2.2, high];
  const lowerPortal: PixelPoint = [-8.9, ladderReturnY, low - 0.32];
  const upperPortal: PixelPoint = [8.8, ladderReturnY, high - 0.32];
  const legs: LadderLeg[] = [
    { from: lowerPortal, to: start, seconds: 0.85, turn: -0.5 },
    { from: start, to: [a - 2.12, yA, low], seconds: 1.32 },
    { from: [a - 2.12, yA, low], to: [a + 2.28, yA, middle], seconds: 1.1, leap: true },
    { from: [a + 2.28, yA, middle], to: [b - 2.12, yB, middle], seconds: 1.38 },
    { from: [b - 2.12, yB, middle], to: [b + 2.25, yB, high], seconds: 1.1, leap: true },
    { from: [b + 2.25, yB, high], to: end, seconds: 1.15 },
    { from: end, to: upperPortal, seconds: 0.92, turn: 0.55 },
    { from: upperPortal, to: lowerPortal, seconds: 0.82, return: true },
  ];
  return { faces, legs, duration: legs.reduce((sum, leg) => sum + leg.seconds, 0) };
}

function ladderFish(out: PixelFace[], point: PixelPoint, yaw: number, pitch: number, size: number, phase: number): void {
  const cu = Math.cos(yaw);
  const su = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const flex = Math.sin(phase) * 0.39;
  const at = (x: number, y: number, z: number): PixelPoint => {
    const along = x * cp - z * sp;
    return [point[0] + (along * cu - y * su) * size, point[1] + (along * su + y * cu) * size,
      point[2] + (x * sp + z * cp) * size];
  };
  const rings = [[-1.26, 0.15, 0.15], [-0.72, 0.38, 0.40], [0.14, 0.49, 0.48],
    [0.88, 0.36, 0.30], [1.34, 0.07, 0.09]].map(([x, width, height]) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (i + 0.5) * Math.PI / 3;
      return at(x!, Math.cos(a) * width! + Math.max(0, -x! - 0.65) * flex, Math.sin(a) * height!);
    }));
  for (let r = 1; r < rings.length; r++) {
    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      out.push({ points: [rings[r - 1]![i]!, rings[r]![i]!, rings[r]![next]!, rings[r - 1]![next]!],
        ink: "accent", tone: [0.72, 0.93, 0.91, 0.69, 0.53, 0.61][i]! });
    }
  }
  out.push({ points: rings[4]!, ink: "accent", tone: 0.94 });
  const fork = (x: number, z: number) => at(x, flex * (-x - 0.58), z);
  const tailRoot = fork(-1.24, 0);
  const tailNotch = fork(-1.84, -0.025);
  out.push({ points: [tailRoot, fork(-1.48, 0.27), fork(-2.13, 0.61), tailNotch], ink: "accent", tone: 0.8 },
    { points: [tailRoot, tailNotch, fork(-2.12, -0.49), fork(-1.49, -0.24)], ink: "accent", tone: 0.73 },
    { points: [at(-0.60, 0, 0.30), at(-0.78, 0, 0.80), at(-0.13, 0, 0.58), at(0.28, 0, 0.39)], ink: "accent", tone: 0.73 });
  for (const side of [-1, 1]) {
    out.push({ points: [at(0.52, side * 0.31, -0.05), at(-0.57, side * 0.74, -0.22), at(-0.33, side * 0.39, -0.25)],
      ink: "accent", tone: 0.66 });
    out.push({ points: [at(0.79, side * 0.407, 0.10), at(1.02, side * 0.327, 0.13),
      at(0.96, side * 0.35, -0.03), at(0.76, side * 0.424, -0.01)], tone: 0.7 });
  }
}

export const mount: Mount<PixelSalmonLadderProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("aria-label", null);
  attributes.set("role", null);
  let alive = true;
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const scene = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let ladder = ladderBuild(props.layout);

  function resize(): void {
    const { canvas, cssWidth, cssHeight } = surface;
    const scale = Math.max(3, Math.ceil(cssWidth / 352), Math.ceil(cssHeight / 278));
    canvas.width = Math.max(1, Math.floor(cssWidth / scale));
    canvas.height = Math.max(1, Math.floor(cssHeight / scale));
    Object.assign(canvas.style, {
      width: `${canvas.width * scale}px`, height: `${canvas.height * scale}px`,
      left: `${Math.floor((cssWidth - canvas.width * scale) / 2)}px`,
      top: `${Math.floor((cssHeight - canvas.height * scale) / 2)}px`, right: "auto", bottom: "auto",
    });
  }

  function draw(ms: number): void {
    if (!alive) return;
    const speed = Number.isFinite(props.speed) ? Math.max(0.5, Math.min(1.6, props.speed)) : 1;
    const size = Number.isFinite(props.fishSize) ? Math.max(0.85, Math.min(1.25, props.fishSize)) : 1.1;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const tick = ms * 0.001 * speed + 1.35 + (seed - 1) * 0.022;
    let time = (tick % ladder.duration + ladder.duration) % ladder.duration;
    let leg = ladder.legs[0]!;
    for (const candidate of ladder.legs) {
      leg = candidate;
      if (time < candidate.seconds) break;
      time -= candidate.seconds;
    }

    const t = Math.max(0, Math.min(1, time / leg.seconds));
    const curve = t * (2 - t - (1 - t) * 0.40);
    const phase = Math.PI * t;
    const lift = leg.leap ? 1.37 * Math.sin(phase) : 0;
    const bend = (leg.turn ?? 0) * Math.sin(phase);
    const lateral = t * t * (3 - 2 * t);
    const [ax, ay, az] = leg.from;
    const [bx, by, bz] = leg.to;
    const point: PixelPoint = [ax + (bx - ax) * (leg.leap ? curve : t) + bend,
      ay + (by - ay) * (leg.turn ? t : lateral), az + (bz - az) * t + lift + (leg.return ? -0.22 : 0.12)];
    const dx = bx - ax + (leg.turn ?? 0) * Math.PI * Math.cos(phase);
    const dy = (by - ay) * (leg.turn ? 1 : Math.max(0.015, 6 * t * (1 - t)));
    const yaw = Math.atan2(dy, dx);
    const pitch = leg.leap ? 0.27 * Math.cos(phase) + 0.09 : 0;
    const moving: PixelFace[] = [];
    ladderFish(moving, point, yaw, pitch, size, tick * (leg.leap ? 14 : 10));
    scene.draw(ladder.faces, moving, palette.colors, ladderView);
    attributes.set("data-pica-ready", "true");
  }

  resize();
  const loop = createLoop({ el: host, fps: 12, paused: props.paused, time: props.time, still: 1550, frame: draw });
  return {
    update(next) {
      if (!alive) return;
      const old = props;
      props = { ...props, ...next };
      if (props.layout !== old.layout) ladder = ladderBuild(props.layout);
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
      attributes.restore();
    },
  };
};
