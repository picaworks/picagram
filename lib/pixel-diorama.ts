import type { createCanvas } from "./canvas";
import { hostAttributes } from "./host";
import { createLoop } from "./loop";
import { watchPalette } from "./palette";
import { createPixelScene, pixelBox, pixelCone, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "./pixel-scene";
import type { MotionProps, Mount } from "./types";

/** Convex scenery primitives, collected once for the set or once per moving frame. */
export class DioramaModel {
  readonly faces: PixelFace[] = [];

  box(x: number, y: number, z: number, width: number, depth: number, height: number, tone: number, accent = false): void {
    pixelBox(this.faces, [x, y, z], [width, depth, height], { tone, ink: accent ? "accent" : "fg" });
  }

  face(points: PixelPoint[], tone: number, accent = false): void {
    this.faces.push({ points, tone, ink: accent ? "accent" : "fg" });
  }

  prism(footprint: readonly (readonly [number, number])[], z: number, height: number, tone: number, accent = false): void {
    pixelPrism(this.faces, footprint, z, height, { tone, ink: accent ? "accent" : "fg" });
  }

  rod(from: PixelPoint, to: PixelPoint, radius: number, tone: number, accent = false, sides = 6): void {
    pixelRod(this.faces, from, to, radius, { tone, ink: accent ? "accent" : "fg" }, sides);
  }

  cone(x: number, y: number, z: number, radius: number, height: number, tone: number): void {
    pixelCone(this.faces, [x,y,z], radius, height, { tone }, 8);
  }

  /** A clipped rectangular plot, with the rim just below world ground. */
  plot(width: number, depth: number, thickness: number, tone: number, bevel = 0.65): void {
    const x = width / 2, y = depth / 2, b = bevel;
    this.prism([[-x+b,-y],[x-b,-y],[x,-y+b],[x,y-b],[x-b,y],[-x+b,y],[-x,y-b],[-x,-y+b]], -thickness, thickness, tone);
  }
}

interface DioramaSettings extends MotionProps {
  layout: string;
  speed: number;
}

export function mountPixelDiorama<P extends DioramaSettings>(
  canvasFactory: typeof createCanvas,
  defaults: P,
  view: PixelView,
  build: (model: DioramaModel, layout: P["layout"]) => void,
  animate: (model: DioramaModel, layout: P["layout"], seconds: number) => void,
): Mount<P> {
  return (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    const attributes = hostAttributes(host);
    attributes.set("aria-hidden", "true");
    attributes.set("aria-label", null);
    attributes.set("role", null);
    const surface = canvasFactory(host, {
      autoSize: false, css: "image-rendering:pixelated",
      onResize: () => { resize(); loop.redraw(); },
    });
    const renderer = createPixelScene(surface.canvas);
    const palette = watchPalette(host, () => loop.redraw());
    let scenery = new DioramaModel();
    build(scenery, props.layout);
    let alive = true;

    function resize(): void {
      const { canvas, cssWidth, cssHeight } = surface;
      const pixel = Math.max(2, Math.ceil(cssWidth / 324), Math.ceil(cssHeight / 240));
      canvas.width = Math.max(1, Math.floor(cssWidth / pixel));
      canvas.height = Math.max(1, Math.floor(cssHeight / pixel));
      Object.assign(canvas.style, {
        width: `${canvas.width * pixel}px`, height: `${canvas.height * pixel}px`,
        left: `${Math.floor((cssWidth - canvas.width * pixel) / 2)}px`,
        top: `${Math.floor((cssHeight - canvas.height * pixel) / 2)}px`, right: "auto", bottom: "auto",
      });
    }

    function draw(ms: number): void {
      if (!alive) return;
      const moving = new DioramaModel();
      const speed = Number.isFinite(props.speed) ? Math.min(1.8, Math.max(0.4, props.speed)) : 1;
      const seedOffset = Number.isFinite(props.seed) ? (props.seed - 1) % 99 * 0.17 : 0;
      animate(moving, props.layout, ms * speed / 1000 + seedOffset);
      renderer.draw(scenery.faces, moving.faces, palette.colors, view);
      attributes.set("data-pica-ready", "true");
    }
    resize();
    const loop = createLoop({ el: host, fps: 12, still: 1200, paused: props.paused, time: props.time, frame: draw });
    return {
      update(next) {
        if (!alive) return;
        const prior = props.layout;
        props = { ...props, ...next };
        if (props.layout !== prior) {
          scenery = new DioramaModel();
          build(scenery, props.layout);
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
        attributes.restore();
      },
    };
  };
}
