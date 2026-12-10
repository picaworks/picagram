import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface BikeServiceStandProps extends MotionProps {
  /** How the stand supports the bike and where the tools sit. */
  stand: "freewheel" | "rear" | "bench";
  /** Seconds before the wheel gets another gentle spin. */
  coastSeconds: number;
  /** Peak revolutions per second immediately after a spin. */
  spinRate: number;
}

export const defaults: BikeServiceStandProps = {
  stand: "freewheel", coastSeconds: 7.5, spinRate: 1.05, paused: false, time: null, seed: 1,
};

const bikeView: PixelView = { bounds: [[-8.65, -5.28, -0.83], [8.65, 4.37, 5.75]], yaw: 30, elevation: 27 };
const bikeCompactView: PixelView = { bounds: [[-7.02, -3.97, -0.42], [7.02, 2.56, 5.08]], yaw: 23, elevation: 23 };
const bikeRear: PixelPoint = [-2.88, 0.52, 2.29];
const bikeFront: PixelPoint = [3.08, 0.52, 1.93];
const bikeRadius = 1.64;
const bikeGround = 0.29;
const bikeTau = Math.PI * 2;

function bikeWheelPoint(hub: PixelPoint, radius: number, angle: number, offset = 0): PixelPoint {
  return [hub[0] + radius * Math.cos(angle), hub[1] + offset, hub[2] + radius * Math.sin(angle)];
}

function bikeRim(out: PixelFace[], hub: PixelPoint, compact: boolean): void {
  const thickness = compact ? 0.30 : 0.20;
  const depth = compact ? 0.105 : 0.075;
  for (let i = 0; i < 20; i++) {
    const a = bikeTau * i / 20;
    const b = bikeTau * (i + 1) / 20;
    const outerA = bikeWheelPoint(hub, bikeRadius, a, depth);
    const outerB = bikeWheelPoint(hub, bikeRadius, b, depth);
    const innerA = bikeWheelPoint(hub, bikeRadius - thickness, a, depth);
    const innerB = bikeWheelPoint(hub, bikeRadius - thickness, b, depth);
    out.push({ points: [outerA, outerB, innerB, innerA], tone: compact ? 0.90 : 0.76 },
      { points: [outerA, bikeWheelPoint(hub, bikeRadius, a, -depth), bikeWheelPoint(hub, bikeRadius, b, -depth), outerB], tone: compact ? 0.72 : 0.57 });
  }
  pixelRod(out, [hub[0], hub[1] - 0.26, hub[2]], [hub[0], hub[1] + 0.26, hub[2]], 0.21, { tone: 0.68 }, 8);
}

function bikeSpokes(out: PixelFace[], hub: PixelPoint, angle: number, marker: boolean): void {
  for (let i = 0; i < 9; i++) {
    const a = angle + i * bikeTau / 9;
    const b = a + 0.027;
    const c = a + 0.14 * (i % 2 ? 1 : -1);
    out.push({ points: [bikeWheelPoint(hub, 0.14, c - 0.10), bikeWheelPoint(hub, bikeRadius - 0.18, a),
      bikeWheelPoint(hub, bikeRadius - 0.18, b), bikeWheelPoint(hub, 0.14, c + 0.10)], tone: 0.54 });
  }
  if (marker) {
    out.push({ points: [bikeWheelPoint(hub, 0.91, angle + 0.05, 0.09), bikeWheelPoint(hub, 1.39, angle + 0.055, 0.09),
      bikeWheelPoint(hub, 1.39, angle + 0.61, 0.09), bikeWheelPoint(hub, 0.91, angle + 0.46, 0.09)], ink: "accent", tone: 0.90 });
  }
}

function bikeBuild(stand: BikeServiceStandProps["stand"], compact: boolean): PixelFace[] {
  const out: PixelFace[] = [];
  const bench = stand === "bench";
  const rear = stand === "rear";
  const box = (x: number, y: number, z: number, width: number, depth: number, height: number, tone: number) =>
    pixelBox(out, [x, y, z], [width, depth, height], { tone });
  const rod = (from: PixelPoint, to: PixelPoint, radius: number, tone = 0.62) =>
    pixelRod(out, from, to, radius, { tone, edge: true }, 6);
  const slab = compact
    ? [[-6.68, -2.94], [-5.91, -3.72], [5.87, -3.72], [6.68, -2.94],
      [6.68, 1.47], [5.76, 2.34], [-5.76, 2.34], [-6.68, 1.47]] as const
    : [[-8.22, -3.92], [-7.04, -5.06], [6.78, -5.0], [8.24, -3.78],
      [8.19, 3.12], [6.54, 4.01], [-6.63, 4.01], [-8.25, 2.84]] as const;
  const slabBottom = compact ? -0.08 : -0.74;
  pixelPrism(out, slab, slabBottom, bikeGround - slabBottom, { tone: compact ? 0.23 : 0.36 });
  if (compact) {
    if (bench) box(-4.90, -3.47, bikeGround, 9.8, 0.19, 0.46, 0.28);
    box(-4.92, 1.68, bikeGround + 0.003, 9.84, 0.064, 0.02, 0.35);
  } else {
    const bayBack = bench ? -4.64 : -4.32;
    box(-7.01, bayBack, bikeGround, bench ? 12.35 : 7.14, 0.44, bench ? 1.34 : 0.43, 0.56);
    for (let i = 0; i < 6; i++) {
      const x = -5.96 + i * 2.14;
      box(x, 2.82, bikeGround + 0.003, 1.68, 0.055, 0.02, 0.43);
    }
  }

  const benchX = compact ? (rear ? 4.46 : bench ? -2.73 : -5.98) : (rear ? 4.74 : bench ? -2.73 : -6.58);
  const benchY = compact ? (rear ? -2.70 : -3.39) : (rear ? -2.98 : -3.95);
  const w = bench ? 5.33 : compact ? 1.83 : 2.21;
  const d = compact ? 1.08 : rear ? 1.56 : 1.30;
  const z = bench ? 2.03 : compact ? 1.19 : 1.51;
  const furnitureInk = compact ? 0.34 : 0.54;
  for (const x of [benchX + 0.16, benchX + w - 0.35]) {
    box(x, benchY + 0.13, bikeGround, 0.22, 0.25, z - bikeGround, furnitureInk);
    box(x, benchY + d - 0.35, bikeGround, 0.22, 0.25, z - bikeGround, furnitureInk);
  }
  box(benchX, benchY, z, w, d, 0.22, compact ? 0.47 : 0.69);
  box(benchX + 0.22, benchY + 0.17, z + 0.22, 0.79, 0.81, 0.11, 0.42);
  rod([benchX + 0.37, benchY + 0.39, z + 0.38], [benchX + 0.80, benchY + 0.62, z + 0.38], 0.063, compact ? 0.54 : 0.72);
  box(benchX + w - 0.74, benchY + 0.23, z + 0.21, 0.47, 0.43, 0.29, furnitureInk);
  if (rear) {
    box(-4.01, -1.24, bikeGround, 1.67, 3.14, 0.17, 0.49);
    for (const side of [-1, 1]) {
      rod([-3.81, bikeRear[1] + side * 1.27, bikeGround + 0.18],
        [bikeRear[0], bikeRear[1] + side * 0.47, 2.10], compact ? 0.19 : 0.135, compact ? 0.76 : 0.62);
      rod([bikeRear[0], bikeRear[1] + side * 0.47, 2.10],
        [bikeRear[0], bikeRear[1] + side * 0.23, bikeRear[2]], compact ? 0.15 : 0.116, compact ? 0.82 : 0.68);
    }
  } else if (bench) {
    rod([-0.2, -3.19, z + 0.22], [-0.2, -3.19, 3.79], 0.17);
    rod([-0.2, -3.19, 3.79], [-0.20, 0.31, 3.79], 0.135, 0.67);
    rod([-0.2, -3.19, 2.72], [-0.20, -2.15, 3.79], 0.105, 0.66);
    box(-0.36, 0.25, 3.60, 0.34, 0.48, 0.36, 0.75);
  } else {
    box(-1.98, -2.12, bikeGround, 1.77, 0.52, 0.18, 0.47);
    box(-1.16, -2.61, bikeGround, 0.29, 1.91, 0.18, 0.47);
    rod([-1.02, -1.87, bikeGround + 0.17], [-1.02, -1.87, 3.80], 0.153);
    rod([-1.02, -1.87, 3.80], [-1.02, 0.36, 3.80], 0.133, 0.68);
    rod([-1.02, -1.87, 2.96], [-1.02, -0.99, 3.80], 0.096, 0.58);
    box(-1.22, 0.26, 3.64, 0.39, 0.43, 0.35, 0.73);
  }

  const crank: PixelPoint = [-0.77, 0.52, 2.11];
  const seat: PixelPoint = [-1.28, 0.52, 3.87];
  const steering: PixelPoint = [1.97, 0.52, 3.64];
  const forkBase: PixelPoint = [1.99, 0.52, 3.02];
  const tube = (from: PixelPoint, to: PixelPoint, radius: number, tone: number) =>
    rod(from, to, compact ? radius * 1.49 : radius, compact ? Math.min(0.92, tone + 0.19) : tone);
  tube(seat, steering, 0.128, 0.70);
  tube(seat, crank, 0.151, 0.67);
  tube(crank, forkBase, 0.143, 0.68);
  tube(steering, forkBase, 0.161, 0.66);
  for (const side of [-1, 1]) {
    const hub: PixelPoint = [bikeRear[0], bikeRear[1] + side * 0.16, bikeRear[2]];
    tube(hub, [crank[0], crank[1] + side * 0.17, crank[2]], 0.104, 0.63);
    tube(hub, [seat[0], seat[1] + side * 0.13, seat[2]], 0.098, 0.61);
    const forkBend: PixelPoint = [2.39, bikeFront[1] + side * 0.20, 2.58];
    tube(forkBase, forkBend, 0.104, 0.64);
    tube(forkBend, [bikeFront[0], bikeFront[1] + side * 0.18, bikeFront[2]], 0.104, 0.64);
  }
  rod(seat, [-1.49, 0.52, 4.31], 0.104);
  box(-1.97, 0.29, 4.27, 1.24, 0.48, 0.23, 0.68);
  rod(steering, [2.12, 0.52, 4.19], 0.107);
  rod([2.12, 0.52, 4.19], [2.75, 0.52, 4.32], 0.126);
  rod([2.69, 0.16, 4.32], [2.74, 0.93, 4.32], 0.097, 0.75);
  pixelRod(out, [-0.77, 0.27, 2.11], [-0.77, 0.79, 2.11], 0.31, { tone: 0.63 }, 8);
  rod([-0.77, 0.76, 2.11], [-0.30, 0.85, 1.68], 0.081, 0.65);
  box(-0.48, 0.75, 1.62, 0.40, 0.44, 0.13, 0.57);

  bikeRim(out, bikeRear, compact);
  bikeRim(out, bikeFront, compact);
  bikeSpokes(out, bikeFront, 0.26, false);
  return out;
}

export const mount: Mount<BikeServiceStandProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const renderer = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let compact = false;
  let fixed = bikeBuild(props.stand, compact);

  function resize(): void {
    const { canvas, cssWidth, cssHeight } = surface;
    const nextCompact = cssWidth <= 480;
    if (compact !== nextCompact) {
      compact = nextCompact;
      fixed = bikeBuild(props.stand, compact);
    }
    const step = Math.max(compact ? 2 : 3, Math.ceil(cssWidth / 352), Math.ceil(cssHeight / 278));
    canvas.width = Math.max(1, Math.floor(cssWidth / step));
    canvas.height = Math.max(1, Math.floor(cssHeight / step));
    Object.assign(canvas.style, {
      width: `${canvas.width * step}px`, height: `${canvas.height * step}px`,
      left: `${Math.floor((cssWidth - canvas.width * step) / 2)}px`, top: `${Math.floor((cssHeight - canvas.height * step) / 2)}px`,
      right: "auto", bottom: "auto",
    });
  }
  function frame(ms: number): void {
    if (!live) return;
    const coast = Number.isFinite(props.coastSeconds) ? Math.max(4, Math.min(12, props.coastSeconds)) : 7.5;
    const rate = Number.isFinite(props.spinRate) ? Math.max(0.6, Math.min(1.8, props.spinRate)) : 1.05;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const exponent = 2.15;
    const clock = (ms * 0.001 + 0.44 + (seed - 1) * 0.025) / coast;
    const complete = Math.floor(clock);
    const turn = 1 - (1 - (clock - complete)) ** exponent;
    const angle = 0.53 + bikeTau * rate * coast / exponent * (complete + turn);
    const moving: PixelFace[] = [];
    bikeSpokes(moving, bikeRear, angle, true);
    renderer.draw(fixed, moving, palette.colors, compact ? bikeCompactView : bikeView);
    attrs.set("data-pica-ready", "true");
  }

  resize();
  const loop = createLoop({ el: host, fps: 16, paused: props.paused, time: props.time, still: 1400, frame });
  return {
    update(next) {
      if (!live) return;
      const before = props;
      props = { ...props, ...next };
      if (before.stand !== props.stand) fixed = bikeBuild(props.stand, compact);
      palette.refresh();
      loop.update({ paused: props.paused, time: props.time });
      loop.redraw();
    },
    destroy() {
      if (!live) return;
      live = false;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
