import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount, MotionProps } from "../../../lib/types";

export interface LaminateEdgeProps extends MotionProps {
  /** The shape of the cut through the bonded layers. */
  cut: "square" | "mitre" | "offcut";
  /** The number of bonded layers, either three or five. */
  layers: number;
  /** The speed of the grazing light, from 0.25 to 1.5. */
  speed: number;
}

export const defaults: LaminateEdgeProps = {
  cut: "square",
  layers: 5,
  speed: 0.85,
  paused: false,
  time: null,
  seed: 1,
};

const LAMINATE_EDGE_FRAGMENT = `${DITHER}${TONE}
  uniform float u_cut;
  uniform float u_layers;
  uniform float u_speed;

  const vec3 laminateRight = vec3(0.8660254, 0.5, 0.0);
  const vec3 laminateUp = vec3(-0.25, 0.4330127, 0.8660254);
  const vec3 laminateEye = vec3(0.4330127, -0.75, 0.5);
  const float laminateTop = 0.285;
  const float laminateBase = -0.345;

  float laminateFootprint(vec2 p) {
    if (u_cut > 1.5) {
      vec2 q = (p - vec2(-0.07, 0.0)) / vec2(1.12, 0.65);
      return max((length(q) - 1.0) * 0.65, -p.x - 0.95);
    }
    float perimeter = max(abs(p.x) - 1.05, abs(p.y) - 0.60);
    if (u_cut > 0.5) perimeter = max(perimeter, dot(p, vec2(0.7071068, -0.7071068)) - 0.733);
    return perimeter;
  }

  void laminatePlane(vec3 origin, vec3 ray, vec2 direction, float plane, inout float nearest, inout vec3 normal) {
    float toward = dot(ray.xy, direction);
    if (toward >= -0.0001) return;
    float hit = (plane - dot(origin.xy, direction)) / toward;
    if (hit >= nearest || hit < 0.0) return;
    vec3 at = origin + ray * hit;
    if (at.z < laminateBase || at.z > laminateTop || laminateFootprint(at.xy) > 0.002) return;
    nearest = hit;
    normal = vec3(direction, 0.0);
  }

  void main() {
    float fit = min(u_resolution.x / 2.95, u_resolution.y / 1.98);
    vec2 view = (gl_FragCoord.xy - u_resolution * 0.5) / fit;
    vec3 origin = view.x * laminateRight + view.y * laminateUp + 3.0 * laminateEye;
    vec3 ray = -laminateEye;
    float topHit = (laminateTop - origin.z) / ray.z;
    vec2 topPoint = (origin + topHit * ray).xy;
    float nearest = laminateFootprint(topPoint) <= 0.0 ? topHit : 100.0;
    vec3 normal = vec3(0.0, 0.0, 1.0);

    if (u_cut < 1.5) {
      laminatePlane(origin, ray, vec2(1.0, 0.0), 1.05, nearest, normal);
      laminatePlane(origin, ray, vec2(0.0, -1.0), 0.60, nearest, normal);
      if (u_cut > 0.5) {
        laminatePlane(origin, ray, vec2(0.7071068, -0.7071068), 0.733, nearest, normal);
      }
    } else {
      vec2 q = (origin.xy - vec2(-0.07, 0.0)) / vec2(1.12, 0.65);
      vec2 travel = ray.xy / vec2(1.12, 0.65);
      float a = dot(travel, travel);
      float b = dot(q, travel);
      float c = dot(q, q) - 1.0;
      float discriminant = b * b - a * c;
      if (discriminant >= 0.0) {
        float hit = (-b - sqrt(discriminant)) / a;
        vec3 at = origin + ray * hit;
        if (hit < nearest && at.x >= -0.95 && at.z >= laminateBase && at.z <= laminateTop) {
          nearest = hit;
          normal = vec3(normalize((q + hit * travel) / vec2(1.12, 0.65)), 0.0);
        }
      }
    }

    if (nearest > 99.0) {
      pica_color = pica_tone(0.0, u_fg, 20.0);
      return;
    }
    vec3 p = origin + nearest * ray;
    float direction = -0.96 + sin(u_time * u_speed * 0.77 + 0.16) * 1.11;
    vec3 light = normalize(vec3(cos(direction), sin(direction), 0.58));
    float lightInk = dot(u_fg.rgb, vec3(0.213, 0.715, 0.072)) > 0.50 ? 1.0 : -1.0;
    float faceLight = lightInk * (dot(light, normal) - 0.44);
    float tone;
    if (normal.z > 0.5) {
      float fold = 1.0 - smoothstep(0.008, 0.067, -laminateFootprint(p.xy));
      float fibre = pica_random(floor(vec2(p.x * 28.0, (p.y + p.x * 0.13) * 147.0)));
      tone = 0.197 + 0.044 * fibre + 0.10 * fold + faceLight * (0.04 + 0.24 * fold);
    } else {
      float height = laminateTop - laminateBase;
      float band = clamp((p.z - laminateBase) / height, 0.0, 0.9995) * u_layers;
      float seam = abs(fract(band + 0.5) - 0.5);
      float adhesive = 1.0 - smoothstep(0.030, 0.072 + u_layers / (fit * height), seam);
      float veneer = mod(floor(band), 2.0);
      float tangential = dot(p.xy, vec2(-normal.y, normal.x));
      float tooth = pica_random(floor(vec2(tangential * 33.0, p.z * 160.0)));
      float ribs = 0.5 + 0.5 * cos(p.z * 140.0 + sin(tangential * 19.0) * 0.44);
      float bevel = smoothstep(laminateTop - 0.049, laminateTop, p.z);
      float bandLight = (1.0 - smoothstep(0.022, 0.47, abs(tangential - sin(direction + 0.25) * 1.18)));
      tone = 0.32 + veneer * 0.16 + 0.052 * tooth + (1.0 - veneer) * 0.038 * ribs;
      tone += faceLight * (0.31 + veneer * 0.17) + lightInk * bandLight * (0.09 + 0.16 * veneer);
      tone = mix(tone, tone * 0.60 + 0.075, 0.80 * adhesive);
      tone += bevel * (0.072 + 0.15 * abs(faceLight));
    }
    pica_color = pica_tone(clamp(tone, 0.05, 0.85), u_fg, 20.0);
  }
`;

type LaminatePoint = readonly [number, number];

function laminateBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

function laminateProfile(cut: LaminateEdgeProps["cut"]): LaminatePoint[] {
  if (cut === "offcut") {
    const start = Math.acos(-0.88 / 1.12);
    return Array.from({ length: 11 }, (_, i) => {
      const angle = -start + 2 * start * i / 10;
      return [-0.07 + Math.cos(angle) * 1.12, Math.sin(angle) * 0.65];
    });
  }
  if (cut === "mitre") return [[-1.05, -0.60], [0.44, -0.60], [1.05, 0.014], [1.05, 0.60], [-1.05, 0.60]];
  return [[-1.05, -0.60], [1.05, -0.60], [1.05, 0.60], [-1.05, 0.60]];
}

export const mount: Mount<LaminateEdgeProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const drawing = layer(host, "under");
  const still = document.createElement("div");
  still.setAttribute("data-pica", "");
  still.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;pointer-events:none";

  const layerCount = (): number => props.layers >= 4 ? 5 : 3;
  const uniforms = (): Record<string, number> => ({
    u_cut: props.cut === "mitre" ? 1 : props.cut === "offcut" ? 2 : 0,
    u_layers: layerCount(),
    u_speed: laminateBound(props.speed, defaults.speed, 0.25, 1.5),
    u_seed: Math.round(laminateBound(props.seed, defaults.seed, 1, 99)),
  });

  function syncStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.95, host.clientHeight / 1.98);
    still.style.width = 2.95 * scale + "px";
    still.style.height = 1.98 * scale + "px";
    const profile = laminateProfile(props.cut);
    const paint = (tone: number): string => `color-mix(in srgb,${cssVar("fg")} ${tone}%,transparent)`;
    const location = ([x, y]: LaminatePoint, z: number) =>
      `${(1.475 + 0.866 * x + 0.5 * y) * scale}px ${(0.99 + 0.25 * x - 0.433 * y - 0.866 * z) * scale}px`;
    function face(points: string[], tone: number): HTMLElement {
      const node = document.createElement("div");
      node.setAttribute("data-pica", "");
      const grain = `repeating-linear-gradient(0deg,transparent 0 2px,${paint(4)} 2px 3px,transparent 3px 5px)`;
      node.style.cssText = `position:absolute;inset:0;clip-path:polygon(${points.join(",")});background:${grain},${paint(tone)}`;
      return node;
    }
    const pieces: HTMLElement[] = [];
    const count = layerCount();
    profile.forEach((a, index) => {
      const b = profile[(index + 1) % profile.length]!;
      const facing = 0.433 * (b[1] - a[1]) + 0.75 * (b[0] - a[0]);
      if (facing <= 0.0001) return;
      for (let i = 0; i < count; i++) {
        const bottom = -0.345 + 0.63 * i / count;
        const top = -0.345 + 0.63 * (i + 1) / count;
        pieces.push(face([location(a, bottom), location(b, bottom), location(b, top), location(a, top)], i % 2 ? 51 : 34));
        const join = top - 0.018;
        pieces.push(face([location(a, join), location(b, join), location(b, top), location(a, top)], 27));
      }
    });
    pieces.push(face(profile.map((point) => location(point, 0.285)), 26));
    still.replaceChildren(...pieces);
  }

  const shader = createShader(drawing.el, {
    fragment: LAMINATE_EDGE_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.85,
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
    fps: 21,
    paused: props.paused,
    time: props.time,
    still: 1700,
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
