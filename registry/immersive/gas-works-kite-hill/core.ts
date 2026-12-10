import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface GasWorksKiteHillProps extends MotionProps {
  /** Hilltop, sloping shore or brick court layout. */
  layout: "hill" | "shore" | "court";
  /** Half span of the kite in scene units. */
  kiteSize: number;
  /** Strength of the wind across the kite and tail. */
  gust: number;
}

export const defaults: GasWorksKiteHillProps = {
  layout: "hill", kiteSize: 7, gust: 0.65, paused: false, time: null, seed: 1,
};

interface KiteHillTerrain {
  faces: PixelFace[];
  grip: PixelPoint;
  kite: PixelPoint;
}

const kiteHillView: PixelView = { bounds: [[-40, -34, -5], [40, 35, 50]], ground: 0 };

function kiteHillPark(layout: GasWorksKiteHillProps["layout"]): KiteHillTerrain {
  const faces: PixelFace[] = [];
  const shore = layout === "shore";
  const court = layout === "court";
  const hx = shore ? 13 : court ? 15 : 8;
  const hy = shore ? 7 : court ? 2 : -1;
  const crest = shore ? 4 : court ? 2 : 7;
  const soil = (x: number, y: number, z: number, span: number, depth: number): PixelPoint[] =>
    [[-1, -0.35], [-0.68, -0.95], [0.18, -1], [0.9, -0.54], [1, 0.35], [0.59, 0.89], [-0.42, 1], [-0.87, 0.65]]
      .map(([u, v]): PixelPoint => [x + u! * span, y + v! * depth, z]);
  const plate = [[-38, -18], [-28, -29], [21, -29], [37, -14], [37, 20], [27, 33], [-18, 31], [-38, 16]] as const;
  pixelPrism(faces, plate, -4, 2.7, { tone: 0.18 });
  const land = shore
    ? [[-38, -18], [-28, -29], [21, -29], [37, -14], [37, 13], [12, 19], [-24, 11], [-38, 3]] as const
    : [[-38, -18], [-28, -29], [21, -29], [37, -14], [37, 14], [21, 22], [-24, 17], [-38, 10]] as const;
  pixelPrism(faces, land, -1.3, 1.3, { tone: 0.32 });
  const water = plate.map(([x, y]): PixelPoint => [x, y, -1.29]);
  faces.push({ points: water, tone: 0.15 });
  for (const [x, y, span] of [[-18, 23, 8], [-11, 27, 12], [8, 26, 8], [22, 26, 7], [-31, 15, 7]]) {
    const a = x!, b = y!, w = span!;
    faces.push({ points: [[a, b, -1.25], [a + w, b, -1.25], [a + w - 1, b + 0.55, -1.25], [a, b + 0.55, -1.25]], tone: 0.3 });
  }

  if (court) {
    pixelBox(faces, [3, -11, 0], [29, 24, crest], { tone: 0.37 });
    pixelBox(faces, [3, 13, 0], [29, 2.4, 1], { tone: 0.38 });
    pixelBox(faces, [4, 10, crest], [26, 1.8, 0.26], { tone: 0.57 });
  } else {
    const base = soil(hx, hy, 0.09, shore ? 22 : 20, shore ? 12 : 16);
    const top = soil(hx - 1, hy, crest, shore ? 7 : 9, shore ? 5 : 8);
    faces.push({ points: top, tone: 0.36 });
    for (let i = 0; i < base.length; i++) {
      const j = (i + 1) % base.length;
      const tone = (i % 4 === 0 ? 0.35 : 0.26) + (shore ? 0.03 : 0);
      faces.push({ points: [base[i]!, base[j]!, top[j]!], tone });
      faces.push({ points: [base[i]!, top[j]!, top[i]!], tone: tone + 0.035 });
    }
  }

  const buildingY = shore ? -14 : -6;
  const foundations = court ? 1.25 : 0.7;
  pixelBox(faces, [-35, buildingY - 12, 0], [27, 20, foundations], { tone: 0.44 });
  for (const [x, y, radius, height] of [[-27, buildingY, 4.2, 12.8], [-17, buildingY - 5, 3.35, 9.2]]) {
    const tall: PixelPoint = [x!, y!, height! + foundations];
    pixelRod(faces, [x!, y!, foundations], tall, radius!, { tone: 0.49 }, 10);
    pixelRod(faces, [x!, y!, tall[2] - 1.1], [x!, y!, tall[2] - 0.68], radius! + 0.16, { tone: 0.63 }, 10);
    pixelRod(faces, tall, [x!, y!, tall[2] + 2.5], radius! * 0.26, { tone: 0.65 }, 6);
  }
  const pipeY = buildingY + 4;
  pixelRod(faces, [-33, pipeY, 6], [-10, pipeY, 6], 1.5, { tone: 0.65 }, 8);
  for (const x of [-32, -25, -18, -11]) {
    pixelBox(faces, [x - 0.38, pipeY - 0.45, foundations], [0.76, 0.9, 4.6], { tone: 0.55 });
  }
  const trussY = buildingY + 6;
  pixelRod(faces, [-32, trussY, 4.5], [-11, trussY, 4.5], 0.34, { tone: 0.56 }, 6);
  for (let i = 0; i < 4; i++) {
    const x = -32 + i * 5.25;
    pixelRod(faces, [x, trussY, 4.5], [x + 2.625, trussY, 7.5], 0.28, { tone: 0.58 }, 6);
    pixelRod(faces, [x + 2.625, trussY, 7.5], [x + 5.25, trussY, 4.5], 0.28, { tone: 0.58 }, 6);
  }
  pixelBox(faces, [-2, -15, 0], [4, 11, 0.11], { tone: 0.42 });

  const fx = hx - (court ? 1 : 0);
  const fy = hy - 1;
  const grip: PixelPoint = [fx + 1.65, fy - 1.25, crest + 4.5];
  const personTone = { tone: 0.7 };
  pixelRod(faces, [fx - 0.35, fy + 0.38, crest], [fx, fy, crest + 2.4], 0.39, personTone, 6);
  pixelRod(faces, [fx + 0.9, fy - 0.32, crest], [fx, fy, crest + 2.4], 0.37, personTone, 6);
  pixelRod(faces, [fx, fy, crest + 2.3], [fx, fy, crest + 4.05], 0.82, personTone, 6);
  pixelRod(faces, [fx, fy, crest + 4.18], [fx, fy, crest + 5.35], 0.56, { tone: 0.86 }, 6);
  pixelRod(faces, [fx + 0.37, fy - 0.2, crest + 3.85], grip, 0.31, personTone, 6);

  return { faces, grip, kite: [shore ? 27 : court ? 24 : 22, shore ? -11 : -13, shore ? 33 : court ? 31 : 36] };
}

function kiteHillFlight(park: KiteHillTerrain, props: GasWorksKiteHillProps, time: number): PixelFace[] {
  const faces: PixelFace[] = [];
  const gust = Math.max(0.15, Math.min(1, props.gust));
  const size = Math.max(5, Math.min(8, props.kiteSize));
  const phase = time / 2250 + (props.seed % 29) * 0.14 + 0.3;
  const sway = Math.sin(phase);
  const [x, y, z] = park.kite;
  const roll = Math.sin(phase - 0.25) * gust * 0.3 + 0.11;
  const tilt = Math.cos(phase) * gust * 0.28;
  const transform = (u: number, v: number, depth = 0): PixelPoint => {
    const span = u * Math.cos(roll) - v * Math.sin(roll) + sway * gust * 3.5;
    const rise = u * Math.sin(roll) + v * Math.cos(roll);
    const forward = depth + v * tilt + Math.cos(phase) * gust * 2.1;
    return [x + (span + forward) * Math.SQRT1_2, y + (forward - span) * Math.SQRT1_2, z + rise + Math.sin(phase * 2) * gust * 1.45];
  };
  const top = transform(0, size * 0.82);
  const left = transform(-size * 1.03, size * 0.11);
  const right = transform(size * 1.03, size * 0.11);
  const tip = transform(0, -size * 1.52);
  const bridle = transform(0, size * 0.11, 1.05);
  const accent = "accent" as const;
  faces.push(
    { points: [top, left, bridle], ink: accent, tone: 0.94 },
    { points: [left, tip, bridle], ink: accent, tone: 0.94 },
    { points: [top, bridle, right], ink: accent, tone: 0.63 },
    { points: [bridle, tip, right], ink: accent, tone: 0.63 },
  );
  const spine = transform(0, size * 0.11, 1.17);
  const sparTop = transform(0, size * 0.82, 0.08);
  const sparTip = transform(0, -size * 1.52, 0.08);
  const offset = (point: PixelPoint, side: number): PixelPoint =>
    [point[0] + side * Math.SQRT1_2, point[1] - side * Math.SQRT1_2, point[2]];
  faces.push(
    { points: [sparTop, offset(spine, -0.32), offset(spine, 0.32)], tone: 0.43 },
    { points: [offset(spine, -0.32), sparTip, offset(spine, 0.32)], tone: 0.43 },
  );

  // One ribbon follows the bowed tether. Its endpoint pairs meet at the grip and bridle.
  const line: PixelPoint[] = [park.grip];
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const bow = 4 * t * (1 - t) * (2.25 + 1.2 * sway * gust);
    line.push([
      park.grip[0] + (bridle[0] - park.grip[0]) * t - bow * Math.SQRT1_2,
      park.grip[1] + (bridle[1] - park.grip[1]) * t + bow * Math.SQRT1_2,
      park.grip[2] + (bridle[2] - park.grip[2]) * t - 1.1 * t * (1 - t),
    ]);
  }
  line.push(bridle);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1]!;
    const b = line[i]!;
    faces.push({
      points: [offset(a, -0.12), offset(a, 0.12), offset(b, 0.12), offset(b, -0.12)],
      tone: 0.54,
      edge: true,
    });
  }

  let before = tip;
  let beforeWidth = 0.33;
  for (let i = 1; i <= 4; i++) {
    const distance = i / 4;
    const flex = Math.sin(phase - distance * 1.8) * gust * distance * 2.8;
    const next = transform(distance * 8.6 + flex, -size * 1.52 - distance * 8.2, -0.45 - distance * 1.85);
    const width = i === 4 ? 0.15 : i === 2 ? 0.34 : 0.73;
    const a: PixelPoint = [before[0] - beforeWidth, before[1] + beforeWidth, before[2]];
    const b: PixelPoint = [before[0] + beforeWidth, before[1] - beforeWidth, before[2]];
    const c: PixelPoint = [next[0] + width, next[1] - width, next[2]];
    const d: PixelPoint = [next[0] - width, next[1] + width, next[2]];
    faces.push({ points: [a, b, c, d], ink: accent, tone: i > 2 ? 0.63 : 0.90 });
    before = next;
    beforeWidth = width;
  }
  return faces;
}

export const mount: Mount<GasWorksKiteHillProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let park = kiteHillPark(props.layout);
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
    const step = Math.max(3, Math.ceil(cssWidth / 335), Math.ceil(cssHeight / 280));
    canvas.width = Math.max(1, Math.floor(cssWidth / step));
    canvas.height = Math.max(1, Math.floor(cssHeight / step));
    canvas.style.width = `${canvas.width * step}px`;
    canvas.style.height = `${canvas.height * step}px`;
    canvas.style.left = `${Math.floor((cssWidth - canvas.width * step) / 2)}px`;
    canvas.style.top = `${Math.floor((cssHeight - canvas.height * step) / 2)}px`;
  }
  resize();
  const loop = createLoop({
    el: host, fps: 12, paused: props.paused, time: props.time, still: 1200,
    frame(time) {
      scene.draw(park.faces, kiteHillFlight(park, props, time), palette.colors, kiteHillView);
      attrs.set("data-pica-ready", "true");
    },
  });
  redraw = () => loop.redraw();
  let destroyed = false;
  return {
    update(next) {
      const before = props;
      props = { ...props, ...next };
      if (before.layout !== props.layout) park = kiteHillPark(props.layout);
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
