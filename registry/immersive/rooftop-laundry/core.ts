import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface RooftopLaundryProps extends MotionProps {
  /** Arrangement of the building, parapet and laundry lines. */
  layout: "terrace" | "yard" | "twin";
  /** Length of the two sheets relative to the height of the poles. */
  clothLength: number;
  /** How far the bottom of each sheet lifts in the wind. */
  gust: number;
}

export const defaults: RooftopLaundryProps = {
  layout: "terrace", clothLength: 1, gust: 0.7, paused: false, time: null, seed: 1,
};

const laundryView: PixelView = { bounds: [[-9.65, -6.2, -0.9], [9.65, 5.9, 5.82]], yaw: 39, elevation: 32 };
const laundryDeck = 1.08;
type LaundryLine = { start: PixelPoint; end: PixelPoint };
type LaundryCloth = { line: LaundryLine; from: number; to: number; length: number; accent: boolean; towel?: boolean };
type LaundryRoof = { faces: PixelFace[]; cloth: LaundryCloth[] };

function laundryAnchor(line: LaundryLine, t: number): PixelPoint {
  const [x, y, z] = line.start;
  const [u, v, w] = line.end;
  return [x + (u - x) * t, y + (v - y) * t, z + (w - z) * t - 0.20 * 4 * t * (1 - t)];
}

function laundryBuild(layout: RooftopLaundryProps["layout"]): LaundryRoof {
  const faces: PixelFace[] = [];
  const cloth: LaundryCloth[] = [];
  const yard = layout === "yard";
  const twin = layout === "twin";
  const half = yard ? 8.15 : 9.15;
  const back = yard ? -3.39 : -5.05;
  const front = yard ? 3.12 : 4.89;
  const roof: readonly (readonly [number, number])[] = [
    [-half, back + 0.75], [-half + 0.74, back], [half - 0.68, back], [half, back + 0.7],
    [half, front - 0.75], [half - 0.73, front], [-half + 0.71, front], [-half, front - 0.73],
  ];
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, tone: number) =>
    pixelBox(faces, [x, y, z], [w, d, h], { tone });

  pixelPrism(faces, roof, -0.86, 1.78, { tone: 0.41 });
  pixelPrism(faces, roof, 0.92, 0.16, { tone: 0.53 });
  // The parapet is lower on the cutaway side where the laundry is viewed.
  box(-half + 0.78, back + 0.05, laundryDeck, half * 2 - 1.57, 0.47, 1.05, 0.58);
  box(-half + 0.1, back + 0.79, laundryDeck, 0.46, front - back - 1.54, 0.84, 0.59);
  box(half - 0.56, back + 0.75, laundryDeck, 0.46, front - back - 1.54, 0.79, 0.55);
  box(-half + 0.72, front - 0.53, laundryDeck, half * 2 - 1.44, 0.45, 0.48, 0.61);
  box(-half + 0.74, front - 0.55, laundryDeck + 0.48, half * 2 - 1.48, 0.49, 0.08, 0.72);

  const headX = yard ? 3.97 : twin ? -6.61 : -7.93;
  const headY = yard ? back + 0.56 : back + 0.67;
  const headW = yard ? 3.35 : 3.55;
  const headD = yard ? 1.88 : 2.35;
  const base = laundryDeck;
  const eaves = twin ? 3.96 : 3.61;
  box(headX, headY, base, headW, headD, eaves - base, 0.47);
  box(headX - 0.18, headY - 0.16, eaves, headW + 0.36, headD + 0.33, 0.28, 0.7);
  box(headX + 0.45, headY + 0.4, eaves + 0.28, 0.55, 0.51, 0.42, 0.49);
  const doorY = headY + headD + 0.014;
  faces.push({ points: [[headX + 0.96, doorY, 1.18], [headX + 2.12, doorY, 1.18],
    [headX + 2.12, doorY, 3.19], [headX + 0.96, doorY, 3.19]], tone: 0.19, edge: true });
  box(headX + 0.77, doorY, base, 1.54, 0.68, 0.19, 0.56);
  box(headX + 0.59, doorY + 0.64, base, 1.9, 0.43, 0.1, 0.5);

  const line = (x: number, y: number, end: number, ey: number, height: number): LaundryLine => {
    for (const [u, v] of [[x, y], [end, ey]]) {
      box(u! - 0.28, v! - 0.28, base, 0.56, 0.56, 0.22, 0.52);
      pixelRod(faces, [u!, v!, base + 0.12], [u!, v!, height + 0.32], 0.108, { tone: 0.83, edge: true }, 6);
    }
    const path: LaundryLine = { start: [x, y, height], end: [end, ey, height] };
    for (let i = 0; i < 12; i++) {
      const a = laundryAnchor(path, i / 12);
      const b = laundryAnchor(path, (i + 1) / 12);
      const offset = (p: PixelPoint): PixelPoint => [p[0], p[1], p[2] + 0.014];
      faces.push({ points: [a, b, offset(b), offset(a)], tone: 0.68, edge: true });
    }
    return path;
  };
  const hang = (path: LaundryLine, from: number, to: number, length: number, accent: boolean, towel = false) => {
    cloth.push({ line: path, from, to, length, accent, towel });
    for (const s of towel ? [0.18, 0.82] : [0.065, 0.935]) {
      const [x, y, z] = laundryAnchor(path, from + (to - from) * s);
      box(x - 0.11, y - 0.075, z - 0.08, 0.22, 0.15, 0.27, 0.78);
    }
  };
  if (twin) {
    box(0.62, back + 0.52, base, 7.66, 2.43, 0.21, 0.5);
    box(0.83, back + 2.95, base, 7.24, 0.48, 0.1, 0.49);
    const near = line(-7.17, 1.78, 6.78, 1.78, 4.36);
    const far = line(-2.41, -2.37, 7.16, -2.37, 5.07);
    hang(near, 0.11, 0.55, 2.26, true);
    hang(far, 0.33, 0.86, 1.91, false);
    hang(near, 0.71, 0.9, 1.17, false, true);
  } else {
    const path = line(yard ? -7.32 : -6.54, yard ? -0.3 : 0.87, 7.1, yard ? 0.84 : 0.87, yard ? 4.65 : 4.5);
    hang(path, 0.095, 0.465, 2.36, true);
    hang(path, 0.51, 0.75, 1.89, false);
    hang(path, 0.803, 0.945, 1.31, false, true);
  }

  // Rooftop gutter seams and one slatted service box establish the scale.
  for (const x of [yard ? -6.6 : -7.4, -3.0, 1.7, 6.1]) {
    box(x, front - 1.38, laundryDeck, 0.045, 0.77, 0.018, 0.36);
  }
  const chestX = yard ? -7.22 : 6.57;
  const chestY = yard ? -2.53 : -3.92;
  box(chestX, chestY, base, 1.46, 1.12, 0.65, 0.48);
  box(chestX - 0.055, chestY - 0.052, base + 0.65, 1.57, 1.23, 0.13, 0.72);
  return { faces, cloth };
}

function laundryDrape(out: PixelFace[], item: LaundryCloth, time: number, gust: number, length: number, index: number): void {
  const rows = 4;
  const cols = item.towel ? 5 : 7;
  const points: PixelPoint[][] = [];
  for (let row = 0; row <= rows; row++) {
    const depth = row / rows;
    const skirt = depth * depth;
    points.push(Array.from({ length: cols + 1 }, (_, col): PixelPoint => {
      const s = col / cols;
      const anchor = laundryAnchor(item.line, item.from + (item.to - item.from) * s);
      const wind = 0.49 + 0.32 * Math.sin(time - s * 2.7 - depth * 1.15 + index * 0.74);
      const folds = Math.sin(s * 13.1 - depth * 3.9 - time * 1.16 + index * 0.82);
      const flex = (wind * skirt * 1.79 + folds * depth * 0.25) * gust;
      const lift = 1 - skirt * (0.12 + gust * wind * 0.42);
      const notch = item.towel ? Math.max(0, 0.25 - Math.abs(s - 0.5)) * 0.82 * skirt : 0;
      return [anchor[0] + skirt * gust * (0.21 * folds + 0.44 * wind), anchor[1] + flex,
        anchor[2] - item.length * length * depth * lift + notch];
    }));
  }
  const paint = item.accent ? "accent" : "fg";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const a = points[row]![col]!;
      const b = points[row]![col + 1]!;
      const c = points[row + 1]![col + 1]!;
      const d = points[row + 1]![col]!;
      const fold = 0.06 * Math.cos(col * 0.87 + row * 0.48 - time + index);
      const tone = (item.accent ? 0.84 : item.towel ? 0.5 : 0.54) + fold - (row === rows - 1 ? 0.06 : 0);
      out.push({ points: [a, b, c], ink: paint, tone }, { points: [a, c, d], ink: paint, tone });
    }
  }
}

export const mount: Mount<RooftopLaundryProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("aria-label", null);
  attributes.set("role", null);
  let alive = true;
  const surface = createCanvas(host, { autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); loop.redraw(); } });
  const renderer = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => loop.redraw());
  let roof = laundryBuild(props.layout);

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

  function frame(time: number): void {
    if (!alive) return;
    const length = Number.isFinite(props.clothLength) ? Math.max(0.75, Math.min(1.18, props.clothLength)) : 1;
    const gust = Number.isFinite(props.gust) ? Math.max(0.25, Math.min(1, props.gust)) : 0.7;
    const seed = Number.isFinite(props.seed) ? Math.max(1, Math.min(99, props.seed)) : 1;
    const phase = time * 0.00115 + (seed - 1) * 0.17 + 0.4;
    const moving: PixelFace[] = [];
    roof.cloth.forEach((item, index) => laundryDrape(moving, item, phase, gust, item.towel ? 1 : length, index));
    renderer.draw(roof.faces, moving, palette.colors, laundryView);
    attributes.set("data-pica-ready", "true");
  }

  resize();
  const loop = createLoop({ el: host, fps: 12, paused: props.paused, time: props.time, still: 1800, frame });
  return {
    update(next) {
      if (!alive) return;
      const old = props;
      props = { ...props, ...next };
      if (props.layout !== old.layout) roof = laundryBuild(props.layout);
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
