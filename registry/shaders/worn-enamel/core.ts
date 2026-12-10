import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface WornEnamelProps extends MotionProps {
  /** Choose where the outer enamel is chipped away. */
  placement: "corner" | "rim" | "side";
  /** Amount of the painted face that the connected edge chips expose. */
  wear: number;
  /** Pace of the raking light, where zero holds a still frame. */
  speed: number;
}

export const defaults: WornEnamelProps = {
  placement: "corner",
  wear: 0.64,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const ENAMEL_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_placement;
  uniform float u_wear;
  uniform float u_speed;

  float enamelFacet(float around, float count, float salt) {
    float x = around * count;
    float cell = floor(x);
    float a = pica_random(vec2(mod(cell, count), salt));
    float b = pica_random(vec2(mod(cell + 1.0, count), salt));
    return mix(a, b, fract(x));
  }

  float enamelArc(float a, float b) {
    return abs(fract(a - b + 0.5) - 0.5);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float scale = min(u_css_size.x / 2.66, u_css_size.y / 1.94);
    vec2 world = (uv - 0.5) * u_css_size / max(1.0, scale);
    vec2 pose = mat2(0.9848, -0.17365, 0.17365, 0.9848) * world;
    vec2 p = pose * vec2(1.0, 1.07);
    vec2 a = abs(p);
    float inset = -max(max(a.x - 1.05, a.y - 0.64), (a.x + a.y - 1.545) * 0.7071);
    float matte = smoothstep(-0.003, 0.003, inset);
    float around = atan(p.y * 1.58, p.x + 0.00001) / 6.283185 + 0.5;

    float coarse = enamelFacet(around, 25.0, 11.0);
    float fractures = enamelFacet(around, 81.0, 37.0);
    float tooth = enamelFacet(around, 196.0, 53.0);
    float damaged;
    if (u_placement < 0.5) {
      damaged = 1.0 - smoothstep(0.02, 0.185, enamelArc(around, 0.36));
      damaged *= 0.62 + 0.38 * coarse;
    } else if (u_placement < 1.5) {
      damaged = 0.17 + 0.54 * coarse * coarse;
    } else {
      damaged = (1.0 - smoothstep(0.025, 0.105, enamelArc(around, 0.035))) * 0.85;
    }
    // Every tear is an interval from the exposed edge in toward the paint.
    // The largest fracture has its own geometry, with tooth only at its lip.
    float loss = u_wear * damaged * (0.045 + 0.25 * coarse * coarse + 0.102 * fractures + 0.019 * tooth);
    float bare = 1.0 - smoothstep(loss - 0.003, loss + 0.004, inset);
    float paintCut = (1.0 - smoothstep(0.002, 0.014, abs(loss - inset))) * smoothstep(0.011, 0.030, loss);
    float shoulder = exp(-abs(inset - 0.059) * 25.0);
    float height = 0.043 * shoulder + 0.013 * dot(p, p) - 0.020 * bare;
    vec2 slope = vec2(dFdx(height), dFdy(height)) * max(1.0, scale) * u_resolution / u_css_size;
    vec3 normal = normalize(vec3(-slope, 1.0));
    float azimuth = -1.16 + 1.38 * sin(u_time * u_speed * 0.61 + 0.20);
    vec3 light = normalize(vec3(cos(azimuth), sin(azimuth), 0.44));
    vec3 halfRay = normalize(light + vec3(0.0, 0.0, 1.0));
    float diffuse = dot(normal, light);
    float glint = pow(max(0.0, dot(normal, halfRay)), 18.0);
    float direction = dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)) > 0.50 ? 1.0 : -1.0;

    vec2 score = vec2(p.x + p.y * 0.37, p.y - p.x * 0.37);
    float brush = pica_random(floor(score * vec2(44.0, 540.0)) + vec2(19.0, 7.0));
    float enamel = 0.14 + shoulder * (0.13 + glint * 0.10)
      + direction * (diffuse - 0.42) * (0.08 + shoulder * 0.24);
    float metal = 0.40 + brush * 0.055 + direction * (diffuse - 0.42) * 0.33;
    float edge = 1.0 - smoothstep(0.001, 0.014, inset);
    float tone = mix(enamel, metal, bare) + 0.13 * paintCut + 0.17 * edge;
    pica_color = pica_tone(clamp(tone, 0.0, 0.72) * matte, u_fg, 13.0);
  }
`;

function enamelClamp(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<WornEnamelProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const plate = document.createElement("div");
  const chip = document.createElement("div");
  plate.setAttribute("data-pica", "");
  chip.setAttribute("data-pica", "");
  const fg = cssVar("fg");
  const ink = (n: number): string => `color-mix(in srgb,${fg} ${n}%,transparent)`;
  const profile = "polygon(10% 0,90% 0,100% 15%,100% 85%,90% 100%,10% 100%,0 85%,0 15%)";
  plate.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-10deg);clip-path:${profile};background:${ink(31)};pointer-events:none`;
  const face = document.createElement("div");
  face.setAttribute("data-pica", "");
  face.style.cssText = `position:absolute;inset:3%;clip-path:${profile};background:${ink(14)}`;
  chip.style.cssText = `position:absolute;inset:0;background:${ink(24)}`;
  plate.append(face, chip);

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: size(),
      u_placement: props.placement === "rim" ? 1 : props.placement === "side" ? 2 : 0,
      u_wear: enamelClamp(props.wear, defaults.wear, 0.2, 0.9),
      u_speed: enamelClamp(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(enamelClamp(props.seed, defaults.seed, 1, 99)),
    };
  }

  function still(): void {
    plate.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.66, host.clientHeight / 1.94);
    plate.style.width = 2.1 * scale + "px";
    plate.style.height = 1.2 * scale + "px";
    const width = Math.round(enamelClamp(props.wear, defaults.wear, 0.2, 0.9) * 19);
    const inner = 100 - width;
    chip.style.clipPath = props.placement === "side"
      ? `polygon(0 12%,${width}% 25%,${width / 2}% 39%,${width}% 49%,4% 67%,0 76%)`
      : props.placement === "rim"
        ? "polygon(0 0,100% 0,100% 100%,0 100%,0 0,5% 7%,5% 90%,92% 92%,96% 15%,90% 7%,5% 7%)"
        : `polygon(100% 30%,${inner + 3}% 64%,${inner}% 65%,${inner + 2}% 78%,${inner - 2}% 82%,63% 92%,53% 100%,100% 100%)`;
  }

  const shader = createShader(drawing.el, {
    fragment: ENAMEL_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.85,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      still();
      loop.redraw();
    },
  });
  drawing.el.append(plate);
  still();
  loop = createLoop({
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
