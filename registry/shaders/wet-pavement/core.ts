import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount, MotionProps } from "../../../lib/types";

export interface WetPavementProps extends MotionProps {
  /** The road markings and the shape of the area that collects water. */
  layout: "curb" | "crosswalk" | "shoulder";
  /** The distance the wet area reaches into the road, from 0.35 to 0.85. */
  wetReach: number;
  /** The pace of the passing reflection, from 0.25 to 1.6. */
  speed: number;
}

export const defaults: WetPavementProps = {
  layout: "curb",
  wetReach: 0.70,
  speed: 0.85,
  paused: false,
  time: null,
  seed: 1,
};

const WET_PAVEMENT_FRAGMENT = `${DITHER}${TONE}
  uniform float u_layout;
  uniform float u_wetReach;
  uniform float u_speed;

  float wetPavShape(vec2 p) {
    vec2 a = abs(p);
    return max(max(a.x - 1.15, a.y - 0.65), (a.x + a.y - 1.68) * 0.71);
  }

  float wetPavBox(vec2 p, vec2 extent) {
    vec2 a = abs(p) - extent;
    return max(a.x, a.y);
  }

  float wetPavMask(float edge, float pixel) {
    return 1.0 - smoothstep(-pixel, pixel, edge);
  }

  float wetPavMargin(vec2 p) {
    float tooth = 0.016 * sin(35.0 * p.y + 0.5) + 0.026 * cos(13.0 * p.x + 17.0 * p.y);
    float inset;
    if (u_layout < 0.5) {
      inset = (-0.92 + 1.12 * u_wetReach + 0.07 * sin(8.3 * p.y)) - p.x;
      float island = length((p - vec2(-0.34, 0.28)) * vec2(1.38, 1.95)) - 0.26;
      inset = min(inset, island + 0.016 * sin(p.x * 27.0));
    } else if (u_layout < 1.5) {
      inset = (-0.61 + 0.83 * u_wetReach - 0.25 * p.x + 0.070 * cos(5.6 * p.x)) - p.y;
      float island = length((p - vec2(-0.64, -0.20)) * vec2(1.7, 1.9)) - 0.27;
      inset = min(inset, island);
    } else {
      inset = p.x - (1.03 - 1.31 * u_wetReach + 0.25 * p.y + 0.10 * cos(6.4 * p.y));
      float island = length((p - vec2(0.59, -0.26)) * vec2(1.36, 2.10)) - 0.29;
      inset = min(inset, island);
    }
    return inset + tooth;
  }

  void main() {
    float zoom = min(u_resolution.x / 2.93, u_resolution.y / 1.90);
    vec2 view = (gl_FragCoord.xy - 0.5 * u_resolution) / zoom;
    vec2 p = vec2(view.x + 0.29 * view.y, view.y * 1.19 + 0.042);
    float pixel = 0.85 / zoom;
    float edge = wetPavShape(p);
    float face = wetPavMask(edge, pixel);
    float side = wetPavMask(wetPavShape(p + vec2(-0.026, 0.086)), pixel);
    if (max(face, side) < 0.001) {
      pica_color = pica_tone(0.0, u_fg, 19.0);
      return;
    }

    float footing = 0.26 + 0.07 * sin(p.x * 1.8);
    float stone = pica_random(floor(p * vec2(122.0, 81.0)));
    float grit = pica_random(floor(p * vec2(218.0, 163.0)) + 76.0);
    float dryTone = 0.218 + 0.050 * stone + 0.025 * grit;
    float wetTone = 0.118 + 0.035 * stone;
    float margin = wetPavMargin(p);
    float wet = smoothstep(-pixel, 0.042 + pixel, margin);
    float wetRim = wetPavMask(abs(margin - 0.009) - 0.010, pixel * 0.85);
    float road = mix(dryTone, wetTone, wet) + 0.087 * wetRim;

    float offset = u_layout > 1.5 ? 0.43 : 0.25;
    float phase = fract(offset + u_time * u_speed / 11.9);
    float light = mix(-1.87, 1.83, phase);
    float alley = p.x - light - 0.47 * p.y;
    float beam = 1.0 - smoothstep(0.038, 0.31, abs(alley));
    float core = 1.0 - smoothstep(0.016, 0.076, abs(alley + 0.026));
    float elongated = 1.0 - smoothstep(0.28, 0.76, abs(p.y + 0.02));
    float dryBreak = smoothstep(0.08, 0.42, pica_random(vec2(floor(p.y * 49.0), floor(p.x * 14.0) + 52.0)));
    float roughFilm = 0.37 + 0.29 * grit + 0.34 * dryBreak;
    road += wet * elongated * roughFilm * (beam * 0.43 + core * 0.27);

    if (u_layout < 0.5) {
      // The curb's straight crown and lower gutter stay dry.
      float curb = wetPavMask(wetPavBox(p - vec2(-1.014, 0.005), vec2(0.105, 0.64)), pixel);
      float gutter = wetPavMask(abs(p.x + 0.887) - 0.019, pixel);
      float join = wetPavMask(abs(fract((p.y + 0.66) * 3.54) - 0.5) * 0.27 - 0.006, pixel);
      road = mix(road + gutter * 0.175, 0.50 + 0.032 * grit - 0.20 * join, curb);
    } else if (u_layout < 1.5) {
      float stripes = 1.0;
      for (int i = 0; i < 3; i++) {
        vec2 center = vec2(-0.82 + 0.49 * float(i), 0.20);
        stripes = min(stripes, wetPavBox(p - center, vec2(0.117, 0.31)));
      }
      road = mix(road, 0.62 + 0.055 * grit, wetPavMask(stripes, pixel));
    } else {
      float paintEdge = abs(p.y - 0.40 + 0.18 * p.x) - 0.017;
      float paint = wetPavMask(max(paintEdge, abs(p.x) - 1.04), pixel);
      road = mix(road, 0.46 + 0.050 * grit, paint);
    }
    float outerRim = face * (1.0 - wetPavMask(edge + 0.018, pixel));
    pica_color = pica_tone(mix(side * footing, road + outerRim * 0.10, face), u_fg, 19.0);
  }
`;

function wetPavBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<WetPavementProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const drawing = layer(host, "under");
  const ink = (value: number): string => `color-mix(in srgb,${cssVar("fg")} ${value}%,transparent)`;

  function part(parent: HTMLElement, style: string): HTMLDivElement {
    const node = document.createElement("div");
    node.setAttribute("data-pica", "");
    node.style.cssText = style;
    parent.append(node);
    return node;
  }

  const still = part(drawing.el, `position:absolute;inset:0;display:none;pointer-events:none;background:${cssVar("bg")}`);
  const plate = part(still, `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) skewX(13deg);clip-path:polygon(6% 0,94% 0,100% 11%,100% 89%,94% 100%,6% 100%,0 89%,0 11%);background:${ink(27)}`);
  const wet = part(plate, `position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 4px,${ink(10)} 5px 7px),linear-gradient(115deg,transparent 23%,${ink(52)} 40%,${ink(16)} 45%,transparent 56%),${cssVar("bg")}`);
  const paint = part(plate, "position:absolute;inset:0");

  const uniforms = (): Record<string, number> => ({
    u_layout: props.layout === "crosswalk" ? 1 : props.layout === "shoulder" ? 2 : 0,
    u_wetReach: wetPavBound(props.wetReach, defaults.wetReach, 0.35, 0.85),
    u_speed: wetPavBound(props.speed, defaults.speed, 0.25, 1.6),
    u_seed: Math.round(wetPavBound(props.seed, defaults.seed, 1, 99)),
  });

  function syncStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.93, host.clientHeight / 1.90);
    plate.style.width = 2.30 * scale + "px";
    plate.style.height = 1.12 * scale + "px";
    const reach = 19 + 39 * wetPavBound(props.wetReach, defaults.wetReach, 0.35, 0.85);
    if (props.layout === "crosswalk") {
      wet.style.clipPath = `polygon(0 83%,38% ${100 - reach / 2}%,56% ${100 - reach}%,100% ${88 - reach}%,100% 100%,0 100%)`;
      const line = `linear-gradient(${ink(58)},${ink(58)})`;
      paint.style.background = [`${line} 9% 21% / 9% 48% no-repeat`, `${line} 31% 21% / 9% 48% no-repeat`,
        `${line} 53% 21% / 9% 48% no-repeat`].join(",");
    } else if (props.layout === "shoulder") {
      wet.style.clipPath = `polygon(100% 0,${107 - reach}% 0,${97 - reach}% 31%,${90 - reach}% 62%,${102 - reach}% 100%,100% 100%)`;
      paint.style.background = `linear-gradient(168deg,transparent 25%,${ink(46)} 25% 27%,transparent 27%)`;
    } else {
      wet.style.clipPath = `polygon(0 0,${reach - 5}% 0,${reach - 9}% 24%,${reach}% 54%,${reach - 4}% 64%,${reach + 3}% 100%,0 100%)`;
      paint.style.background = `linear-gradient(90deg,${ink(57)} 0 8.5%,${ink(32)} 8.5% 10%,transparent 10%)`;
    }
  }

  const shader = createShader(drawing.el, {
    fragment: WET_PAVEMENT_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.85,
    onInvalidate: () => {
      if (!live || !loop) return;
      syncStill();
      loop.redraw();
    },
  });
  drawing.el.append(still);
  syncStill();
  loop = createLoop({
    el: host,
    fps: 22,
    paused: props.paused,
    time: props.time,
    still: 2220,
    frame(time) {
      shader.draw(time);
      attrs.set("data-pica-ready", "true");
    },
  });
  return {
    update(next) {
      if (!live) return;
      props = { ...props, ...next };
      for (const [name, value] of Object.entries(uniforms())) shader.set(name, value);
      syncStill();
      loop?.update({ paused: props.paused, time: props.time });
      loop?.redraw();
    },
    destroy() {
      if (!live) return;
      live = false;
      loop?.destroy();
      shader.destroy();
      drawing.remove();
      attrs.restore();
    },
  };
};
