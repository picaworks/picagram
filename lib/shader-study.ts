import type { createShader } from "./gl";
import { DITHER, TONE } from "./glsl";
import { hostAttributes } from "./host";
import { createLoop, type Loop } from "./loop";
import { cssVar } from "./palette";
import type { MotionProps, Mount } from "./types";

/** Coordinates for a fitted 2.6 by 1.9 specimen plate and antialiased line work in plate units. */
export const STUDY_FIELDS = `${DITHER}${TONE}
  uniform float u_form;
  uniform float u_amount;
  uniform float u_speed;
  const float tau = 6.28318530718;

  vec2 platePoint() {
    return (gl_FragCoord.xy - 0.5 * u_resolution) / max(1.0, min(u_resolution.x / 2.6, u_resolution.y / 1.9));
  }
  float plateTime() { return u_time * u_speed + mod(u_seed - 1.0, 83.0) * 0.67; }
  mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
  float hair(float d, float width) {
    return 1.0 - smoothstep(width, width + max(fwidth(d), 0.001), abs(d));
  }
  float insideMark(float d) { return 1.0 - smoothstep(0.0, max(fwidth(d), 0.001), d); }
  float segmentDist(vec2 p, vec2 a, vec2 b) {
    vec2 axis = b - a;
    return length(p - a - axis * clamp(dot(p - a, axis) / max(dot(axis, axis), 0.00001), 0.0, 1.0));
  }
`;

/** Printed ink for the static CSS rendering when WebGL is unavailable. */
export function studyInk(percent: number): string {
  return `color-mix(in srgb, ${cssVar("fg")} ${percent}%, transparent)`;
}

/** Decorative shader plates share a clock and a normalized numeric control. Each core supplies the
 *  geometry, its settings, and a fallback in the same palette. */
export function mountShaderStudy<P extends MotionProps & { speed: number }>(
  base: P,
  openShader: typeof createShader,
  fragment: string,
  fallback: string,
  settings: (props: P) => readonly [form: number, amount: number],
): Mount<P> {
  return (host, initial = {}) => {
    let props = { ...base, ...initial };
    let loop: Loop | null = null;
    let disposed = false;
    const attrs = hostAttributes(host);
    attrs.set("role", null);
    attrs.set("aria-label", null);
    attrs.set("aria-hidden", "true");

    function uniforms() {
      const [form, amount] = settings(props);
      return {
        u_form: Math.max(0, form),
        u_amount: Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : settings(base)[1],
        u_speed: Number.isFinite(props.speed) ? Math.max(0, Math.min(2, props.speed)) : base.speed,
        u_seed: Number.isFinite(props.seed) ? Math.round(props.seed) : base.seed,
      };
    }

    const shader = openShader(host, {
      fragment,
      fallback,
      uniforms: uniforms(),
      onInvalidate: () => loop?.redraw(),
      maxDpr: 0.8,
    });
    loop = createLoop({
      el: host, fps: 20, paused: props.paused, time: props.time, still: 1200,
      frame(time) {
        shader.draw(time);
        attrs.set("data-pica-ready", "true");
      },
    });
    return {
      update(next) {
        if (disposed) return;
        props = { ...props, ...next };
        for (const [name, value] of Object.entries(uniforms())) shader.set(name, value);
        loop?.update({ paused: props.paused, time: props.time });
        loop?.redraw();
      },
      destroy() {
        if (disposed) return;
        disposed = true;
        loop?.destroy();
        shader.destroy();
        attrs.restore();
      },
    };
  };
}
