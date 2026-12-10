import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelCone, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface LighthouseCutawayProps extends MotionProps {
  /** Shoreline and tower placement around the illuminated water. */
  site: "headland" | "breakwater" | "offshore";
  /** Half width of the lantern beam in degrees. */
  spread: number;
  /** Seconds for the lantern to sweep across the water and back. */
  sweepSeconds: number;
}

export const defaults: LighthouseCutawayProps = {
  site: "headland", spread: 11, sweepSeconds: 10, paused: false, time: null, seed: 1,
};

const lighthouseView: PixelView = { bounds: [[-10.2, -6.65, -1.0], [10.2, 6.55, 6.9]], yaw: 36, elevation: 33 };
type LightXY = readonly [number, number];
const lighthouseSea: readonly LightXY[] = [[-9.94, -4.83], [-7.37, -6.32], [7.72, -6.28], [9.93, -4.18],
  [9.99, 4.25], [7.88, 6.18], [-7.79, 6.21], [-10.0, 4.23]];
const lighthouseWater = 0.16;
type LighthouseScene = { faces: PixelFace[]; lens: PixelPoint };

function lighthouseRing(x: number, y: number, radius: number): LightXY[] {
  return Array.from({ length: 8 }, (_, i): LightXY => {
    const theta = (i + 0.5) * Math.PI / 4;
    return [x + radius * Math.cos(theta), y + radius * Math.sin(theta)];
  });
}

function lighthouseBuild(site: LighthouseCutawayProps["site"]): LighthouseScene {
  const faces: PixelFace[] = [];
  const sea = lighthouseWater;
  const breakwater = site === "breakwater";
  const offshore = site === "offshore";
  const [x, y, land] = breakwater ? [-3.95, -2.66, 0.94] : offshore ? [-3.58, -0.89, 1.22] : [-5.16, -2.34, 1.33];
  const box = (a: number, b: number, z: number, w: number, d: number, h: number, tone: number): void =>
    pixelBox(faces, [a, b, z], [w, d, h], { tone });

  pixelPrism(faces, lighthouseSea, -0.88, sea + 0.88, { tone: 0.24 });
  for (let i = 0; i < 17; i++) {
    const a = -1.82 + (i % 5) * 1.98 + (i % 3) * 0.28;
    const b = -4.17 + (i % 4) * 2.70 + (i % 3) * 0.31;
    const len = 0.84 + (i % 4) * 0.21;
    faces.push({ points: [[a, b, sea + 0.008], [a + len, b + 0.055, sea + 0.008],
      [a + len - 0.19, b + 0.15, sea + 0.008], [a + 0.08, b + 0.12, sea + 0.008]], tone: 0.37 });
  }

  if (breakwater) {
    box(-9.32, -4.56, sea, 6.94, 3.80, 0.64, 0.48);
    box(-4.87, -2.86, sea, 2.56, 4.81, 0.63, 0.48);
    box(-8.82, -4.29, 0.8, 5.89, 0.49, 0.38, 0.63);
    box(-8.85, -1.5, 0.8, 3.86, 0.39, 0.34, 0.60);
    box(-5.16, -3.92, 0.8, 2.55, 2.73, land - 0.8, 0.55);
    for (let i = 0; i < 4; i++) box(-8.96 + i * 1.3, -0.86, sea, 0.55, 0.42, 0.30, 0.52);
  } else if (offshore) {
    const rock: readonly LightXY[] = [[-7.07, -1.83], [-5.78, -3.42], [-3.1, -3.51], [-0.76, -2.62],
      [-0.14, -1.34], [-0.68, 0.7], [-2.64, 1.87], [-5.34, 1.35], [-7.05, 0.54]];
    pixelPrism(faces, rock, sea - 0.01, 0.38, { tone: 0.45 });
    pixelPrism(faces, rock.map(([a, b]) => [x + (a - x) * 0.72, y + (b - y) * 0.75]), 0.53, land - 0.53, { tone: 0.56 });
    box(-5.73, 0.57, sea, 0.39, 1.45, 0.28, 0.43);
    box(-6.24, 1.43, sea + 0.28, 1.15, 1.77, 0.17, 0.62);
    box(-6.18, 2.55, sea, 0.16, 0.19, 0.63, 0.52);
    box(-5.32, 2.55, sea, 0.16, 0.19, 0.63, 0.52);
  } else {
    const quay: readonly LightXY[] = [[-9.71, -4.52], [-7.33, -6.13], [-2.35, -5.86], [-0.94, -3.66],
      [-0.35, -1.1], [-2.06, 1.04], [-5.67, 2.40], [-8.75, 1.33], [-9.74, -0.61]];
    pixelPrism(faces, quay, sea - 0.01, 0.39, { tone: 0.43 });
    pixelPrism(faces, quay.map(([a, b]) => [x + (a - x) * 0.8, y + (b - y) * 0.8]), 0.54, 0.39, { tone: 0.51 });
    pixelPrism(faces, quay.map(([a, b]) => [x + (a - x) * 0.64, y + (b - y) * 0.59]), 0.92, land - 0.92, { tone: 0.57 });
    box(-8.6, -3.17, land - 0.29, 1.59, 0.55, 0.15, 0.60);
    box(-8.58, -3.82, land - 0.13, 1.56, 0.64, 0.18, 0.61);
  }

  // The room is a ring of open posts between an opaque deck and a low conical cap.
  const towerBottom = land + 0.23;
  const deck = land + 2.81;
  const sill = deck + 0.27;
  const roof = sill + 1.10;
  pixelPrism(faces, lighthouseRing(x, y, 1.43), land, 0.26, { tone: 0.58 });
  const rings = [lighthouseRing(x, y, 1.16), lighthouseRing(x, y, 0.90)];
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    faces.push({ points: [[...rings[0]![i]!, towerBottom], [...rings[0]![next]!, towerBottom],
      [...rings[1]![next]!, deck], [...rings[1]![i]!, deck]], tone: 0.66 + (i % 3) * 0.05 });
  }
  const doorY = y + 1.052;
  faces.push({ points: [[x - 0.33, doorY, towerBottom], [x + 0.33, doorY, towerBottom],
    [x + 0.27, doorY - 0.09, towerBottom + 0.94], [x - 0.27, doorY - 0.09, towerBottom + 0.94]], tone: 0.23 });
  pixelPrism(faces, lighthouseRing(x, y, 1.21), deck - 0.01, sill - deck + 0.01, { tone: 0.61 });
  for (const [a, b] of lighthouseRing(x, y, 0.98)) {
    pixelRod(faces, [a, b, sill], [a, b, roof], 0.078, { tone: 0.77, edge: true }, 6);
  }
  pixelPrism(faces, lighthouseRing(x, y, 1.22), roof - 0.06, 0.16, { tone: 0.76 });
  pixelCone(faces, [x, y, roof + 0.1], 1.21, 0.56, { tone: 0.53 }, 8);
  pixelRod(faces, [x, y, roof + 0.52], [x, y, roof + 0.80], 0.074, { tone: 0.68, edge: true }, 6);
  const lens: PixelPoint = [x, y, sill + 0.54];
  pixelRod(faces, [x, y, sill], [x, y, lens[2]], 0.13, { tone: 0.6 }, 6);
  return { faces, lens };
}

function lighthouseClip(subject: LightXY[]): LightXY[] {
  let points = subject;
  for (let i = 0; i < lighthouseSea.length && points.length; i++) {
    const a = lighthouseSea[i]!;
    const b = lighthouseSea[(i + 1) % lighthouseSea.length]!;
    const signed = (p: LightXY): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const clipped: LightXY[] = [];
    for (let j = 0; j < points.length; j++) {
      const p = points[j]!;
      const q = points[(j + 1) % points.length]!;
      const u = signed(p);
      const v = signed(q);
      if (u >= 0) clipped.push(p);
      if ((u < 0) !== (v < 0)) {
        const t = u / (u - v);
        clipped.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    points = clipped;
  }
  return points;
}

function lighthouseSweep(out: PixelFace[], lens: PixelPoint, angle: number, width: number): void {
  const [x, y, z] = lens;
  const forward = (distance: number, fan = 0): LightXY => [x + distance * Math.cos(angle + fan), y + distance * Math.sin(angle + fan)];
  const lensPoint = (front: number, side: number, up: number): PixelPoint =>
    [x + front * Math.cos(angle) - side * Math.sin(angle), y + front * Math.sin(angle) + side * Math.cos(angle), z + up];
  pixelRod(out, lensPoint(0.13, 0, 0), lensPoint(0.97, 0, 0), 0.285, { ink: "accent", tone: 0.79 }, 8);
  const aperture = lensPoint(1.03, 0, 0);
  const endLeft = forward(5.25, -width * 0.28);
  const endRight = forward(5.25, width * 0.28);
  out.push({ points: [aperture, [...endLeft, lighthouseWater + 0.055], [...endRight, lighthouseWater + 0.055]], ink: "accent", tone: 0.15 });
  for (const [from, to, tone] of [[3.6, 7.1, 0.49], [7.1, 10.4, 0.43], [10.4, 15.9, 0.35]] as const) {
    const footprint = lighthouseClip([forward(from, -width), forward(to, -width), forward(to, width), forward(from, width)]);
    if (footprint.length > 2) out.push({ points: footprint.map(([a, b]) => [a, b, lighthouseWater + 0.028]), ink: "accent", tone });
  }
}

export const mount: Mount<LighthouseCutawayProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const renderer = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let site = lighthouseBuild(props.site);
  function resize(): void {
    const { canvas, cssWidth, cssHeight } = surface;
    const scale = Math.max(3, Math.ceil(cssWidth / 352), Math.ceil(cssHeight / 278));
    canvas.width = Math.max(1, Math.floor(cssWidth / scale));
    canvas.height = Math.max(1, Math.floor(cssHeight / scale));
    Object.assign(canvas.style, {
      width: `${canvas.width * scale}px`, height: `${canvas.height * scale}px`,
      left: `${Math.floor((cssWidth - canvas.width * scale) / 2)}px`, top: `${Math.floor((cssHeight - canvas.height * scale) / 2)}px`,
      right: "auto", bottom: "auto",
    });
  }
  function frame(ms: number): void {
    if (!alive) return;
    const speed = Number.isFinite(props.sweepSeconds) ? Math.max(6, Math.min(16, props.sweepSeconds)) : 10;
    const width = Number.isFinite(props.spread) ? Math.max(6, Math.min(18, props.spread)) : 11;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const heading = 0.46 + 0.60 * Math.sin(2 * Math.PI * (ms / (speed * 1000) + (seed - 1) * 0.005));
    const moving: PixelFace[] = [];
    lighthouseSweep(moving, site.lens, heading, width * Math.PI / 180);
    renderer.draw(site.faces, moving, palette.colors, lighthouseView);
    attrs.set("data-pica-ready", "true");
  }
  resize();
  const loop = createLoop({ el: host, fps: 12, paused: props.paused, time: props.time, still: 6800, frame });
  return {
    update(next) {
      if (!alive) return;
      const old = props;
      props = { ...props, ...next };
      if (props.site !== old.site) site = lighthouseBuild(props.site);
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
