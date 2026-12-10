import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface CapillaryInkProps extends MotionProps {
  /** Select the edge that feeds pigment into the paper. */
  placement: "margin" | "bottom" | "corner";
  /** Maximum width of the stain as a fraction of the distance from its source edge. */
  reach: number;
  /** Strength of the paper fibers and the roughness of the stain boundary. */
  tooth: number;
  /** Speed of the repeated advance and retreat, where zero holds a still frame. */
  speed: number;
}

export const defaults: CapillaryInkProps = {
  placement: "margin",
  reach: 0.27,
  tooth: 0.65,
  speed: 1,
  paused: false,
  time: null,
  seed: 1,
};

const CAPILLARY_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_placement;
  uniform float u_reach;
  uniform float u_tooth;
  uniform float u_speed;

  float capillaryProfile(float x, float salt) {
    float i = floor(x);
    float f = smoothstep(0.0, 1.0, fract(x));
    return mix(pica_random(vec2(i, salt)), pica_random(vec2(i + 1.0, salt)), f);
  }

  // Each lobe has a long wick and two smaller branches sharing the same wet body.
  // One width per row keeps every feature attached to its source edge.
  float capillaryDeposit(vec2 q, vec2 size, float salt, float stroke, float feed) {
    float row = q.y * 4.0;
    float cell = floor(row);
    float variation = pica_random(vec2(cell, salt + 3.0));
    float off = fract(row) - 0.5 - (variation - 0.5) * 0.09;
    float lobe = 1.0 - smoothstep(0.035, 0.44, abs(off));

    float primaryOffset = (pica_random(vec2(cell, salt + 9.0)) - 0.5) * 0.16;
    float primaryDist = abs(off - primaryOffset);
    float primary = 1.0 - smoothstep(0.012, 0.048 + 0.027 * variation, primaryDist);
    float lower = 1.0 - smoothstep(0.003, 0.025 + 0.009 * variation, abs(off + 0.19));
    float upper = 1.0 - smoothstep(0.005, 0.037 - 0.008 * variation, abs(off - 0.16));
    float shortTips = max(lower * (0.55 + 0.45 * variation), upper * (1.0 - 0.52 * variation));

    float tooth = capillaryProfile(q.y * 53.0, salt + 11.0) - 0.5;
    float fibers = capillaryProfile(q.y * size.y * 0.38, salt + 27.0);
    float width = u_reach * feed * clamp(
      0.37 + 0.20 * stroke + (0.15 + 0.04 * variation) * lobe
      + (0.15 + 0.093 * stroke) * (0.82 + 0.18 * variation) * primary
      + 0.10 * shortTips + u_tooth * (0.035 * tooth + 0.025 * (fibers - 0.5)),
      0.0, 1.0
    );
    float depth = (width - q.x) * size.x;
    float stain = smoothstep(0.0, 1.35, depth);
    float dilution = clamp(q.x / max(width, 0.01), 0.0, 1.0);
    float dryline = smoothstep(0.9, 2.2, depth) * (1.0 - smoothstep(2.2, 6.0, depth));
    float pulp = pica_random(floor(q * size * vec2(0.087, 0.46)) + vec2(salt, 31.0));
    float channels = (0.07 * primary + 0.038 * shortTips) * smoothstep(0.52, 0.88, dilution);
    float body = 0.42 - 0.19 * dilution + u_tooth * (0.08 * fibers + 0.035 * pulp);
    return stain * (body + channels + (0.066 + 0.07 * u_tooth) * dryline);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float stroke = u_speed == 0.0 ? 0.78 : 0.5 + 0.5 * sin(u_time * u_speed * 0.63 + 0.28);
    float ink;
    if (u_placement < 0.5) {
      ink = capillaryDeposit(uv, u_css_size, 13.0, stroke, 1.0);
    } else if (u_placement < 1.5) {
      ink = capillaryDeposit(uv.yx, u_css_size.yx, 41.0, stroke, 1.0);
    } else {
      float side = capillaryDeposit(uv, u_css_size, 13.0, stroke, 0.49 + 0.42 * uv.y);
      float foot = capillaryDeposit(uv.yx, u_css_size.yx, 41.0, 1.0 - stroke, 0.80 - 0.43 * uv.x);
      ink = max(side, foot);
    }
    pica_color = pica_tone(ink, u_fg, 12.0);
  }
`;

const capillaryFg = cssVar("fg");
const CAPILLARY_FALLBACK = [
  `repeating-linear-gradient(0deg,transparent 0 3px,color-mix(in srgb,${capillaryFg} 8%,transparent) 3px 4px,transparent 4px 9px) left / var(--ci-left) 100% no-repeat`,
  `repeating-linear-gradient(90deg,transparent 0 3px,color-mix(in srgb,${capillaryFg} 8%,transparent) 3px 4px,transparent 4px 9px) bottom / 100% var(--ci-bottom) no-repeat`,
  `linear-gradient(to right,color-mix(in srgb,${capillaryFg} 43%,transparent),color-mix(in srgb,${capillaryFg} 28%,transparent) 85%,color-mix(in srgb,${capillaryFg} 39%,transparent) 96%,transparent) left / var(--ci-left) 100% no-repeat`,
  `linear-gradient(to top,color-mix(in srgb,${capillaryFg} 43%,transparent),color-mix(in srgb,${capillaryFg} 28%,transparent) 85%,color-mix(in srgb,${capillaryFg} 39%,transparent) 96%,transparent) bottom / 100% var(--ci-bottom) no-repeat`,
  cssVar("bg"),
].join(",");

function capillaryBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<CapillaryInkProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("role", null);
  attributes.set("aria-label", null);
  const drawing = layer(host, "under");

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    const reach = capillaryBound(props.reach, defaults.reach, 0.12, 0.4);
    const placement = props.placement === "bottom" ? 1 : props.placement === "corner" ? 2 : 0;
    drawing.el.style.setProperty("--ci-left", (placement === 1 ? 0 : reach * (placement === 2 ? 57 : 80)) + "%");
    drawing.el.style.setProperty("--ci-bottom", (placement === 0 ? 0 : reach * (placement === 2 ? 49 : 80)) + "%");
    return {
      u_css_size: size(),
      u_placement: placement,
      u_reach: reach,
      u_tooth: capillaryBound(props.tooth, defaults.tooth, 0.2, 1),
      u_speed: capillaryBound(props.speed, defaults.speed, 0, 1.6),
      u_seed: Math.round(capillaryBound(props.seed, defaults.seed, 1, 99)),
    };
  }

  const shader = createShader(drawing.el, {
    fragment: CAPILLARY_FRAGMENT,
    fallback: CAPILLARY_FALLBACK,
    uniforms: uniforms(),
    maxDpr: 0.85,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      loop.redraw();
    },
  });

  function frame(time: number): void {
    if (!live) return;
    shader.draw(time);
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 20, paused: props.paused, time: props.time, still: 1200, frame });
  return {
    update(next) {
      if (!live) return;
      props = { ...props, ...next };
      for (const [name, value] of Object.entries(uniforms())) shader.set(name, value);
      loop?.update({ paused: props.paused, time: props.time });
      loop?.redraw();
    },
    destroy() {
      if (!live) return;
      live = false;
      loop?.destroy();
      shader.destroy();
      drawing.remove();
      attributes.restore();
    },
  };
};
