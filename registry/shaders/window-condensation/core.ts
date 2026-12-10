import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount, MotionProps } from "../../../lib/types";

export interface WindowCondensationProps extends MotionProps {
  /** The edge that gathers water and reserves the other side for copy. */
  placement: "left" | "right" | "top";
  /** How far the wet area reaches inward, from 0.7 to 1.2. */
  reach: number;
  /** The pace of the water movement, from 0.2 to 1.6. */
  speed: number;
}

export const defaults: WindowCondensationProps = {
  placement: "left",
  reach: 1,
  speed: 0.9,
  seed: 1,
  paused: false,
  time: null,
};

const CONDENSATION_FRAGMENT = `${DITHER}${TONE}
  uniform float u_placement;
  uniform float u_reach;
  uniform float u_speed;

  float condensationVein(float y, float x, float start, float span, float bend) {
    return x + bend * sin((y - start) / span * 5.8);
  }

  // The sparse bright and dark rims share the same drop boundary.
  float condensationDrop(vec2 delta, float radius, float stretch, float pixel) {
    vec2 normal = delta / vec2(radius, stretch * radius);
    normal.x *= 1.0 + 0.20 * normal.y;
    float r = length(normal);
    float edge = pixel / radius;
    float coverage = 1.0 - smoothstep(1.0 - edge, 1.0 + edge, r);
    vec2 direction = normal / max(r, 0.001);
    float toward = dot(direction, vec2(-0.72, -0.69));
    float curve = smoothstep(0.57, 0.85, r);
    float rim = curve * (0.26 * smoothstep(0.16, 0.95, toward) + 0.50 * max(0.0, -toward));
    float glint = 1.0 - smoothstep(0.07, 0.19, length((normal - vec2(-0.42, -0.38)) * vec2(1.0, 0.84)));
    return coverage * (0.075 + rim + 0.40 * glint);
  }

  float condensationTrain(vec2 uv, vec2 metric, float pixel, vec4 lane, float radius, float phase, float bend, float scale, float wake) {
    float x = lane.x;
    float begin = lane.y;
    float joinY = lane.z;
    float endY = lane.w;
    float height = endY - begin;
    float meet = 0.43;
    float into = smoothstep(0.0, meet, phase);
    float after = smoothstep(meet, 0.99, phase);
    float smallY = mix(begin, joinY, into);
    float largeY = mix(joinY, endY, after);
    float smallX = condensationVein(smallY, x, begin, height, bend);
    float largeX = condensationVein(largeY, x, begin, height, bend);
    float joined = smoothstep(0.31, meet, phase);
    float feed = smoothstep(0.0, 0.07, phase);
    float settle = 1.0 - smoothstep(0.79, 0.999, phase);
    float bigScale = mix(1.0, 1.19, joined);
    float coat = smoothstep(0.0, 0.07, phase) * (1.0 - smoothstep(0.82, 0.999, phase));
    float small = 0.0;
    if (phase < meet) {
      small = condensationDrop((uv - vec2(smallX, smallY)) * metric, radius * scale * mix(0.64, 0.52, joined), 1.38, pixel);
      small *= feed * (1.0 - smoothstep(0.39, meet, phase));
    }
    float large = condensationDrop((uv - vec2(largeX, largeY)) * metric, radius * scale * bigScale, mix(0.96, 1.58, after), pixel);
    large *= feed * settle;

    float finish = phase < meet ? smallY : largeY;
    float traceX = condensationVein(uv.y, x, begin, height, bend);
    float fromTrace = abs(uv.x - traceX) * metric.x;
    float inRun = smoothstep(begin, begin + 0.025, uv.y) * (1.0 - smoothstep(finish - 0.011, finish + 0.006, uv.y));
    float nearDrop = smoothstep(finish - height * 0.17, finish, uv.y);
    float traceWidth = radius * (0.12 + wake * nearDrop);
    float film = (1.0 - smoothstep(radius * 0.055, traceWidth + pixel, fromTrace)) * inRun * coat;
    return max(max(small, large), 0.17 * film);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    uv.y = 1.0 - uv.y;
    float shortSide = min(u_resolution.x, u_resolution.y);
    vec2 metric = u_resolution / shortSide;
    float pixel = 0.85 / shortSide;
    bool top = u_placement > 1.5;
    if (!top && u_placement > 0.5) uv.x = 1.0 - uv.x;

    // Both strips leave a genuinely clear region, including the printed grain.
    float edge = top ? uv.y : uv.x;
    if (edge > (top ? 0.51 : 0.38) * u_reach) {
      pica_color = pica_tone(0.0, u_fg, 24.0);
      return;
    }

    float across = top ? uv.x : uv.y;
    float scallop = sin(across * 9.0) * 0.012 + cos(across * 14.0) * 0.008;
    float zone = 1.0 - smoothstep(0.025, (top ? 0.23 : 0.22) + scallop, edge / u_reach);
    float mist = zone * (0.016 + 0.044 * pica_random(floor(gl_FragCoord.xy * 0.74)));
    float water = 0.0;
    float clock = u_time * u_speed;
    float seedShift = (pica_random(vec2(5.0, 2.0)) - 0.5) * 0.026;
    vec4 first = top
      ? vec4(0.23 + seedShift, 0.045, 0.19, 0.40)
      : vec4((0.125 + seedShift) * u_reach, 0.10, 0.48, 0.91);
    vec4 second = top
      ? vec4(0.62 - seedShift, 0.032, 0.12, 0.29)
      : vec4((0.246 - seedShift) * u_reach, 0.05, 0.23, 0.69);
    if (top) {
      first.yzw *= u_reach;
      second.yzw *= u_reach;
    }
    float narrow = top ? 0.0 : 1.0 - smoothstep(0.60, 0.96, u_resolution.x / u_resolution.y);
    float beadScale = 1.0 + narrow * 0.33;
    water = condensationTrain(uv, metric, pixel, first, 0.041, fract(0.17 + clock / 9.3), 0.012, beadScale, narrow * 0.075);
    water = max(water, condensationTrain(uv, metric, pixel, second, 0.029, fract(0.10 + clock / 11.7), -0.009, beadScale, 0.0));
    for (int i = 0; i < 8; i++) {
      float j = float(i);
      vec2 random = vec2(pica_random(vec2(j, 32.0)), pica_random(vec2(j, 92.0)));
      vec2 center = top
        ? vec2(0.07 + 0.108 * j, (0.036 + 0.094 * random.x) * u_reach)
        : vec2((0.04 + 0.060 * random.x) * u_reach, 0.07 + 0.108 * j);
      float radius = 0.005 + 0.012 * random.y * random.y;
      if (any(greaterThan(abs(uv - center) * metric, vec2(radius * 1.6)))) continue;
      water = max(water, 0.65 * condensationDrop((uv - center) * metric, radius, 1.07, pixel));
    }
    pica_color = pica_tone(mist + water * (1.0 - 0.45 * mist), u_fg, 24.0);
  }
`;

function condensationBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

function condensationFallback(props: WindowCondensationProps): string {
  const reach = condensationBound(props.reach, defaults.reach, 0.7, 1.2);
  const top = props.placement === "top";
  const right = props.placement === "right";
  const bands = top
    ? [[23, 19 * reach, 4.1], [62, 8.5 * reach, 2.9], [77, 21 * reach, 1.7]]
    : [[12.5 * reach, 48, 4.1], [24.6 * reach, 17, 2.9], [6.8 * reach, 28, 1.7]];
  const ink = (n: number): string => `color-mix(in srgb,${cssVar("fg")} ${n}%,transparent)`;
  const drops = bands.map(([x, y, radius]) =>
    `radial-gradient(ellipse at center,transparent 28%,${ink(16)} 55%,${ink(49)} 77%,transparent 84%) ${right ? 100 - x! : x}% ${y}% / ${radius! * 2}vmin ${radius! * 2.8}vmin no-repeat`,
  );
  const direction = top ? "bottom" : right ? "left" : "right";
  return [
    ...drops,
    `linear-gradient(to ${direction},${ink(10)},${ink(4)} ${reach * 12}%,transparent ${reach * 25}%)`,
    cssVar("bg"),
  ].join(",");
}

export const mount: Mount<WindowCondensationProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const still = document.createElement("div");
  still.setAttribute("data-pica", "");
  still.style.cssText = "position:absolute;inset:0;display:none;pointer-events:none";

  const uniforms = (): Record<string, number> => ({
    u_placement: props.placement === "top" ? 2 : props.placement === "right" ? 1 : 0,
    u_reach: condensationBound(props.reach, defaults.reach, 0.7, 1.2),
    u_speed: condensationBound(props.speed, defaults.speed, 0.2, 1.6),
    u_seed: Math.round(condensationBound(props.seed, defaults.seed, 1, 99)),
  });

  function syncStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    if (!shader.ok) still.style.background = condensationFallback(props);
  }

  const shader = createShader(drawing.el, {
    fragment: CONDENSATION_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.82,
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
    still: 2400,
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
