import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface GreenhouseVentProps extends MotionProps {
  /** Floor plan and fixed roof structure around the vent. */
  layout: "lean" | "gable" | "twin";
  /** Maximum swing of the vent in degrees, measured from closed. */
  opening: number;
  /** Seconds for an opening and return. */
  cycle: number;
}

export const defaults: GreenhouseVentProps = { layout: "lean", opening: 48, cycle: 8, paused: false, time: null, seed: 1 };

const greenhouseView: PixelView = { bounds: [[-9.45, -6.05, -0.92], [9.45, 5.75, 9.0]], yaw: 32, elevation: 33 };
type GreenhouseProfile = readonly (readonly [number, number])[];
type GreenhouseVentFrame = { left: number; right: number; hingeY: number; hingeZ: number; length: number; angle: number; foot: PixelPoint };

function greenhouseBuild(layout: GreenhouseVentProps["layout"]): { faces: PixelFace[]; vent: GreenhouseVentFrame } {
  const faces: PixelFace[] = [];
  const twin = layout === "twin";
  const lean = layout === "lean";
  const x0 = twin ? -7.6 : -7.1;
  const x1 = twin ? 2.45 : 7.1;
  const y0 = lean ? -4.32 : -4.48;
  const y1 = twin ? 3.64 : 3.42;
  const heel = lean ? 6.44 : 4.13;
  const eave = twin ? 4.45 : 4.02;
  const ridgeY = -0.91;
  const ridgeZ = 6.49;
  const profile: GreenhouseProfile = lean ? [[y0, heel], [y1, eave]] : [[y0, heel], [ridgeY, ridgeZ], [y1, eave]];
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, tone: number) =>
    pixelBox(faces, [x, y, z], [w, d, h], { tone });
  const bead = (a: PixelPoint, b: PixelPoint, size = 0.075, tone = 0.69) =>
    pixelRod(faces, a, b, size, { tone, edge: true }, 6);
  pixelPrism(faces, [[-9.22, -4.86], [-8.1, -5.79], [7.5, -5.74], [9.2, -4.15],
    [9.1, 3.62], [7.55, 5.5], [-7.53, 5.45], [-9.21, 4.33]], -0.84, 0.84, { tone: 0.35 });
  box(x0 - 0.23, y0 - 0.22, 0, x1 - x0 + 0.46, y1 - y0 + 0.44, 0.28, 0.45);
  const bay = (west: number, east: number, roof: GreenhouseProfile): void => {
    const near = roof[roof.length - 1]!;
    const far = roof[0]!;
    for (const x of [west, west + (east - west) * 0.34, west + (east - west) * 0.68, east]) {
      bead([x, far[0], 0.28], [x, far[0], far[1]], 0.12);
      bead([x, near[0], 0.28], [x, near[0], near[1]], 0.12);
      for (let i = 1; i < roof.length; i++) {
        const a = roof[i - 1]!;
        const b = roof[i]!;
        bead([x, a[0], a[1]], [x, b[0], b[1]], 0.12, 0.75);
      }
    }
    for (const [y, z] of roof) bead([west, y, z], [east, y, z], 0.105, 0.73);
    bead([west, far[0], 1.07], [east, far[0], 1.07], 0.09, 0.54);
    bead([west, near[0], 0.63], [east, near[0], 0.63], 0.085, 0.54);
  };
  bay(x0, x1, profile);

  // Only the far bays carry solid panes. The near half is a cutaway.
  const inset = 0.18;
  const rearY = lean ? y0 + 2.2 : ridgeY - inset;
  const rearZ = lean ? heel - (heel - eave) * 2.2 / (y1 - y0) : ridgeZ - 0.14;
  for (const [left, right] of [[x0 + 0.20, x0 + (x1 - x0) * 0.31], [x1 - 3.0, x1 - 0.24]]) {
    faces.push({ points: [[left!, y0 + 0.17, heel + 0.028], [right!, y0 + 0.17, heel + 0.028],
      [right!, rearY, rearZ + 0.03], [left!, rearY, rearZ + 0.03]], tone: 0.23 });
  }

  const tray = (x: number, y: number, width: number, rows: number): void => {
    box(x + 0.31, y + 0.15, 0.29, 0.24, 0.22, 0.89, 0.57);
    box(x + width - 0.56, y + 0.78, 0.29, 0.24, 0.22, 0.89, 0.57);
    box(x, y, 1.16, width, 1.14, 0.18, 0.69);
    box(x + 0.15, y + 0.12, 1.34, width - 0.30, 0.9, 0.12, 0.31);
    for (let i = 0; i < rows; i++) {
      for (const dy of [0.31, 0.79]) {
        const at = x + 0.35 + i * (width - 0.7) / Math.max(1, rows - 1);
        const tall = 0.47 + (i % 3) * 0.10;
        const root: PixelPoint = [at, y + dy, 1.46];
        const stem: PixelPoint = [at - 0.05, y + dy, 1.46 + tall];
        faces.push({ points: [root, [at - 0.29, y + dy - 0.12, 1.63], [at - 0.34, y + dy - 0.17, 1.46 + tall + 0.08], stem], tone: 0.66 },
          { points: [root, stem, [at + 0.25, y + dy + 0.14, 1.46 + tall + 0.14], [at + 0.31, y + dy + 0.08, 1.66]], tone: 0.57 });
      }
    }
  };
  tray(x0 + 0.65, -3.42, twin ? 4.9 : 6.4, twin ? 6 : 8);
  tray(x0 + (lean ? 1.12 : 0.82), -0.75, twin ? 4.38 : 6.68, twin ? 6 : 8);
  if (twin) {
    const wing: GreenhouseProfile = [[-4.52, 4.7], [-0.7, 3.66]];
    box(x1, -4.64, 0, 5.7, 4.06, 0.28, 0.45);
    bay(x1 + 0.25, 7.83, wing);
    tray(x1 + 0.58, -3.1, 4.1, 6);
    box(x1 + 0.77, 0.2, 0.16, 3.76, 1.32, 0.28, 0.46);
  } else {
    tray(lean ? 1.15 : 0.87, lean ? 0.7 : -2.22, lean ? 4.91 : 5.45, 7);
  }
  for (let i = 0; i < 5; i++) {
    box(x0 + 1.23 + i * 1.62, y1 + 0.39 + (i % 2) * 0.06, 0.0, 1.49, 0.78, 0.10, 0.52);
  }
  box(-8.7, -2.29, 0, 0.74, 2.66, 0.26, 0.55);
  for (const y of [-1.98, -1.30, -0.60]) {
    faces.push({ points: [[-8.43, y, 0.26], [-8.7, y - 0.18, 0.62], [-8.31, y + 0.17, 0.75], [-8.25, y, 0.54]], tone: 0.57 });
  }

  const hingeY = lean ? -0.58 : ridgeY + 0.02;
  const hingeZ = lean ? heel + (eave - heel) * (hingeY - y0) / (y1 - y0) : ridgeZ - 0.03;
  const angle = Math.atan2(eave - hingeZ, y1 - hingeY);
  const left = twin ? -5.77 : -2.03;
  const right = twin ? -1.22 : 3.91;
  const length = Math.hypot(eave - hingeZ, y1 - hingeY) * 0.79;
  // A crossbar carries the hinge and a braced post carries the foot of the actuator.
  bead([x0, hingeY, hingeZ], [x1, hingeY, hingeZ], 0.11, 0.75);
  const foot: PixelPoint = [left + 0.27, y1 - 0.66, eave - 0.50];
  bead([foot[0], y1, 0.28], [foot[0], y1, eave], 0.09, 0.63);
  bead([foot[0], y1, eave - 0.81], foot, 0.08, 0.67);
  return { faces, vent: { left, right, hingeY, hingeZ, length, angle, foot } };
}

function greenhouseOpen(out: PixelFace[], vent: GreenhouseVentFrame, swing: number): void {
  const angle = vent.angle + swing;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const at = (x: number, t: number): PixelPoint => [x, vent.hingeY + vent.length * t * c, vent.hingeZ + vent.length * t * s];
  const { left, right } = vent;
  const cross = (left: number, right: number, atV: number) => {
    pixelRod(out, at(left, atV), at(right, atV), 0.105, { ink: "accent", tone: 0.85, edge: true }, 6);
  };
  for (const x of [left, (left + right) * 0.5, right]) {
    pixelRod(out, at(x, 0), at(x, 1), 0.087, { ink: "accent", tone: 0.83, edge: true }, 6);
  }
  cross(left, right, 0);
  cross(left, right, 1);
  for (const [start, end] of [[left + 0.09, (left + right) / 2 - 0.09], [(left + right) / 2 + 0.09, right - 0.09]]) {
    out.push({ points: [at(start!, 0.78), at(end!, 0.78), at(end!, 0.96), at(start!, 0.96)], ink: "accent", tone: 0.38 });
  }
  const joint = at(left + 0.27, 0.72);
  const tube: PixelPoint = [0, 1, 2].map((i) => vent.foot[i]! + (joint[i]! - vent.foot[i]!) * 0.50) as [number, number, number];
  pixelRod(out, vent.foot, tube, 0.136, { tone: 0.71, edge: true }, 6);
  pixelRod(out, tube, joint, 0.075, { tone: 0.82, edge: true }, 6);
}

export const mount: Mount<GreenhouseVentProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  let alive = true;
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const renderer = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let greenhouse = greenhouseBuild(props.layout);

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
    const opening = Number.isFinite(props.opening) ? Math.max(25, Math.min(65, props.opening)) : 48;
    const cycle = Number.isFinite(props.cycle) ? Math.max(5, Math.min(12, props.cycle)) : 8;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const angle = 2 * Math.PI * (ms / (cycle * 1000) + 0.18 + (seed - 1) * 0.004);
    const swing = opening * Math.PI / 180 * (0.5 - 0.5 * Math.cos(angle));
    const moving: PixelFace[] = [];
    greenhouseOpen(moving, greenhouse.vent, swing);
    renderer.draw(greenhouse.faces, moving, palette.colors, greenhouseView);
    attrs.set("data-pica-ready", "true");
  }

  resize();
  const loop = createLoop({ el: host, fps: 12, paused: props.paused, time: props.time, still: 1750, frame });
  return {
    update(next) {
      if (!alive) return;
      const old = props;
      props = { ...defaults, ...old, ...next };
      if (props.layout !== old.layout) greenhouse = greenhouseBuild(props.layout);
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
