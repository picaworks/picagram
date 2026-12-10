import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface PixelKelpCanyonProps extends MotionProps {
  /** Rock shelves, opposite ledges or an open stone arch. */
  layout: "shelf" | "split" | "arch";
  /** Width of the flowing blades relative to their length. */
  bladeSpan: number;
  /** How far the current bends each blade from its root. */
  current: number;
}
export const defaults: PixelKelpCanyonProps = {
  layout: "shelf", bladeSpan: 0.9, current: 0.55, paused: false, time: null, seed: 1,
};

type KelpBench = readonly (readonly [number, number])[];
interface KelpHoldfast {
  x: number;
  y: number;
  z: number;
  height: number;
  lean: number;
}
const kelpCanyonView: PixelView = { bounds: [[-17, -13, -2.6], [17, 13, 20]], ground: 0 };
const kelpCanyonBase: KelpBench = [[-16, -9], [-12, -12], [11, -12], [16, -7], [16, 8], [11, 12], [-11, 11], [-16, 7]];

function kelpCanyonBench(faces: PixelFace[], rim: KelpBench, height: number, tone: number): void {
  pixelPrism(faces, rim, 0, height, { tone });
  const x = rim.reduce((sum, point) => sum + point[0], 0) / rim.length;
  const y = rim.reduce((sum, point) => sum + point[1], 0) / rim.length;
  // A partial seam lies within the broken face below the rim, leaving a quiet broad top.
  const section = rim.map(([a, b]): [number, number] => [a + (a - x) * 0.008, b + (b - y) * 0.008]);
  for (let i = 0; i < section.length; i++) {
    const [a, b] = section[i]!;
    const [c, d] = section[(i + 1) % section.length]!;
    if ((i + 1) % 4 === 0) continue;
    const z = height * (i % 3 === 0 ? 0.52 : 0.39);
    const rise = height * (i % 2 === 0 ? 0.08 : -0.06);
    faces.push({
      points: [[a, b, z], [c, d, z + rise], [c, d, z + rise + 0.17], [a, b, z + 0.17]],
      tone: tone * 0.65,
    });
  }
}

function kelpCanyonArch(faces: PixelFace[]): void {
  const inner: readonly (readonly [number, number])[] = [
    [-7.5, 2.2], [-6.2, 5], [-3.1, 7.5], [0.4, 8.15], [3.9, 6.9], [6.1, 4.8], [7.6, 3.0],
  ];
  const outer: readonly (readonly [number, number])[] = [
    [-9, 2.2], [-7.9, 6.4], [-3.9, 9.7], [0.7, 10.3], [5.1, 9], [7.8, 6.3], [9.1, 3.0],
  ];
  const near = -6.4;
  const far = -9.8;
  const point = ([x, z]: readonly [number, number], y: number): PixelPoint => [x, y, z];
  for (let i = 0; i < inner.length - 1; i++) {
    const a = inner[i]!, b = inner[i + 1]!, c = outer[i + 1]!, d = outer[i]!;
    faces.push(
      { points: [point(a, near), point(b, near), point(c, near), point(d, near)], tone: 0.46 - (i % 3) * 0.035 },
      { points: [point(a, far), point(b, far), point(c, far), point(d, far)], tone: 0.32 },
      { points: [point(a, near), point(a, far), point(b, far), point(b, near)], tone: 0.25 },
      { points: [point(d, near), point(d, far), point(c, far), point(c, near)], tone: 0.42 },
    );
  }
}

function kelpCanyonGround(layout: PixelKelpCanyonProps["layout"]): { faces: PixelFace[]; kelp: KelpHoldfast[] } {
  const faces: PixelFace[] = [];
  const kelp: KelpHoldfast[] = [];
  const left: KelpBench = [[-14.5, -7.5], [-11.2, -10.4], [-5.5, -10.1], [-3.9, -5], [-5.4, 1.5], [-7.9, 8.2], [-12.8, 8.4], [-14.6, 5.6]];
  const right: KelpBench = [[6.1, -9.5], [11.1, -9.8], [14.9, -6.1], [14.9, 6.4], [11.8, 9.1], [7.9, 7.6], [5.6, 2.1]];
  const full: KelpBench = [[-15.1, -8], [-11.7, -11], [-6.5, -10.5], [-3.9, -6.5], [-4.4, 0.6], [-7.6, 8.9], [-13.1, 9], [-15.5, 5.8]];
  pixelPrism(faces, kelpCanyonBase, -2.45, 0.7, { tone: 0.24 });
  pixelPrism(faces, kelpCanyonBase, -1.75, 1.75, { tone: 0.33 });
  const root = (x: number, y: number, z: number, height: number, lean: number): void => {
    kelp.push({ x, y, z, height, lean });
    pixelRod(faces, [x, y, z - 0.04], [x, y, z + 0.44], 0.65, { ink: "accent", tone: 0.74 }, 6);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 + 1) * Math.PI / 3;
      pixelRod(faces, [x, y, z + 0.27], [x + Math.cos(a), y + Math.sin(a), z + 0.06], 0.12, { ink: "accent", tone: 0.64 }, 6);
    }
  };
  if (layout === "split") {
    kelpCanyonBench(faces, left, 2.7, 0.44);
    kelpCanyonBench(faces, right, 3.55, 0.48);
    root(-9.6, 5.5, 2.7, 10.1, -0.08);
    root(-8.9, -1, 2.7, 13.15, 0.21);
    root(-7.1, -6.8, 2.7, 9.2, 0.31);
    root(8.7, 5.1, 3.55, 10.7, 0.05);
    root(10.5, -2.9, 3.55, 12.1, 0.29);
  } else if (layout === "arch") {
    kelpCanyonBench(faces, left, 2.2, 0.43);
    kelpCanyonBench(faces, right, 3, 0.43);
    kelpCanyonArch(faces);
    root(-10.4, 6.4, 2.2, 10.9, 0.01);
    root(-9.1, 0.1, 2.2, 12.1, 0.04);
    root(9.65, 6.05, 3, 9.5, 0.12);
    root(11.2, 0.0, 3, 13, 0.24);
    root(11.2, -5.9, 3, 10.8, 0.19);
  } else {
    kelpCanyonBench(faces, full, 2.8, 0.47);
    kelpCanyonBench(faces, right, 1.45, 0.34);
    root(-10.8, 5.8, 2.8, 9.65, -0.22);
    root(-9.7, 0.5, 2.8, 13.05, 0.20);
    root(-7.1, -4.35, 2.8, 11.45, 0.30);
    root(-6.7, -8.8, 2.8, 14.4, 0.27);
    root(9.35, 2.5, 1.45, 8.4, 0.11);
  }

  // The exposed run of silt sits between the cut ledges, away from the planted tops.
  for (const [x, y, width] of [[-3.1, 8, 5.8], [0.4, 4.6, 3.7], [-1.9, 1.25, 4.6], [0.9, -1.9, 3.2], [-2.6, -6.7, 4.4]] as const) {
    faces.push({
      points: [[x, y, 0.05], [x + width * 0.7, y - 0.18, 0.05], [x + width, y + 0.01, 0.05], [x + width * 0.4, y + 0.38, 0.05]],
      tone: 0.28,
    });
  }
  pixelPrism(faces, [[-3.9, 6.05], [-2.8, 5.75], [-1.6, 6.3], [-2.25, 7.15], [-3.8, 6.8]], 0, 0.7, { tone: 0.46 });
  pixelPrism(faces, [[3.7, -5.0], [4.5, -4.7], [5.1, -3.95], [3.95, -3.35], [3.4, -4.15]], 0, 0.55, { tone: 0.41 });
  return { faces, kelp };
}

const kelpCanyonWidths = [
  [0.20, 0.44, 1.31, 1.77, 1.62, 1.27, 0.66, 0.08],
  [0.22, 0.49, 1.18, 1.68, 1.49, 1.60, 0.73, 0.07],
  [0.22, 0.41, 1.22, 1.94, 1.57, 1.36, 0.58, 0.07],
] as const;
const kelpCanyonTallWidths = [
  [0.22, 0.45, 1.36, 1.89, 2.02, 1.71, 1.05, 0.56, 0.08],
  [0.23, 0.52, 1.26, 1.72, 1.88, 1.51, 1.12, 0.49, 0.07],
] as const;

function kelpCanyonBend(roots: KelpHoldfast[], time: number, props: PixelKelpCanyonProps): PixelFace[] {
  const faces: PixelFace[] = [];
  const current = Math.max(0.15, Math.min(0.95, props.current));
  const span = Math.max(0.65, Math.min(1.15, props.bladeSpan));
  const wave = time / 2250 + (props.seed % 23) * 0.17;
  const diagonal = Math.SQRT1_2;
  const tallest = [...roots].sort((a, b) => b.height - a.height).slice(0, 2);
  for (const [index, root] of roots.entries()) {
    const tallIndex = tallest.indexOf(root);
    const profile = tallIndex >= 0 ? kelpCanyonTallWidths[tallIndex]! : kelpCanyonWidths[index % 3]!;
    const partner = tallest[1 - tallIndex];
    const hook = partner && root.x - root.y < partner.x - partner.y ? -1 : 1;
    let { x, y, z } = root;
    z += 0.12;
    const length = root.height / (profile.length - 1);
    const delay = index * 0.43;
    let previous: PixelPoint[] = [];
    profile.forEach((halfWidth, segment) => {
      const reach = segment / (profile.length - 1);
      const phase = wave - delay - 1.7 * reach;
      if (segment > 0) {
        const flowBend = root.lean + reach * (0.37 + current * 0.88 * Math.sin(phase));
        const upper = tallIndex >= 0 ? Math.max(0, (reach - 0.48) / 0.52) : 0;
        const influence = Math.pow(upper, 1.15) * 0.88;
        const bend = flowBend * (1 - influence) + hook * (0.65 + upper * 1.02) * influence;
        const under = Math.cos(phase + 0.65) * reach * current * 0.21;
        const sweep = Math.sin(bend) * length;
        x += (sweep + under) * diagonal;
        y += (under - sweep) * diagonal;
        z += Math.cos(bend) * length;
      }
      const w = halfWidth * span * (0.81 + root.height / 52);
      const twist = Math.sin(phase - 0.35) * reach * current * 0.45 + ((index % 3) - 1) * 0.18;
      const dx = w * Math.cos(Math.PI / 4 + twist);
      const dy = -w * Math.sin(Math.PI / 4 + twist);
      const tilt = w * (0.18 * Math.cos(phase) + 0.16);
      const ridge = w * 0.13;
      // Interrupt one edge at a time so shallow scallops do not pinch the whole blade.
      const notch = segment % 4 === 0 ? 0.17 : 0;
      const left = 1 - (index % 2 === 0 && index !== 4 ? notch : 0);
      const right = 1 - (index === 1 ? notch : 0);
      const next: PixelPoint[] = [
        [x - dx * left, y - dy * left, z - tilt],
        [x + ridge, y + ridge, z],
        [x + dx * right, y + dy * right, z + tilt],
      ];
      if (segment > 0) {
        for (let side = 0; side < 2; side++) {
          const tone = (side === 0 ? 0.68 : 0.92) - reach * 0.065;
          const a = previous[side]!, b = previous[side + 1]!, c = next[side + 1]!, d = next[side]!;
          faces.push({ points: [a, b, c], ink: "accent", tone });
          faces.push({ points: [a, c, d], ink: "accent", tone });
        }
      }
      previous = next;
    });
  }
  return faces;
}

export const mount: Mount<PixelKelpCanyonProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let terrain = kelpCanyonGround(props.layout);
  const attrs = hostAttributes(host);
  attrs.set("role", null);
  attrs.set("aria-label", null);
  attrs.set("aria-hidden", "true");
  let redraw = (): void => {};
  const surface = createCanvas(host, {
    autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); redraw(); },
  });
  const scene = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => redraw());
  function resize(): void {
    const { cssWidth, cssHeight, canvas } = surface;
    const pixel = Math.max(3, Math.ceil(cssWidth / 345), Math.ceil(cssHeight / 285));
    canvas.width = Math.max(1, Math.floor(cssWidth / pixel));
    canvas.height = Math.max(1, Math.floor(cssHeight / pixel));
    Object.assign(canvas.style, {
      width: `${canvas.width * pixel}px`, height: `${canvas.height * pixel}px`,
      left: `${Math.floor((cssWidth - canvas.width * pixel) / 2)}px`, top: `${Math.floor((cssHeight - canvas.height * pixel) / 2)}px`,
      right: "auto", bottom: "auto",
    });
  }
  resize();
  const loop = createLoop({
    el: host, fps: 12, paused: props.paused, time: props.time, still: 1200,
    frame(time) {
      scene.draw(terrain.faces, kelpCanyonBend(terrain.kelp, time, props), palette.colors, kelpCanyonView);
      attrs.set("data-pica-ready", "true");
    },
  });
  redraw = () => loop.redraw();
  let destroyed = false;
  return {
    update(next) {
      const before = props;
      props = { ...props, ...next };
      if (before.layout !== props.layout) terrain = kelpCanyonGround(props.layout);
      palette.refresh();
      loop.update({ paused: props.paused, time: props.time });
      loop.redraw();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
