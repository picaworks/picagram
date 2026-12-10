import { createShader } from "../../../lib/gl";
import { DITHER, TONE } from "../../../lib/glsl";
import { hostAttributes, layer } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar } from "../../../lib/palette";
import type { Mount, MotionProps } from "../../../lib/types";

export interface ScreenPrintPullProps extends MotionProps {
  /** The cut shape in the screen. */
  stencil: "letter" | "bars" | "seal";
  /** The density of ink passing through the mesh, from 0.5 to 0.94. */
  pigment: number;
  /** The pace of the pull and sheet feed, from 0.25 to 1.5. */
  speed: number;
}

export const defaults: ScreenPrintPullProps = {
  stencil: "letter",
  pigment: 0.78,
  speed: 0.85,
  seed: 1,
  paused: false,
  time: null,
};

const SCREEN_PULL_FRAGMENT = `${DITHER}${TONE}
  uniform float u_stencil;
  uniform float u_pigment;
  uniform float u_speed;

  float screenPullBox(vec2 p, vec2 halfSize) {
    vec2 edge = abs(p) - halfSize;
    return max(edge.x, edge.y);
  }

  float screenPullMotif(vec2 p) {
    if (u_stencil < 0.5) {
      // Solid rail-shaped strokes make a block letter with a clear interior.
      float stem = screenPullBox(p - vec2(-0.31, 0.0), vec2(0.079, 0.38));
      float cap = screenPullBox(p - vec2(0.014, 0.303), vec2(0.29, 0.077));
      float side = screenPullBox(p - vec2(0.294, 0.151), vec2(0.078, 0.23));
      float crossbar = screenPullBox(p - vec2(0.019, 0.004), vec2(0.30, 0.076));
      return min(min(stem, cap), min(side, crossbar));
    }
    if (u_stencil < 1.5) {
      float first = screenPullBox(p - vec2(-0.55, 0.12), vec2(0.16, 0.24));
      float second = screenPullBox(p - vec2(-0.10, 0.025), vec2(0.17, 0.22));
      float third = screenPullBox(p - vec2(0.46, -0.12), vec2(0.21, 0.21));
      float joint = screenPullBox(p - vec2(0.17, 0.19), vec2(0.055, 0.055));
      return min(min(first, second), min(third, joint));
    }
    float ring = abs(length(p) - 0.299) - 0.061;
    // A broken seal leaves room for a separate short cut through its center.
    ring = max(ring, -screenPullBox(p - vec2(0.29, -0.10), vec2(0.10, 0.14)));
    return min(ring, screenPullBox(p - vec2(0.03, 0.0), vec2(0.149, 0.05)));
  }

  float screenPullMask(float edge, float pixel) {
    return 1.0 - smoothstep(-pixel, pixel, edge);
  }

  void main() {
    float zoom = min(u_resolution.x / 2.95, u_resolution.y / 1.94);
    float pixel = 0.83 / zoom;
    vec2 view = (gl_FragCoord.xy - 0.5 * u_resolution) / zoom;
    vec2 p = vec2(view.x + 0.30 * view.y, (view.y + 0.025) * 1.18);
    float outer = screenPullBox(p, vec2(1.16, 0.72));
    float face = screenPullMask(outer, pixel);
    float rimDepth = screenPullMask(screenPullBox(p + vec2(-0.022, 0.068), vec2(1.16, 0.72)), pixel);
    if (max(face, rimDepth) < 0.001) {
      pica_color = pica_tone(0.0, u_fg, 18.0);
      return;
    }

    float aperture = screenPullBox(p, vec2(0.986, 0.546));
    float openMesh = screenPullMask(aperture, pixel);
    float bank = screenPullMask(outer + 0.024, pixel);
    float lip = screenPullMask(abs(aperture) - 0.013, pixel);
    float runner = screenPullMask(abs(abs(p.x) - 1.076) - 0.017, pixel);
    float rail = 0.42 + 0.15 * (face - bank) - 0.16 * lip + 0.10 * runner;
    float pin = length(vec2(abs(p.x), abs(p.y)) - vec2(1.075, 0.634));
    rail += 0.13 * screenPullMask(pin - 0.021, pixel) - 0.39 * screenPullMask(pin - 0.010, pixel);

    float phase = fract(0.15 + u_time * u_speed / 10.60);
    float pull = smoothstep(0.035, 0.625, phase);
    float liftReturn = smoothstep(0.676, 0.978, phase);
    float feed = smoothstep(0.713, 0.986, phase);
    float bladeY = mix(mix(0.694, -0.669, pull), 0.694, liftReturn);
    float paperY = p.y + feed * 1.14;
    float paperEdge = 0.524 - paperY;
    float oldPaper = smoothstep(-pixel, pixel, paperEdge);
    float sheetJoin = screenPullMask(abs(paperEdge) - 0.008, pixel);
    float sheet = 0.105 + 0.13 * sheetJoin;

    vec2 meshCell = abs(fract(p * vec2(58.0, 63.0)) - 0.5);
    float mesh = (1.0 - smoothstep(0.07, 0.19, min(meshCell.x, meshCell.y))) * 0.056;
    float trough = screenPullMask(abs(aperture + 0.016) - 0.014, pixel);
    float tone = mix(0.24 * rimDepth, mix(rail, sheet + mesh + 0.12 * trough, openMesh), face);

    // Printing is restricted to the swept area and follows the outgoing sheet.
    vec2 inkPoint = vec2(p.x, paperY);
    float cut = screenPullMotif(inkPoint);
    float cutMask = screenPullMask(cut, pixel);
    float finished = step(0.625, phase);
    float printed = max(finished, smoothstep(0.0, pixel, p.y - bladeY));
    float laidInk = cutMask * printed * oldPaper * openMesh * face;
    float inkGrain = pica_random(floor(inkPoint * vec2(200.0, 174.0)));
    float inkTone = u_pigment * (0.955 + 0.045 * inkGrain);

    float across = screenPullMask(abs(p.x) - 0.941, pixel);
    float fromBlade = p.y - bladeY;
    float settling = sin(liftReturn * 3.14159265);
    float shaft = screenPullMask(abs(fromBlade - (0.052 + 0.035 * settling)) - 0.034, pixel);
    float rubber = screenPullMask(abs(fromBlade - 0.012) - 0.012, pixel) * (1.0 - 0.9 * settling);
    float handle = screenPullMask(screenPullBox(vec2(p.x, fromBlade - 0.104 - 0.035 * settling), vec2(0.50, 0.025)), pixel);
    float tool = max(max(shaft, rubber), handle) * across * openMesh;
    float toolTone = 0.55 + 0.19 * shaft + 0.16 * handle - 0.23 * rubber;
    float contact = screenPullMask(abs(fromBlade + 0.026) - 0.014, pixel) * across * openMesh * (1.0 - settling);
    tone = mix(tone + 0.11 * contact, toolTone, tool);
    pica_color = mix(pica_tone(tone, u_fg, 18.0), pica_tone(inkTone, u_accent, 18.0), laidInk * (1.0 - tool));
  }
`;

function screenPullBound(value: number, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
}

export const mount: Mount<ScreenPrintPullProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let loop: Loop | null = null;
  const attrs = hostAttributes(host);
  attrs.set("aria-hidden", "true");
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const drawing = layer(host, "under");

  function part(parent: HTMLElement, styles: string): HTMLDivElement {
    const node = document.createElement("div");
    node.setAttribute("data-pica", "");
    node.style.cssText = styles;
    parent.append(node);
    return node;
  }

  const ink = (tone: number): string => `color-mix(in srgb,${cssVar("fg")} ${tone}%,transparent)`;
  const still = part(drawing.el, `position:absolute;inset:0;display:none;pointer-events:none;background:${cssVar("bg")}`);
  const frame = part(still, `box-sizing:border-box;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) skewX(13deg);background:${ink(37)};border-bottom:4px solid ${ink(49)}`);
  const cloth = part(frame, `position:absolute;inset:12% 8% 12%;background:repeating-linear-gradient(90deg,${ink(8)} 0 1px,transparent 1px 5px),${cssVar("bg")};border:1px solid ${ink(40)};overflow:hidden`);
  const shape = part(cloth, "position:absolute;inset:13% 19%;clip-path:inset(0 0 17% 0)");
  part(cloth, `position:absolute;left:3%;right:3%;top:77%;height:9%;background:linear-gradient(${ink(68)},${ink(45)});border-bottom:2px solid ${ink(86)}`);

  const uniforms = (): Record<string, number> => ({
    u_stencil: props.stencil === "seal" ? 2 : props.stencil === "bars" ? 1 : 0,
    u_pigment: screenPullBound(props.pigment, defaults.pigment, 0.5, 0.94),
    u_speed: screenPullBound(props.speed, defaults.speed, 0.25, 1.5),
    u_seed: Math.round(screenPullBound(props.seed, defaults.seed, 1, 99)),
  });

  function syncStill(): void {
    still.style.display = shader.ok ? "none" : "block";
    if (shader.ok) return;
    const scale = Math.min(host.clientWidth / 2.95, host.clientHeight / 1.94);
    frame.style.width = 2.32 * scale + "px";
    frame.style.height = 1.23 * scale + "px";
    const paint = `color-mix(in srgb,${cssVar("accent")} ${screenPullBound(props.pigment, defaults.pigment, 0.5, 0.94) * 100}%,transparent)`;
    if (props.stencil === "bars") {
      const band = `linear-gradient(${paint},${paint})`;
      shape.style.background = [
        `${band} 6% 4% / 25% 69% no-repeat`,
        `${band} 49% 35% / 26% 66% no-repeat`,
        `${band} 100% 96% / 26% 67% no-repeat`,
      ].join(",");
    } else if (props.stencil === "seal") {
      shape.style.background = `radial-gradient(circle,transparent 36%,${paint} 37% 51%,transparent 52%)`;
    } else {
      const stroke = `linear-gradient(${paint},${paint})`;
      shape.style.background = [
        `${stroke} 16% 0 / 15% 100% no-repeat`,
        `${stroke} 50% 0 / 52% 16% no-repeat`,
        `${stroke} 75% 0 / 15% 61% no-repeat`,
        `${stroke} 50% 52% / 52% 16% no-repeat`,
      ].join(",");
    }
  }

  const shader = createShader(drawing.el, {
    fragment: SCREEN_PULL_FRAGMENT,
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
    fps: 24,
    paused: props.paused,
    time: props.time,
    still: 2800,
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
