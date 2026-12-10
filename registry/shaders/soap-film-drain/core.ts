import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface SoapFilmDrainProps extends MotionProps {
  /** Choose the shape and number of loops that hold the film. */
  frame: "tall" | "wide" | "twin";
  /** Width of the interference bands at the middle of the film. */
  breadth: number;
  /** Rate of downward drainage, where zero holds a still frame. */
  speed: number;
}

export const defaults: SoapFilmDrainProps = {
  frame: "tall",
  breadth: 0.59,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const SOAP_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_frame;
  uniform float u_breadth;
  uniform float u_speed;

  float soapSegment(vec2 p, vec2 a, vec2 b) {
    vec2 v = b - a;
    return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0));
  }

  float soapCell(vec2 p, vec2 radii, float salt, bool wide) {
    vec2 q = p / radii;
    // A broad oblong has flatter sides than the circular hand loop.
    vec2 r = wide ? max(abs(p) - vec2(0.34, 0.0), 0.0) / vec2(radii.x - 0.34, radii.y) : abs(q);
    float lip = (length(r) - 1.0) * min(radii.x, radii.y);
    if (lip > 0.025) return 0.0;
    float drift = u_time * u_speed * 0.53;
    float seedBend = pica_random(vec2(salt, 6.0)) - 0.5;
    float across = clamp(q.x, -1.0, 1.0);
    float down = clamp(0.5 - q.y * 0.5, 0.0, 1.0);
    float meniscus = across * across * (0.14 + 0.18 * down);
    float slant = across * (0.15 + 0.16 * seedBend);
    float sag = 0.13 * sin(3.7 * across + salt) * sin(3.14159 * down);
    float thickness = 0.53 * down + 0.92 * down * down + meniscus + slant + sag;
    // Thickness increases toward the lower meniscus. A constant phase
    // therefore travels downward, covering less distance near the base.
    float cycle = thickness * (2.8 + (1.0 - u_breadth) * 2.7) - drift + salt * 0.093;
    float roundBand = 0.5 + 0.5 * cos(6.283185 * cycle);
    float seam = smoothstep(0.76, 0.98, roundBand);
    float film = 0.085 + 0.25 * roundBand + 0.14 * seam + 0.14 * down;
    float low = smoothstep(0.10, 0.30, down + across * across * 0.13 + slant * 0.25);
    bool bright = dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)) > 0.5;
    film = mix(bright ? 0.035 : 0.27, film, low);
    float filmMask = 1.0 - smoothstep(-0.019, -0.010, lip);
    float wire = 1.0 - smoothstep(0.008, 0.018, abs(lip));
    float side = smoothstep(-0.3, 0.35, -q.x + q.y * 0.42);
    return filmMask * film + wire * mix(0.37, 0.66, side);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float outerWidth = u_frame < 0.5 ? 1.54 : 2.65;
    float scale = min(u_css_size.x / outerWidth, u_css_size.y / 2.02);
    vec2 p = (uv - 0.5) * u_css_size / max(scale, 1.0);
    float tone;
    float stem;
    if (u_frame < 0.5) {
      tone = soapCell(p - vec2(0.0, 0.10), vec2(0.52, 0.68), 7.0, false);
      stem = soapSegment(p, vec2(0.0, -0.58), vec2(0.0, -0.87));
    } else if (u_frame < 1.5) {
      tone = soapCell(p - vec2(0.0, 0.10), vec2(1.03, 0.50), 7.0, true);
      stem = soapSegment(p, vec2(0.0, -0.40), vec2(0.0, -0.76));
    } else {
      float left = soapCell(p - vec2(-0.52, 0.13), vec2(0.51, 0.63), 11.0, false);
      float right = soapCell(p - vec2(0.53, 0.00), vec2(0.42, 0.50), 23.0, false);
      tone = max(left, right);
      float a = soapSegment(p, vec2(-0.52, -0.5), vec2(0.0, -0.76));
      float b = soapSegment(p, vec2(0.53, -0.50), vec2(0.0, -0.76));
      stem = min(min(a, b), soapSegment(p, vec2(0.0, -0.76), vec2(0.0, -0.88)));
    }
    tone = max(tone, 0.55 * (1.0 - smoothstep(0.008, 0.016, stem)));
    pica_color = pica_tone(clamp(tone, 0.0, 0.76), u_fg, 12.0);
  }
`;

function soapClamp(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<SoapFilmDrainProps> = (host, initial = {}) => {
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
  fallback.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const fg = cssVar("fg");
  const mixInk = (n: number): string => `color-mix(in srgb,${fg} ${n}%,transparent)`;
  function bulb(): HTMLDivElement {
    const part = document.createElement("div");
    part.setAttribute("data-pica", "");
    part.style.cssText = `position:absolute;box-sizing:border-box;border:2px solid ${mixInk(52)};background:radial-gradient(ellipse at 22% -33%,transparent 21%,${mixInk(37)} 42%,${mixInk(13)} 58%,${mixInk(46)} 71%,${mixInk(19)} 83%,${mixInk(42)} 96%)`;
    fallback.append(part);
    return part;
  }
  const main = bulb();
  const second = bulb();

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)],
      u_frame: props.frame === "wide" ? 1 : props.frame === "twin" ? 2 : 0,
      u_breadth: soapClamp(props.breadth, defaults.breadth, 0.3, 0.85),
      u_speed: soapClamp(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(soapClamp(props.seed, defaults.seed, 1, 99)),
    };
  }

  function still(): void {
    fallback.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const tall = props.frame !== "wide" && props.frame !== "twin";
    const twin = props.frame === "twin";
    const scale = Math.min(host.clientWidth / (tall ? 1.54 : 2.65), host.clientHeight / 2.02);
    const place = (part: HTMLDivElement, x: number, y: number, width: number, height: number): void => {
      part.style.width = width * scale + "px";
      part.style.height = height * scale + "px";
      part.style.left = `calc(50% + ${(x - width / 2) * scale}px)`;
      part.style.top = `calc(50% + ${(-y - height / 2) * scale}px)`;
    };
    place(main, twin ? -0.52 : 0, 0.10, tall || twin ? 1.04 : 2.06, tall || twin ? 1.34 : 1);
    main.style.borderRadius = tall || twin ? "50%" : 0.5 * scale + "px";
    second.style.display = twin ? "block" : "none";
    second.style.borderRadius = "50%";
    if (twin) place(second, 0.53, 0, 0.84, 1);
  }

  const shader = createShader(drawing.el, {
    fragment: SOAP_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.85,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)]);
      still();
      loop.redraw();
    },
  });
  drawing.el.append(fallback);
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
