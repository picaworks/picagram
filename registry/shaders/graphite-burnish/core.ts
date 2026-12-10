import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount, MotionProps } from "../../../lib/types";

export interface GraphiteBurnishProps extends MotionProps {
  /** The arrangement of the graphite strokes. */
  layout: "margin" | "diagonal" | "crossed";
  /** Contrast from light rubbing to dense, polished graphite, from 0.35 to 0.95. */
  pressure: number;
  /** The pace of the grazing light, from 0.25 to 1.55. */
  speed: number;
}

export const defaults: GraphiteBurnishProps = {
  layout: "margin",
  pressure: 0.70,
  speed: 0.80,
  paused: false,
  time: null,
  seed: 1,
};

const GRAPHITE_FRAGMENT = `${DITHER}${TONE}
  uniform float u_layout;
  uniform float u_pressure;
  uniform float u_speed;

  // Each deposit has a measured edge, a staggered finish and tooth aligned to its own path.
  vec2 graphiteStroke(vec2 p, vec2 center, float angle, vec2 extent, float weight, float salt) {
    vec2 axis = vec2(cos(angle), sin(angle));
    vec2 delta = p - center;
    vec2 q = vec2(dot(delta, axis), dot(delta, vec2(-axis.y, axis.x)));
    if (any(greaterThan(abs(q), extent + 0.105))) return vec2(0.0);
    float side = abs(q.y) / extent.y;
    float streak = pica_random(vec2(floor(q.y * 223.0) + salt, floor(q.x * 9.0)));
    float sliver = pica_random(vec2(floor(q.y * 76.0) + 10.9 * salt, floor(q.x * 13.0)));
    float fibre = pica_random(floor(q * vec2(24.0, 298.0)) + vec2(salt, 77.0));
    float taper = 0.11 * pow(clamp(side, 0.0, 1.4), 1.7);
    float head = extent.x - taper + (sliver - 0.5) * 0.091 + 0.016 * sin(q.y * 57.0 + salt);
    float tail = extent.x - taper * 0.58 + (streak - 0.5) * 0.078 + 0.043 * q.y;
    float flank = extent.y + 0.015 * cos(q.x * 27.0 + salt) + 0.011 * sin(q.x * 64.0);
    float outline = max(max(q.x - head, -q.x - tail), abs(q.y) - flank);
    float coverage = 1.0 - smoothstep(-0.022, 0.008, outline);
    float spread = (1.0 - smoothstep(0.31, 1.09, side)) * (0.54 + 0.46 * smoothstep(-tail, 0.03, q.x));
    float voids = 0.34 + 0.33 * streak + 0.20 * sliver + 0.13 * fibre;
    return vec2(coverage * weight * (0.24 + 0.76 * spread) * voids, coverage * spread * weight);
  }

  void main() {
    float zoom = min(u_resolution.x / 2.74, u_resolution.y / 1.86);
    vec2 world = (gl_FragCoord.xy - 0.5 * u_resolution) / zoom;
    vec2 p = mat2(0.995, -0.100, 0.100, 0.995) * world;
    float edge = max(max(abs(p.x) - 1.11, abs(p.y) - 0.64), p.x + 0.66 * p.y - 1.49);
    float pixel = 0.79 / zoom;
    if (edge > pixel) {
      pica_color = pica_tone(0.0, u_fg, 18.0);
      return;
    }

    vec2 first, second, third;
    if (u_layout < 0.5) {
      first = graphiteStroke(p, vec2(-0.59, -0.07), 1.30, vec2(0.52, 0.174), 1.00, 41.0);
      second = graphiteStroke(p, vec2(-0.47, 0.050), 1.18, vec2(0.51, 0.135), 0.91, 70.0);
      third = graphiteStroke(p, vec2(-0.36, -0.13), 1.44, vec2(0.34, 0.11), 0.78, 90.0);
    } else if (u_layout < 1.5) {
      first = graphiteStroke(p, vec2(-0.04, -0.14), 0.48, vec2(0.92, 0.166), 1.00, 41.0);
      second = graphiteStroke(p, vec2(-0.14, 0.035), 0.39, vec2(0.86, 0.191), 0.97, 70.0);
      third = graphiteStroke(p, vec2(0.18, 0.16), 0.58, vec2(0.61, 0.105), 0.76, 90.0);
    } else {
      first = graphiteStroke(p, vec2(-0.02, -0.045), 0.31, vec2(0.91, 0.15), 1.00, 41.0);
      second = graphiteStroke(p, vec2(0.20, -0.012), -1.24, vec2(0.56, 0.166), 0.94, 70.0);
      third = graphiteStroke(p, vec2(-0.30, -0.004), 0.52, vec2(0.43, 0.15), 0.74, 90.0);
    }

    float field = first.x + second.x + third.x;
    float overlap = first.y + second.y + third.y - max(first.y, max(second.y, third.y));
    float compressed = smoothstep(0.02, 0.79, overlap);
    float polishedCenter = u_layout < 0.5 ? -0.56 : u_layout < 1.5 ? -0.05 : 0.12;
    float shift = polishedCenter + sin(u_time * u_speed * 0.75 + 0.05) * 0.59;
    float highlight = 1.0 - smoothstep(0.014, 0.27, abs(p.x + p.y * 0.56 - shift));
    float foregroundLight = dot(u_fg.rgb, vec3(0.213, 0.715, 0.072));
    float polarity = foregroundLight > 0.50 ? 1.0 : -1.0;
    float shine = (0.04 + 0.35 * compressed) * highlight * smoothstep(0.095, 0.62, field);
    float graphite = (0.27 + 0.24 * u_pressure) * min(field, 1.54);
    float pulp = pica_random(floor(p * vec2(150.0, 188.0)));
    float paper = 0.073 + 0.025 * pulp + 0.105 * smoothstep(-0.022, 0.0, edge);
    float face = 1.0 - smoothstep(-pixel, pixel, edge);
    pica_color = pica_tone((paper + graphite + polarity * shine) * face, u_fg, 24.0);
  }
`;

function graphiteBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<GraphiteBurnishProps> = (host, initial = {}) => {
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
  const paper = part(still, `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-6deg);background:${ink(9)};border:1px solid ${ink(22)};box-sizing:border-box;overflow:hidden`);
  const strokes = [0, 1, 2].map(() => part(paper, "position:absolute;clip-path:polygon(0 21%,9% 4%,94% 0,100% 20%,97% 63%,100% 78%,88% 94%,5% 100%)"));

  const uniforms = (): Record<string, number> => ({
    u_layout: props.layout === "crossed" ? 2 : props.layout === "diagonal" ? 1 : 0,
    u_pressure: graphiteBound(props.pressure, defaults.pressure, 0.35, 0.95),
    u_speed: graphiteBound(props.speed, defaults.speed, 0.25, 1.55),
    u_seed: Math.round(graphiteBound(props.seed, defaults.seed, 1, 99)),
  });

  function syncStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.74, host.clientHeight / 1.86);
    paper.style.width = 2.22 * scale + "px";
    paper.style.height = 1.28 * scale + "px";
    const forms = props.layout === "crossed"
      ? [[49, 51, 77, 27, -18], [61, 49, 51, 25, 68], [34, 47, 35, 20, -29]]
      : props.layout === "diagonal"
        ? [[48, 62, 83, 26, -27], [43, 48, 70, 29, -21], [58, 36, 54, 17, -33]]
        : [[20, 53, 45, 25, -72], [31, 46, 45, 24, -67], [36, 58, 29, 19, -80]];
    const density = graphiteBound(props.pressure, defaults.pressure, 0.35, 0.95) * 38;
    forms.forEach(([x, y, width, height, angle], i) => {
      const stroke = strokes[i]!;
      stroke.style.left = x + "%";
      stroke.style.top = y + "%";
      stroke.style.width = width + "%";
      stroke.style.height = height + "%";
      stroke.style.transform = `translate(-50%,-50%) rotate(${angle}deg)`;
      stroke.style.background = [
        `repeating-linear-gradient(0deg,transparent 0 1px,${ink(10 + i * 4)} 1px 3px,transparent 3px 4px)`,
        `linear-gradient(92deg,${ink(density - 8)},${ink(density + 9)} 58%,${ink(density - 4)})`,
      ].join(",");
    });
  }

  const shader = createShader(drawing.el, {
    fragment: GRAPHITE_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.83,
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
    fps: 20,
    paused: props.paused,
    time: props.time,
    still: 5000,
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
