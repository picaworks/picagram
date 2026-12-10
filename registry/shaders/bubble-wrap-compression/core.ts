import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount } from "../../../lib/types";

export interface BubbleWrapCompressionProps {
  /** Route the pressure front takes across the swatch. */
  path: "row" | "diagonal" | "edge";
  /** Width of the compressed zone. */
  width: number;
  /** Rate of travel across the swatch. */
  speed: number;
  /** Pause at the current frame. */
  paused: boolean;
  /** Draw at a fixed time in milliseconds when supplied. */
  time: number | null;
  /** Seed for small variations in molded plastic. */
  seed: number;
}

export const defaults: BubbleWrapCompressionProps = {
  path: "row",
  width: 0.24,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 37,
};

const BUBBLE_WRAP_FRAGMENT = `${DITHER}${TONE}
uniform float u_path;
uniform float u_width;
uniform float u_speed;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  bool diagonal = u_path > 0.5 && u_path < 1.5;
  bool edge = u_path > 1.5;
  float unit = min(0.105, aspect / (edge ? 8.2 : 10.7));
  vec2 samplePoint = p / unit + vec2(0.48, -0.05);
  if (diagonal) {
    samplePoint = mat2(0.982, 0.189, -0.189, 0.982) * samplePoint;
  }
  vec2 halfSpan = edge ? vec2(3.02, 2.70) : vec2(4.04, diagonal ? 2.34 : 2.14);
  vec2 margin = halfSpan - abs(samplePoint);
  float seam = min(min(margin.x, margin.y), (margin.x + margin.y - 0.38) * 0.7);
  float aa = min(0.11, max(0.018, fwidth(seam)));
  float plate = smoothstep(-aa, aa, seam);
  float lip = 1.0 - smoothstep(0.025, 0.15, seam);
  float weld = smoothstep(0.19, 0.22, seam) * (1.0 - smoothstep(0.26, 0.29, seam));

  float row = floor(samplePoint.y + 0.5);
  float rowShift = mod(row, 2.0) * (diagonal ? 0.35 : 0.0);
  float column = floor(samplePoint.x - rowShift + 0.5);
  vec2 center = vec2(column + rowShift, row);
  vec2 local = samplePoint - center;
  float present = step(abs(center.x), halfSpan.x - 0.48) *
    step(abs(center.y), halfSpan.y - 0.46);
  float grain = pica_random(floor(samplePoint * 34.0));
  float molded = pica_random(vec2(column + 29.0, row));
  vec2 across = center / halfSpan;
  float route = across.y * 0.5 + 0.5;
  if (diagonal) route = across.x * 0.31 - across.y * 0.36 + 0.5;
  if (edge) route = length(vec2(across.x + 1.05, (across.y - 0.45) * 0.58)) * 0.43;
  float front = fract(0.25 + u_time * u_speed * 0.16) * 2.15 - 0.38;
  float approach = front - route;
  float pressure = smoothstep(-u_width, -u_width * 0.13, approach) *
    (1.0 - smoothstep(u_width * 0.24, u_width * 2.25, approach));

  vec2 ellipse = local / vec2(1.0 + pressure * 0.15, 1.0 - pressure * 0.21);
  float radius = length(ellipse);
  float rimRadius = 0.35 + (molded - 0.5) * 0.035 + pressure * 0.073;
  float rim = 1.0 - smoothstep(0.021, 0.07, abs(radius - rimRadius));
  float wall = 1.0 - smoothstep(rimRadius - 0.08, rimRadius + 0.04, radius);
  float bevel = smoothstep(0.10, 0.29, radius) * wall;
  float lit = dot(ellipse, normalize(vec2(-0.6, 0.8))) / max(radius, 0.04);
  float crown = 1.0 - smoothstep(0.035, 0.22, length(ellipse - vec2(-0.105, 0.135)));
  float crease = (1.0 - smoothstep(0.015, 0.055, abs(local.y + local.x * 0.37))) *
    (1.0 - smoothstep(0.16, 0.37, abs(local.x)));
  float relief = mix(
    wall * 0.085 + bevel * (0.135 - lit * 0.12) + crown * 0.22 + rim * 0.11,
    rim * (0.18 + lit * 0.07) + crease * 0.36 + wall * 0.04,
    pressure
  );
  float tone = plate * (0.105 + grain * 0.027 + lip * 0.38 + weld * 0.16 + present * relief);
  pica_color = pica_tone(tone, u_fg, 18.0);
}`;

function bubbleSetting(value: number, initial: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : initial;
}

export const mount: Mount<BubbleWrapCompressionProps> = (host, initial) => {
  let props = { ...defaults, ...initial };
  let live = true;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  const drawing = layer(host, "under");
  const still = document.createElement("div");
  still.setAttribute("data-pica", "bubble-wrap-still");
  still.setAttribute("aria-hidden", "true");
  still.style.cssText = "position:absolute;top:50%;left:45%;width:min(76%,62vh);max-height:61%;aspect-ratio:1.75;pointer-events:none;clip-path:polygon(4% 0,96% 0,100% 7%,100% 91%,96% 100%,4% 100%,0 91%,0 7%);";
  const ink = (amount: number) => `color-mix(in srgb, ${cssVar("fg")} ${amount}%, transparent)`;
  still.style.backgroundColor = ink(12);
  still.style.boxShadow = `inset 0 0 0 2px ${ink(38)}`;

  function uniforms() {
    return {
      u_path: props.path === "diagonal" ? 1 : props.path === "edge" ? 2 : 0,
      u_width: bubbleSetting(props.width, defaults.width, 0.12, 0.36),
      u_speed: bubbleSetting(props.speed, defaults.speed, 0, 1.4),
      u_seed: Math.round(bubbleSetting(props.seed, defaults.seed, 1, 99)),
    };
  }

  function styleStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    const diagonal = props.path === "diagonal";
    const edge = props.path === "edge";
    still.style.width = edge ? "min(57%,49vh)" : "min(76%,62vh)";
    still.style.transform = `translate(-50%,-50%) rotate(${diagonal ? 11 : 0}deg)`;
    const bubble = `radial-gradient(ellipse at 40% 34%, ${ink(38)} 0 12%, ${ink(11)} 31%, ${ink(30)} 48%, ${ink(38)} 52%, transparent 61%)`;
    const pressure = edge ? "88deg" : diagonal ? "43deg" : "0deg";
    const tread = `linear-gradient(${pressure}, transparent 31%, ${ink(28)} 42%, ${ink(14)} 53%, transparent 61%)`;
    still.style.backgroundImage = `${tread}, ${bubble}`;
    still.style.backgroundSize = `100% 100%, ${edge ? "16.66%" : "12.5%"} 25%`;
  }

  const shader = createShader(drawing.el, {
    fragment: BUBBLE_WRAP_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.9,
    onInvalidate: () => {
      if (!live) return;
      styleStill();
      loop.redraw();
    },
  });
  drawing.el.append(still);
  styleStill();
  const loop = createLoop({
    el: host,
    fps: 20,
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
      styleStill();
      loop.update({ paused: props.paused, time: props.time });
      loop.redraw();
    },
    destroy() {
      if (!live) return;
      live = false;
      loop.destroy();
      shader.destroy();
      drawing.remove();
      attrs.restore();
    },
  };
};
