import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import { createRng } from "../../../lib/rng";
import type { MotionProps, Mount } from "../../../lib/types";

export interface FrostFrontProps extends MotionProps {
  /** Choose which part of the pane feeds the frost. */
  source: "corner" | "edge" | "frame";
  /** Maximum inward reach of the frost stems in pane units. */
  extent: number;
  /** Relative length and thickness of the side branches. */
  branchScale: number;
  /** Growth and retreat pace, where zero holds a still frame. */
  speed: number;
}

export const defaults: FrostFrontProps = {
  source: "corner",
  extent: 0.86,
  branchScale: 1,
  speed: 0.8,
  paused: false,
  time: null,
  seed: 1,
};

const FROST_FRAGMENT = `${DITHER}${TONE}
  uniform vec2 u_css_size;
  uniform float u_source;
  uniform float u_speed;
  uniform float u_count;
  uniform float u_ice[208];

  vec2 frostUnpackPoint(float value) {
    return (vec2(floor(value / 4096.0), mod(value, 4096.0)) - vec2(1200.0, 900.0)) / 1000.0;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float scale = min(u_css_size.x / 2.64, u_css_size.y / 1.95);
    vec2 p = (uv - 0.5) * u_css_size / max(1.0, scale);
    vec2 edge = vec2(1.11, 0.73) - abs(p);
    float inset = min(edge.x, edge.y);
    float pixel = u_css_size.x / u_resolution.x / max(1.0, scale);
    if (inset < -4.0 * pixel) {
      pica_color = pica_tone(0.0, u_fg, 12.0);
      return;
    }

    float rail = 1.0 - smoothstep(0.007, 0.014 + pixel, abs(inset));
    float second = 1.0 - smoothstep(0.005, 0.013, abs(inset - 0.045));
    float region;
    if (u_source < 0.5) region = 1.0 - smoothstep(0.1, 0.85, length(p - vec2(-1.11, 0.73)));
    else if (u_source < 1.5) region = smoothstep(0.27, 0.73, p.y);
    else region = 1.0 - smoothstep(0.0, 0.32, max(0.0, inset));
    float glaze = 0.105 * region * smoothstep(-pixel, pixel, inset);
    float rim = rail * 0.32 + second * 0.05;
    float grown = 0.64 + 0.36 * sin(u_time * u_speed * 0.58 + 0.38);
    float depth = 0.0;
    if (inset >= -pixel && (u_source > 1.5 || (u_source > 0.5 ? p.y > -0.42 : p.x < 0.42 && p.y > -0.47))) {
      for (int i = 0; i < 52; i++) {
        if (float(i) >= u_count) break;
        int base = i * 4;
        float clock = u_ice[base + 2];
        float begin = floor(clock / 1024.0) / 512.0;
        if (grown <= begin) continue;
        float end = mod(clock, 1024.0) / 512.0;
        vec2 a = frostUnpackPoint(u_ice[base]);
        vec2 b = frostUnpackPoint(u_ice[base + 1]);
        float fraction = clamp((grown - begin) / max(0.001, end - begin), 0.0, 1.0);
        b = mix(a, b, fraction);
        float material = u_ice[base + 3];
        float originalWidth = floor(material / 1024.0) / 8192.0;
        float crystalTone = mod(material, 1024.0) / 512.0;
        float pad = originalWidth * 1.8 + pixel;
        if (any(lessThan(p, min(a, b) - pad)) || any(greaterThan(p, max(a, b) + pad))) continue;
        vec2 line = b - a;
        float along = clamp(dot(p - a, line) / max(0.0000001, dot(line, line)), 0.0, 1.0);
        float distance = length(p - a - along * line);
        float width = max(0.57 * pixel, originalWidth * (1.0 - 0.62 * along * fraction));
        float center = 1.0 - smoothstep(width * 0.55, width + pixel * 0.48, distance);
        float shoulder = 1.0 - smoothstep(width * 0.90, width * 1.55 + pixel * 0.2, distance);
        depth = max(depth, (0.45 * center + 0.12 * shoulder) * crystalTone);
      }
    }

    float tone = max(rim, glaze + depth * (1.0 - 0.43 * glaze));
    pica_color = pica_tone(tone, u_fg, 15.0);
  }
`;

type FrostPoint = readonly [number, number];
type FrostStem = readonly [FrostPoint, number, number];
type FrostSprig = readonly [number, number, number, number, number, number, number, number];

function frostBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

function frostAdvance(point: FrostPoint, angle: number, span: number): FrostPoint {
  return [
    Math.max(-1.11, Math.min(1.11, point[0] + Math.cos(angle) * span)),
    Math.max(-0.73, Math.min(0.73, point[1] + Math.sin(angle) * span)),
  ];
}

function frostMix(a: FrostPoint, b: FrostPoint, t: number): FrostPoint {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function frostBranchwork(props: FrostFrontProps): FrostSprig[] {
  const extent = frostBound(props.extent, defaults.extent, 0.38, 1.02);
  const branch = frostBound(props.branchScale, defaults.branchScale, 0.65, 1.30);
  const seed = Math.round(frostBound(props.seed, defaults.seed, 1, 99));
  const rng = createRng(seed);
  const roots: readonly FrostStem[] = props.source === "edge"
    ? [[[-0.88, 0.73], -1.22, 0.79], [[-0.35, 0.73], -1.80, 0.74], [[0.23, 0.73], -1.12, 0.84], [[0.87, 0.73], -2.05, 0.69]]
    : props.source === "frame"
      ? [[[-1.11, 0.44], -0.12, 0.56], [[-1.11, -0.49], 0.48, 0.56], [[1.11, 0.45], -2.74, 0.54], [[1.11, -0.45], 2.89, 0.59]]
      : [[[-1.11, 0.62], -0.28, 1.08], [[-0.76, 0.73], -1.27, 0.85], [[-1.11, 0.29], 0.18, 0.66]];
  const sprigs: FrostSprig[] = [];
  const add = (a: FrostPoint, b: FrostPoint, first: number, last: number, width: number, tone: number): void => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.013) return;
    sprigs.push([a[0], a[1], b[0], b[1], first, last, width, tone]);
  };

  for (const [root, direction, relativeSize] of roots) {
    const span = extent * relativeSize * (0.91 + rng() * 0.18);
    const waypoints: FrostPoint[] = [root];
    const heading: number[] = [];
    const times = [0, 0.30, 0.55, 0.80];
    for (let part = 0; part < 3; part++) {
      const bearing = direction + (rng() - 0.5) * 0.28;
      const start = waypoints[part]!;
      const end = frostAdvance(start, bearing, span * (part === 0 ? 0.40 : part === 1 ? 0.34 : 0.26));
      add(start, end, times[part]!, times[part + 1]!, (0.014 - part * 0.003) * branch, 1);
      heading.push(bearing);
      waypoints.push(end);
    }

    for (let leaf = 0; leaf < 5; leaf++) {
      const part = leaf < 2 ? 0 : leaf < 4 ? 1 : 2;
      const u = leaf % 2 === 0 ? 0.40 : 0.87;
      const stemPoint = frostMix(waypoints[part]!, waypoints[part + 1]!, u);
      const side = leaf % 2 === 0 ? 1 : -1;
      const bearing = heading[part]! + side * (0.88 + rng() * 0.32);
      const first = times[part]! + (times[part + 1]! - times[part]!) * u;
      const length = span * (0.29 - leaf * 0.028 + rng() * 0.065) * branch;
      const end = frostAdvance(stemPoint, bearing, length);
      if (Math.hypot(stemPoint[0] - end[0], stemPoint[1] - end[1]) < 0.013) continue;
      add(stemPoint, end, first, first + 0.22, 0.0085 * branch, 0.87);

      const knot = frostMix(stemPoint, end, 0.57);
      const tip = frostAdvance(knot, bearing - side * (0.82 + 0.28 * rng()), length * 0.42);
      add(knot, tip, first + 0.22 * 0.57, first + 0.27, 0.0052 * branch, 0.77);
    }
  }
  return sprigs;
}

// Pack pairs of small integers that remain exact in WebGL float uniforms.
// This fits all four stems within the minimum fragment uniform capacity.
function frostPack(sprigs: readonly FrostSprig[]): number[] {
  const point = (x: number, y: number): number =>
    (Math.round(x * 1000) + 1200) * 4096 + Math.round(y * 1000) + 900;
  return sprigs.flatMap(([ax, ay, bx, by, begin, end, width, tone]) => [
    point(ax, ay), point(bx, by),
    Math.round(begin * 512) * 1024 + Math.round(end * 512),
    Math.round(width * 8192) * 1024 + Math.round(tone * 512),
  ]);
}

export const mount: Mount<FrostFrontProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let sprigs = frostBranchwork(props);
  let packed = frostPack(sprigs);
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");
  const glass = document.createElement("div");
  glass.setAttribute("data-pica", "");
  const fg = cssVar("fg");
  const ink = (n: number): string => `color-mix(in srgb,${fg} ${n}%,transparent)`;
  glass.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px solid ${ink(32)};box-sizing:border-box;pointer-events:none`;

  function size(): readonly number[] {
    return [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
  }

  function uniforms(): Record<string, number | readonly number[]> {
    return {
      u_css_size: size(),
      u_source: props.source === "edge" ? 1 : props.source === "frame" ? 2 : 0,
      u_speed: frostBound(props.speed, defaults.speed, 0, 1.5),
      u_count: sprigs.length,
      u_ice: packed,
    };
  }

  function still(): void {
    glass.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.64, host.clientHeight / 1.95);
    glass.style.width = 2.22 * scale + "px";
    glass.style.height = 1.46 * scale + "px";
    glass.style.background = props.source === "edge"
      ? `linear-gradient(${ink(13)},transparent 33%)`
      : props.source === "frame"
        ? `linear-gradient(90deg,${ink(12)},transparent 20%,transparent 80%,${ink(12)})`
        : `radial-gradient(ellipse at top left,${ink(21)},transparent 51%)`;
    const lines = sprigs.map(([ax, ay, bx, by, , , width, tone]) => {
      const node = document.createElement("div");
      node.setAttribute("data-pica", "");
      const span = Math.hypot(bx - ax, by - ay) * scale;
      const angle = Math.atan2(ay - by, bx - ax);
      node.style.cssText = `position:absolute;left:${(ax + 1.11) * scale}px;top:${(0.73 - ay) * scale}px;width:${span}px;height:${Math.max(1, width * scale)}px;transform-origin:0 50%;transform:rotate(${angle}rad);background:${ink(Math.round(38 * tone))}`;
      return node;
    });
    glass.replaceChildren(...lines);
  }

  const shader = createShader(drawing.el, {
    fragment: FROST_FRAGMENT,
    fallback: cssVar("bg"),
    uniforms: uniforms(),
    maxDpr: 0.77,
    onInvalidate: () => {
      if (!live || !loop) return;
      shader.set("u_css_size", size());
      still();
      loop.redraw();
    },
  });
  drawing.el.append(glass);
  still();
  loop = createLoop({
    el: host,
    fps: 17,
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
      const before = props;
      props = { ...props, ...next };
      if (before.source !== props.source || before.extent !== props.extent || before.branchScale !== props.branchScale || before.seed !== props.seed) {
        sprigs = frostBranchwork(props);
        packed = frostPack(sprigs);
      }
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
