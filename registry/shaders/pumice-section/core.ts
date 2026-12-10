import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PumiceSectionProps extends MotionProps {
  /** Select the cut face and the distribution of its clustered pores. */
  section: "slice" | "block" | "band";
  /** Relative width of the pores, ranging from fine to coarse. */
  poreScale: number;
  /** Pace of the raking light, where zero holds a still frame. */
  speed: number;
}

export const defaults: PumiceSectionProps = {
  section: "slice",
  poreScale: 1,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const PUMICE_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_section;
  uniform float u_pore_scale;
  uniform float u_speed;

  float pumicePerimeter(vec2 p) {
    if (u_section < 0.5) {
      float roof = 0.58 + 0.11 * abs(p.x + 0.21) - 0.09 * max(0.0, 0.8 - abs(p.x - 0.55));
      return max(max(abs(p.x) - 1.08, max(p.y - roof, -p.y - 0.60)),
        max(p.x - p.y * 0.75 - 1.24, -p.x + p.y * 0.58 - 1.21));
    }
    vec2 halfSize = u_section < 1.5 ? vec2(0.80, 0.74) : vec2(1.13, 0.43);
    vec2 edge = abs(p) - halfSize;
    return max(max(edge.x, edge.y), (edge.x + edge.y + 0.16) * 0.7071);
  }

  // Each pore has its own asymmetric lip, a recessed floor and a sloping wall.
  // At a fusion of two vesicles the deeper cavity wins.
  vec3 pumiceVesicles(vec2 p, float pitch, float salt, float chance, float depth) {
    vec2 cell = floor(p / pitch);
    vec3 vesicle = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 id = cell + vec2(float(i & 1), float(i >> 1));
      float around = pica_random(id + vec2(salt, 13.0));
      if (around > chance) continue;
      float side = pica_random(id + vec2(71.0, salt));
      float stretch = pica_random(id + vec2(salt, 53.0));
      vec2 q = p / pitch - id - (vec2(side, stretch) - 0.5) * 0.60;
      q = vec2(q.x + (side - 0.5) * q.y * 1.15, q.y * (0.87 + stretch * 0.64));
      float r = length(q);
      float x = q.x / max(0.001, r);
      float y = q.y / max(0.001, r);
      float rim = (0.23 + 0.19 * around / chance)
        * (1.0 + 0.12 * (4.0 * x * x - 3.0) * x + 0.10 * x * y * (2.0 * side - 1.0));
      float t = r / rim;
      if (t > 1.2) continue;
      float floorCut = 1.0 - smoothstep(0.29, 1.0, t);
      float lip = smoothstep(0.72, 0.95, t) * (1.0 - smoothstep(0.96, 1.18, t));
      float cut = floorCut * rim * pitch * depth;
      if (cut > vesicle.x) vesicle.xz = vec2(cut, floorCut);
      vesicle.y = max(vesicle.y, lip * rim * pitch);
    }
    return vesicle;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    vec2 fit = u_section < 0.5 ? vec2(2.67, 1.89) : u_section < 1.5 ? vec2(2.05, 2.10) : vec2(2.73, 1.55);
    float scale = min(u_css_size.x / fit.x, u_css_size.y / fit.y);
    vec2 world = (uv - 0.5) * u_css_size / max(1.0, scale);
    vec2 p = mat2(0.9914, -0.1305, 0.1305, 0.9914) * world;
    float face = 1.0 - smoothstep(-0.004, 0.004, pumicePerimeter(p));
    vec2 sideOffset = vec2(-0.043, 0.12);
    float side = 1.0 - smoothstep(-0.004, 0.004, pumicePerimeter(p + sideOffset));
    if (pumicePerimeter(p) > 0.035) {
      float sideGrain = pica_random(floor((p + sideOffset) * vec2(136.0, 66.0)));
      pica_color = pica_tone(side * (0.25 + 0.04 * sideGrain), u_fg, 12.0);
      return;
    }

    float row = sin(p.x * 2.85 + p.y * 6.1);
    float cluster = 0.55 + 0.23 * row + 0.16 * cos(p.y * 6.6 - p.x * 4.8);
    if (u_section > 0.5 && u_section < 1.5) cluster = 0.56 + 0.23 * sin(5.6 * p.x + 1.8 * p.y);
    if (u_section > 1.5) cluster = mix(0.24, 0.88, exp(-abs(p.y - 0.083 * sin(4.7 * p.x)) * 6.8));
    vec3 large = pumiceVesicles(p, 0.57 * u_pore_scale, 13.0, 0.71 * cluster, 0.82);
    vec2 turned = mat2(0.8192, -0.5736, 0.5736, 0.8192) * p;
    vec3 medium = pumiceVesicles(turned, 0.24 * u_pore_scale, 47.0, 0.43 + 0.39 * cluster, 0.66);
    vec3 fine = pumiceVesicles(p + vec2(0.031, 0.018), 0.10 * u_pore_scale, 91.0, 0.32 + 0.30 * cluster, 0.41);
    float cut = max(large.x, max(medium.x, fine.x));
    float lip = max(large.y, max(medium.y, fine.y));
    float pocket = max(large.z, max(medium.z * 0.81, fine.z * 0.43));
    float height = -cut + lip * 0.055 + 0.017 * row + 0.014 * dot(p, p);
    vec2 slope = vec2(dFdx(height), dFdy(height)) * max(1.0, scale) * u_resolution / u_css_size;
    vec3 normal = normalize(vec3(-slope, 1.0));
    float azimuth = -1.48 + 1.45 * sin(u_time * u_speed * 0.55 + 0.20);
    vec3 light = normalize(vec3(cos(azimuth), sin(azimuth), 0.52));
    float bounce = max(0.0, dot(normal, light)) - 0.46;
    bool lightInk = dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)) > 0.50;
    float grain = pica_random(floor(p * vec2(143.0, 169.0)));
    float rock = lightInk ? 0.43 - 0.25 * pocket : 0.24 + 0.34 * pocket;
    rock += (lightInk ? 1.0 : -1.0) * bounce * (0.42 - 0.16 * pocket) + 0.038 * grain;
    float bevel = 1.0 - smoothstep(0.005, 0.030, abs(pumicePerimeter(p)));
    rock += 0.10 * bevel;
    float tone = mix(side * 0.28, clamp(rock, 0.07, 0.76), face);
    pica_color = pica_tone(tone, u_fg, 13.0);
  }
`;

function pumiceClamp(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<PumiceSectionProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const stone = document.createElement("div");
  stone.setAttribute("data-pica", "");
  const fg = cssVar("fg");
  const ink = (n: number): string => `color-mix(in srgb,${fg} ${n}%,transparent)`;
  stone.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-7deg);pointer-events:none";

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: size(),
      u_section: props.section === "block" ? 1 : props.section === "band" ? 2 : 0,
      u_pore_scale: pumiceClamp(props.poreScale, defaults.poreScale, 0.65, 1.4),
      u_speed: pumiceClamp(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(pumiceClamp(props.seed, defaults.seed, 1, 99)),
    };
  }

  function still(): void {
    stone.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const block = props.section === "block";
    const band = props.section === "band";
    const scale = Math.min(host.clientWidth / (block ? 2.05 : 2.65), host.clientHeight / (band ? 1.55 : 1.96));
    stone.style.width = (block ? 1.60 : 2.15) * scale + "px";
    stone.style.height = (block ? 1.52 : band ? 0.96 : 1.35) * scale + "px";
    stone.style.clipPath = block || band
      ? "polygon(10% 0,90% 0,100% 12%,100% 86%,90% 100%,10% 100%,0 86%,0 12%)"
      : "polygon(7% 4%,29% 0,58% 8%,95% 4%,100% 63%,87% 100%,2% 100%,0 19%)";
    const pore = (position: string, radius: number): string =>
      `radial-gradient(ellipse at ${position},${ink(42)} 0 ${radius}%,${ink(24)} ${radius + 3}%,transparent ${radius + 8}%)`;
    const patina = `linear-gradient(156deg,${ink(31)},${ink(16)} 58%,${ink(28)} 82%)`;
    stone.style.background = [pore("21% 42%", 12), pore("58% 46%", 6), pore("70% 69%", 9), pore("82% 22%", 7), patina].join(",");
  }

  const shader = createShader(drawing.el, {
    fragment: PUMICE_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.75,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      still();
      loop.redraw();
    },
  });
  drawing.el.append(stone);
  still();
  loop = createLoop({
    el: host,
    fps: 16,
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
