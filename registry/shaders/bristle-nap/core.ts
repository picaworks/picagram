import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface BristleNapProps extends MotionProps {
  /** Select the brush path across the fabric. */
  path: "diagonal" | "edge" | "paired";
  /** Half width of a brush pass in swatch units. */
  width: number;
  /** Length of the recovering nap behind the head of the pass. */
  recovery: number;
  /** Number of passes per unit time, where zero holds a still frame. */
  speed: number;
}

export const defaults: BristleNapProps = {
  path: "diagonal",
  width: 0.22,
  recovery: 0.60,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const NAP_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_path;
  uniform float u_width;
  uniform float u_recovery;
  uniform float u_speed;

  float napWake(float across, float ahead) {
    float track = 1.0 - smoothstep(u_width * 0.73, u_width, abs(across));
    float recover = smoothstep(-0.24 - 0.94 * u_recovery, -0.09, ahead);
    float entering = 1.0 - smoothstep(0.015, 0.145, ahead);
    return track * recover * entering;
  }

  float napPressure(vec2 p, float phase) {
    float head = mix(-1.36, 2.66, phase);
    if (u_path < 0.5) return napWake(p.y - (0.41 * p.x + 0.01), p.x - head);
    if (u_path < 1.5) {
      float lane = 0.35 + 0.105 * cos((p.x - 0.11) * 2.7);
      return napWake(p.y - lane, p.x - head);
    }
    float upper = napWake(p.y - 0.27 - 0.07 * sin(2.9 * p.x), p.x - head);
    float other = mix(-1.36, 2.66, fract(phase + 0.39));
    float lower = napWake(p.y + 0.30 + 0.06 * sin(2.9 * p.x), -p.x - other);
    return upper - lower;
  }

  // Keep every root at its seeded coordinate. Only its fiber directions
  // turn, and covered strands lengthen as the cloth is pressed flat.
  vec2 napPile(vec2 p, float phase) {
    const float pitch = 0.081;
    vec2 corner = floor(p / pitch);
    vec2 cover = vec2(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 id = corner + vec2(float(i & 1), float(i >> 1));
      float a = pica_random(id + vec2(33.0, 19.0));
      float b = pica_random(id + vec2(74.0, 11.0));
      vec2 root = (id + (vec2(a, b) - 0.5) * 0.46) * pitch;
      if (abs(root.x) > 1.0 || abs(root.y) > 0.54) continue;
      float bend = napPressure(root, phase);
      float lay = 1.36 + (a - 0.5) * 0.48 + bend * 1.95;
      vec2 axis = vec2(cos(lay), sin(lay));
      vec2 normal = vec2(-axis.y, axis.x);
      vec2 delta = p - root;
      float along = dot(delta, axis);
      float span = 0.035 + 0.009 * b + 0.013 * abs(bend);
      if (along < -0.006 || along > span + 0.007) continue;
      float progress = clamp(along / span, 0.0, 1.0);
      float across = dot(delta, normal) - 0.008 * progress * (1.0 - progress);
      float width = 0.006 + 0.007 * (1.0 - progress);
      float core = (1.0 - smoothstep(width * 0.32, width, abs(across)))
        * smoothstep(-0.006, 0.004, along) * (1.0 - smoothstep(span - 0.006, span + 0.005, along));
      float glint = dot(axis, normalize(vec2(-0.63, 0.77)));
      float ribs = 0.86 + 0.14 * cos(across / width * 12.5664);
      if (core > cover.x) cover = vec2(core, (0.19 + 0.16 * glint + 0.035 * progress) * ribs);
    }
    return cover;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float scale = min(u_css_size.x / 2.62, u_css_size.y / 1.88);
    vec2 world = (uv - 0.5) * u_css_size / max(1.0, scale);
    vec2 p = mat2(0.9936, -0.1132, 0.1132, 0.9936) * world;
    vec2 edge = vec2(1.06, 0.59) - abs(p);
    float inset = min(edge.x, edge.y);
    if (inset < -0.007) {
      pica_color = pica_tone(0.0, u_fg, 12.0);
      return;
    }

    float phase = fract(0.43 + u_time * u_speed * 0.103);
    float nap = napPressure(p, phase);
    vec2 pile = napPile(p, phase);
    float hem = 1.0 - smoothstep(0.006, 0.022, inset);
    float thickness = 1.0 - smoothstep(0.01, 0.041, abs(inset - 0.037));
    float neutral = dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)) > 0.50 ? 1.0 : -1.0;
    float sheen = 0.14 + 0.034 * cos(p.y * 5.9 - p.x * 1.7);
    sheen += neutral * 0.15 * (1.0 - abs(nap)) + (neutral < 0.0 ? 0.13 : 0.0);
    float roughness = 0.035 * pica_random(floor(p * vec2(180.0, 151.0)));
    float fiber = pile.x * (0.12 + pile.y) * smoothstep(0.011, 0.045, inset);
    float tone = sheen + fiber + roughness + 0.085 * hem + 0.036 * thickness;
    pica_color = pica_tone(tone * smoothstep(-0.003, 0.003, inset), u_fg, 13.0);
  }
`;

function napClamp(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<BristleNapProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const fallback = document.createElement("div");
  fallback.setAttribute("data-pica", "");
  const fg = cssVar("fg");
  const ink = (n: number): string => `color-mix(in srgb,${fg} ${n}%,transparent)`;
  fallback.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-7deg);pointer-events:none;border:2px solid ${ink(38)}`;

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: size(),
      u_path: props.path === "edge" ? 1 : props.path === "paired" ? 2 : 0,
      u_width: napClamp(props.width, defaults.width, 0.12, 0.28),
      u_recovery: napClamp(props.recovery, defaults.recovery, 0.25, 0.95),
      u_speed: napClamp(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(napClamp(props.seed, defaults.seed, 1, 99)),
    };
  }

  function still(): void {
    fallback.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.62, host.clientHeight / 1.88);
    fallback.style.width = 2.12 * scale + "px";
    fallback.style.height = 1.18 * scale + "px";
    const diagonal = props.path !== "edge" && props.path !== "paired";
    const weave = `repeating-linear-gradient(18deg,${ink(13)} 0 1px,transparent 1px 6px)`;
    const track = (x: string, y: string): string =>
      `radial-gradient(ellipse at ${x} ${y},${ink(32)} 1%,${ink(18)} 27%,transparent 56%)`;
    const marks = diagonal ? [track("37%", "58%")] : props.path === "edge"
      ? [track("46%", "17%")] : [track("32%", "25%"), track("70%", "78%")];
    fallback.style.background = [weave, ...marks, `linear-gradient(${ink(17)},${ink(17)})`].join(",");
  }

  const shader = createShader(drawing.el, {
    fragment: NAP_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.78,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      still();
      loop.redraw();
    },
  });
  drawing.el.append(fallback);
  still();
  loop = createLoop({
    el: host,
    fps: 18,
    paused: props.paused,
    time: props.time,
    still: 1200,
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
      still();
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
