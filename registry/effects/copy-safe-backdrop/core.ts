import { createCanvas } from "../../../lib/canvas";
import { hostAttributes, layer, scope } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { hashSeed } from "../../../lib/rng";
import type { Mount } from "../../../lib/types";

export interface CopySafeBackdropProps {
  /** Horizontal position of the space reserved for content. */
  copyZone: "left" | "center" | "right";
  /** Fraction of the host width protected from all drawing. */
  protectedWidth: number;
  /** Speed of the printed light moving along the band. */
  speed: number;
  /** Pause motion at the current frame. */
  paused: boolean;
  /** Draw at a fixed time in milliseconds when supplied. */
  time: number | null;
  /** Seed for the printed dot grain. */
  seed: number;
}

export const defaults: CopySafeBackdropProps = {
  copyZone: "left",
  protectedWidth: 0.62,
  speed: 0.7,
  paused: false,
  time: null,
  seed: 43,
};

function backdropSetting(value: number, initial: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : initial;
}

export const mount: Mount<CopySafeBackdropProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let destroyed = false;
  let lastZone = "";
  const attrs = hostAttributes(host);
  const backing = layer(host, "under");
  const sheet = scope(host);
  const surface = createCanvas(backing.el, {
    maxDpr: 1.5,
    maxPixels: 800000,
    onResize: () => loop.redraw(),
  });
  const ctx = surface.canvas.getContext("2d");
  const palette = watchPalette(host, () => loop.redraw());

  function draw(ms: number): void {
    if (destroyed) return;
    const w = surface.cssWidth;
    const h = surface.cssHeight;
    const portrait = w <= 480 || w < h * 0.9;
    const requested = backdropSetting(props.protectedWidth, defaults.protectedWidth, 0.48, 0.82);
    const protectedWidth = portrait ? Math.min(0.86, Math.max(0.72, requested + 0.1)) : requested;
    const zoneStart = props.copyZone === "center" ? (1 - protectedWidth) / 2
      : props.copyZone === "right" ? 1 - protectedWidth : 0;
    const zoneEnd = zoneStart + protectedWidth;
    const styleKey = `${zoneStart}/${zoneEnd}`;
    if (styleKey !== lastZone) {
      lastZone = styleKey;
      const s = sheet.selector;
      sheet.setRules(`
        ${s} > [data-backdrop-copy]{box-sizing:border-box;position:absolute;top:0;bottom:0;left:${100 * zoneStart}%;width:${100 * protectedWidth}%;display:grid;align-content:center;padding:clamp(.8rem,4vw,3rem);color:inherit}
        ${s} > [data-backdrop-copy] h2{max-width:11ch;margin:0 0 .42em;font-size:clamp(1.6rem,4.8vw,4rem);line-height:1.06;font-weight:530;letter-spacing:-.04em;text-wrap:balance}
        ${s} > [data-backdrop-copy] p{max-width:33ch;margin:0;line-height:1.55}
      `);
    }

    if (ctx) {
      ctx.setTransform(surface.dpr, 0, 0, surface.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const speed = backdropSetting(props.speed, defaults.speed, 0, 1.5);
      const phase = hashSeed(props.seed, 37) / 4294967295;
      const travel = ((0.24 + phase * 0.18 + ms * speed * 0.00019) % 1) * 1.7 - 0.35;
      const regions = [
        { origin: 0, width: w * zoneStart, direction: 1, weight: 0.75 },
        { origin: w, width: w * (1 - zoneEnd), direction: -1, weight: 1 },
      ];
      ctx.fillStyle = palette.colors.fg;
      for (const region of regions) {
        if (region.width < 1) continue;
        ctx.save();
        ctx.translate(region.origin, 0);
        ctx.scale(region.direction, 1);
        ctx.beginPath();
        ctx.rect(0, 0, region.width, h);
        ctx.clip();
        const step = Math.max(4, Math.min(8, Math.min(w, h) * 0.016));
        const gutter = Math.max(5, step * 1.3);
        const available = Math.max(1, region.width - gutter);
        const bandWeight = props.copyZone === "center" ? region.weight : 1;
        for (let row = 0, y = step / 2; y < h; row++, y += step) {
          const elevation = y / Math.max(1, h);
          const slope = (elevation - 0.5) * 0.58;
          const bend = 0.08 * Math.sin(elevation * Math.PI * 1.4);
          const insideEdge = available * (0.78 + slope + bend);
          const dimEdge = available * Math.max(0.06, 0.2 + slope);
          for (let column = 0, x = 0; x < insideEdge; column++, x += step) {
            const jitter = hashSeed(props.seed, row, column) / 4294967295;
            const screenX = x + (row % 2) * step * 0.5;
            if (screenX >= insideEdge) continue;
            const taper = Math.min(1, (insideEdge - screenX) / (2.2 * step));
            const band = Math.max(0, 1 - Math.abs(elevation + screenX / available * 0.38 - travel) * 3.8);
            const body = screenX > dimEdge ? 0.23 : 0.11;
            const edge = screenX > insideEdge - 1.5 * step ? 0.22 : 0;
            const tone = (body + edge + band * 0.35) * taper * bandWeight;
            if (jitter * 0.62 > tone) continue;
            const size = step * (0.22 + tone * 0.84);
            ctx.globalAlpha = Math.min(0.65, 0.25 + tone * 0.75);
            ctx.fillRect(screenX, y, size, size * 0.54);
          }
        }
        ctx.restore();
      }
    }
    attrs.set("data-pica-ready", "true");
  }

  const loop = createLoop({ el: host, fps: 18, paused: props.paused, time: props.time, still: 1400, frame: draw });
  return {
    update(next) {
      if (destroyed) return;
      props = { ...props, ...next };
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
      sheet.destroy();
      backing.remove();
      attrs.restore();
    },
  };
};
