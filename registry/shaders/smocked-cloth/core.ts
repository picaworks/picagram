import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface SmockedClothProps extends MotionProps {
  /** Choose the placement of the fixed gathering stitches. */
  stitchMap: "diamond" | "edge" | "offset";
  /** Height of the gathered fabric relative to the stitch spacing. */
  depth: number;
  /** Distance between adjacent stitches across the cloth. */
  spacing: number;
  /** Pace of the change in tension, where zero holds a still frame. */
  speed: number;
}

export const defaults: SmockedClothProps = {
  stitchMap: "diamond",
  depth: 0.3,
  spacing: 0.47,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const SMOCK_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_map;
  uniform float u_depth;
  uniform float u_spacing;
  uniform float u_speed;

  const vec2 smockHalf = vec2(1.07, 0.64);

  // Three fans of relief open around each sewn point. The local origin never
  // moves, and the pinch drops back to zero right at the needle holes.
  vec3 smockGather(vec2 p, vec2 anchor, float slack) {
    if (any(greaterThan(abs(anchor), smockHalf - vec2(0.10, 0.08)))) return vec3(0.0);
    vec2 q = (p - anchor) / u_spacing;
    q = vec2(q.x + q.y * 0.19, q.y * (1.42 - 0.34 * slack));
    float r = length(q);
    if (r >= 0.93) return vec3(0.0);
    vec2 spoke = q / max(r, 0.001);
    float triad = spoke.x * (4.0 * spoke.x * spoke.x - 3.0);
    float fan = triad * triad * (0.60 + 0.40 * abs(spoke.y));
    float raised = smoothstep(0.03, 0.24, r) * (1.0 - smoothstep(0.21, 0.93, r));
    float height = raised * (0.20 + 0.80 * fan);
    float stitch = (1.0 - smoothstep(0.018, 0.03, abs(q.y)))
      * (1.0 - smoothstep(0.075, 0.10, abs(q.x)));
    float pinDistance = length(vec2(abs(q.x) - 0.093, q.y));
    float punctures = 1.0 - smoothstep(0.020, 0.036, pinDistance);
    return vec3(height, stitch, punctures);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float scale = min(u_css_size.x / 2.55, u_css_size.y / 1.82);
    vec2 world = (uv - 0.5) * u_css_size / max(1.0, scale);
    vec2 p = mat2(0.9903, -0.1392, 0.1392, 0.9903) * world;
    float slack = u_speed == 0.0 ? 0.73 : 0.5 + 0.5 * sin(u_time * u_speed * 0.77 + 0.34);
    float rowStep = u_spacing * 0.78;
    float lower = floor(p.y / rowStep - 0.5);
    vec3 gathered = vec3(0.0);
    for (int row = 0; row < 2; row++) {
      float id = lower + float(row);
      float y = (id + 0.5) * rowStep;
      float stagger = mod(id, 2.0) * 0.50;
      if (u_map > 0.5 && u_map < 1.5) {
        if (row == 1) continue;
        y = 0.40;
        id = 4.0;
        stagger = 0.25;
      } else if (u_map > 1.5) {
        y = row == 0 ? -0.29 : 0.30;
        id = float(row) + 8.0;
        stagger = row == 0 ? 0.13 : 0.78;
      }
      float left = floor(p.x / u_spacing - stagger);
      for (int col = 0; col < 2; col++) {
        float slot = left + float(col);
        vec2 anchor = vec2((slot + stagger) * u_spacing, y);
        anchor.y += (pica_random(vec2(slot, id)) - 0.5) * 0.045;
        vec3 fold = smockGather(p, anchor, slack);
        gathered.x += fold.x;
        gathered.yz = max(gathered.yz, fold.yz);
      }
    }
    float amplitude = u_depth * u_spacing * mix(0.61, 1.55, slack);
    float height = gathered.x * amplitude;
    vec2 slope = vec2(dFdx(height), dFdy(height)) * max(1.0, scale)
      * u_resolution / u_css_size;
    vec3 normal = normalize(vec3(-slope, 1.0));
    float diffuse = dot(normal, normalize(vec3(-0.62, 0.52, 0.54)));
    float lightInk = dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)) > 0.5 ? 1.0 : -1.0;
    float fiber = pica_random(floor(p * vec2(113.0, 313.0)));
    float fabric = 0.24 + lightInk * (diffuse - 0.54) * 0.40 + 0.13 * gathered.x + 0.022 * fiber;
    fabric = mix(fabric, lightInk > 0.0 ? 0.10 : 0.64, 0.88 * gathered.z);
    fabric = mix(fabric, lightInk > 0.0 ? 0.76 : 0.075, 0.88 * gathered.y);

    // The quiet hem ends the swatch and leaves the gathering inside it.
    vec2 edge = smockHalf - abs(p);
    float inset = min(edge.x, edge.y);
    float swatch = smoothstep(-0.002, 0.003, inset);
    float sewnHem = smoothstep(0.009, 0.014, inset) * (1.0 - smoothstep(0.017, 0.022, inset));
    float ink = (fabric + 0.075 * sewnHem) * swatch;
    pica_color = pica_tone(clamp(ink, 0.0, 0.74), u_fg, 12.0);
  }
`;

function smockClamp(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<SmockedClothProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const specimen = document.createElement("div");
  specimen.setAttribute("data-pica", "");
  const foreground = cssVar("fg");
  const ink = (n: number): string => `color-mix(in srgb,${foreground} ${n}%,transparent)`;
  specimen.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-8deg);width:min(82%,94dvh);height:min(63%,49vw);border:2px solid ${ink(37)};pointer-events:none`;

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)],
      u_map: props.stitchMap === "edge" ? 1 : props.stitchMap === "offset" ? 2 : 0,
      u_depth: smockClamp(props.depth, defaults.depth, 0.1, 0.45),
      u_spacing: smockClamp(props.spacing, defaults.spacing, 0.35, 0.65),
      u_speed: smockClamp(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(smockClamp(props.seed, defaults.seed, 1, 99)),
    };
  }

  function still(): void {
    specimen.style.display = shader.ok ? "none" : "block";
    const edge = props.stitchMap === "edge";
    const offset = props.stitchMap === "offset";
    const span = Math.round(smockClamp(props.spacing, defaults.spacing, 0.35, 0.65) * 40);
    const dot = `radial-gradient(ellipse at center,${ink(63)} 0 6%,${ink(31)} 12%,transparent 68%)`;
    const layerSize = span + "% " + (edge ? "44%" : "52%");
    const first = `${dot} 0 ${edge ? "0" : "4%"} / ${layerSize} repeat-x`;
    const second = `${dot} ${offset ? "4%" : "9%"} 100% / ${layerSize} repeat-x`;
    specimen.style.background = [first, ...(edge ? [] : [second]), `linear-gradient(${ink(19)},${ink(19)})`].join(",");
  }

  const shader = createShader(drawing.el, {
    fragment: SMOCK_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.8,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)]);
      still();
      loop.redraw();
    },
  });
  drawing.el.append(specimen);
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
