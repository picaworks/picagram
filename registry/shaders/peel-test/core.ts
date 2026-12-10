import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PeelTestProps extends MotionProps {
  /** Select a broad sheet, a lifted corner, or a narrow tape strip. */
  structure: "full" | "corner" | "strip";
  /** Control how far the lifted material turns back around its curved shoulder. */
  curl: number;
  /** Control how far the contact line advances across the specimen. */
  travel: number;
  /** Set the lift and return speed, where zero holds a still frame. */
  speed: number;
}

export const defaults: PeelTestProps = {
  structure: "full",
  curl: 0.7,
  travel: 0.7,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const PEEL_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_structure;
  uniform float u_curl;
  uniform float u_travel;
  uniform float u_speed;

  const float peelZ = 0.018;
  const vec2 peelBoard = vec2(1.07, 0.69);
  const vec3 peelRight = vec3(0.9063, 0.4226, 0.0);
  const vec3 peelUp = vec3(-0.3237, 0.6943, 0.6428);
  const vec3 peelEye = vec3(0.2717, -0.5826, 0.7660);

  bool peelInside(vec2 p, vec2 halfSize) {
    return all(lessThanEqual(abs(p), halfSize));
  }

  vec2 peelLocal(vec2 p, vec2 axis) {
    return vec2(dot(p, axis), dot(p, vec2(-axis.y, axis.x)));
  }

  vec2 peelWorld(vec2 p, vec2 axis) {
    return p.x * axis + p.y * vec2(-axis.y, axis.x);
  }

  // The original flat coordinates crop one continuous cylinder to the actual
  // sheet outline. For a corner lift that outline makes a tapered free edge.
  float peelCurlTone(vec3 hit, vec3 ray, vec2 axis, vec2 film, float hinge, float radius) {
    float turn = atan(hinge - hit.x, peelZ + radius - hit.z);
    if (turn < 0.0) turn += 6.283185;
    if (turn > 4.0) return -1.0;
    vec2 source = peelWorld(vec2(hinge - radius * turn, hit.y), axis);
    if (!peelInside(source, film)) return -1.0;
    vec3 normal = vec3(sin(turn), 0.0, cos(turn));
    bool underside = dot(normal, -ray) < 0.0;
    if (underside) normal = -normal;
    vec3 light = normalize(vec3(peelLocal(vec2(-0.53, -0.31), axis), 0.73));
    float lightInk = max(0.0, dot(normal, light));
    float facing = max(0.0, dot(normal, -ray));
    vec2 border = film - abs(source);
    float edge = 1.0 - smoothstep(0.001, 0.013, min(border.x, border.y));
    float material = underside ? 0.33 : 0.23;
    return material + 0.29 * lightInk + 0.12 * (1.0 - facing) + 0.13 * edge;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float scale = min(u_css_size.x / 2.75, u_css_size.y / 2.15);
    vec2 view = (uv - 0.5) * u_css_size / max(1.0, scale) + vec2(0.0, 0.05);
    vec3 origin = view.x * peelRight + view.y * peelUp + 3.0 * peelEye;
    vec3 ray = -peelEye;
    vec2 film = vec2(0.97, u_structure > 1.5 ? 0.22 : 0.60);
    vec2 axis = u_structure > 0.5 && u_structure < 1.5 ? vec2(0.8192, 0.5736) : vec2(1.0, 0.0);

    float stroke = u_speed == 0.0 ? 0.78 : 0.5 + 0.5 * sin(u_time * u_speed * 0.78 + 0.21);
    float exposed = 0.30 + u_travel * (0.37 + 0.49 * stroke);
    float hinge = exposed - dot(film, axis);
    float radius = exposed / (2.06 + 1.62 * u_curl);

    float tone = 0.0;
    float nearHit = 100.0;
    float floorTime = -origin.z / ray.z;
    vec2 floorPoint = (origin + ray * floorTime).xy;
    if (peelInside(floorPoint, peelBoard)) {
      nearHit = floorTime;
      vec2 edge = peelBoard - abs(floorPoint);
      float grit = pica_random(floor(floorPoint * vec2(100.0, 130.0)));
      vec2 ground = peelLocal(floorPoint, axis);
      bool belowFlap = peelInside(peelWorld(vec2(hinge - 0.045, ground.y), axis), film);
      float shadow = belowFlap ? smoothstep(hinge - radius * 1.4, hinge - 0.018, ground.x)
        * (1.0 - smoothstep(hinge - 0.018, hinge, ground.x)) : 0.0;
      tone = 0.12 + 0.055 * grit + 0.24 * shadow;
      tone += (1.0 - smoothstep(0.002, 0.007, min(edge.x, edge.y))) * 0.19;
    } else {
      float frontTime = (-peelBoard.y - origin.y) / ray.y;
      vec3 front = origin + frontTime * ray;
      if (front.z <= 0.0 && front.z >= -0.064 && abs(front.x) <= peelBoard.x) {
        nearHit = frontTime;
        tone = 0.32 + front.z * 1.4;
      }
      float endTime = (peelBoard.x - origin.x) / ray.x;
      vec3 end = origin + endTime * ray;
      if (endTime < nearHit && end.z <= 0.0 && end.z >= -0.064 && abs(end.y) <= peelBoard.y) {
        nearHit = endTime;
        tone = 0.21 + end.z * 0.8;
      }
    }

    float filmTime = (peelZ - origin.z) / ray.z;
    vec2 filmPoint = (origin + filmTime * ray).xy;
    float covered = peelLocal(filmPoint, axis).x - hinge;
    if (filmTime < nearHit && covered >= 0.0 && peelInside(filmPoint, film)) {
      nearHit = filmTime;
      vec2 rim = film - abs(filmPoint);
      float line = 1.0 - smoothstep(0.001, 0.012, min(min(rim.x, rim.y), covered));
      tone = 0.31 + 0.11 * line + 0.04 * (filmPoint.y + 0.6);
    }

    vec3 localOrigin = vec3(peelLocal(origin.xy, axis), origin.z);
    vec3 localRay = vec3(peelLocal(ray.xy, axis), ray.z);
    vec2 originFromCurl = localOrigin.xz - vec2(hinge, peelZ + radius);
    vec2 curlRay = localRay.xz;
    float a = dot(curlRay, curlRay);
    float b = dot(originFromCurl, curlRay);
    float c = dot(originFromCurl, originFromCurl) - radius * radius;
    float discriminant = b * b - a * c;
    if (discriminant >= 0.0) {
      float root = sqrt(discriminant);
      // Test the near end first, then the visible inside of the lip if it misses.
      for (int i = 0; i < 2; i++) {
        float depth = (-b + (i == 0 ? -root : root)) / a;
        if (depth >= nearHit) break;
        float curlTone = peelCurlTone(localOrigin + depth * localRay, localRay, axis, film, hinge, radius);
        if (curlTone < 0.0) continue;
        tone = curlTone;
        break;
      }
    }
    pica_color = pica_tone(tone, u_fg, 12.0);
  }
`;

function peelBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<PeelTestProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("aria-hidden", "true");
  attributes.set("role", null);
  attributes.set("aria-label", null);
  const drawing = layer(host, "under");
  function fallbackPart(parent: HTMLElement, styles: string): HTMLElement {
    const part = document.createElement("div");
    part.setAttribute("data-pica", "");
    part.style.cssText = styles;
    parent.append(part);
    return part;
  }

  const ink = (n: number): string => `color-mix(in srgb,${cssVar("fg")} ${n}%,transparent)`;
  const still = fallbackPart(drawing.el, `position:absolute;inset:0;display:none;pointer-events:none;background:${cssVar("bg")}`);
  const board = fallbackPart(still, `position:absolute;left:14%;top:36%;width:72%;height:min(35%,36vw);transform:skewY(-13deg);background:${ink(15)};border-bottom:4px solid ${ink(40)}`);
  const film = fallbackPart(board, `position:absolute;background:${ink(34)};inset:7% 5% 7% 38%`);
  const lip = fallbackPart(board, `position:absolute;left:29%;top:7%;width:10%;bottom:7%;background:linear-gradient(90deg,${ink(66)},${ink(27)} 46%,${ink(50)} 84%,${ink(24)});border-left:1px solid ${ink(76)}`);

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: size(),
      u_structure: props.structure === "corner" ? 1 : props.structure === "strip" ? 2 : 0,
      u_curl: peelBound(props.curl, defaults.curl, 0.35, 1),
      u_travel: peelBound(props.travel, defaults.travel, 0.25, 0.9),
      u_speed: peelBound(props.speed, defaults.speed, 0, 1.5),
      u_seed: Math.round(peelBound(props.seed, defaults.seed, 1, 99)),
    };
  }

  function restoreStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    const narrow = props.structure === "strip";
    const corner = props.structure === "corner";
    film.style.inset = narrow ? "32% 5% 32% 38%" : "7% 5% 7% 38%";
    film.style.clipPath = corner ? "polygon(40% 0,100% 0,100% 100%,0 100%,0 45%)" : "";
    lip.style.top = narrow ? "32%" : corner ? "35%" : "7%";
    lip.style.bottom = narrow ? "32%" : "7%";
    lip.style.transform = corner ? "translateX(105%) skewX(-34deg)" : "";
  }

  const shader = createShader(drawing.el, {
    fragment: PEEL_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.85,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      restoreStill();
      loop.redraw();
    },
  });
  drawing.el.append(still);
  restoreStill();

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
      restoreStill();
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
