import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface SaltTerracesProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "basin" | "chain" | "inlet";
  /** Increase the number of mineral shelves above the waterline. */
  levels: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: SaltTerracesProps = {
  form: "basin", levels: 0.6, speed: 0.65,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  float basinDistance(vec2 q, vec2 center, vec2 radius) {
    vec2 z = (q - center) / radius;
    float a = atan(z.y, z.x + 0.000001);
    return length(z) * (1.0 + 0.09 * sin(3.0 * a + 0.5) + 0.049 * sin(5.0 * a + 0.8));
  }
  void main() {
    vec2 p = turn(-0.16) * platePoint();
    vec2 q = vec2(p.x, p.y * 1.40);
    float relief = basinDistance(q, vec2(-0.09, 0.02), vec2(0.91,0.74));
    if (u_form > 0.5 && u_form < 1.5) {
      relief = basinDistance(q, vec2(-0.47,-0.09), vec2(0.53,0.55));
      relief = min(relief, basinDistance(q, vec2(0.46,0.15), vec2(0.43,0.51)) + 0.09);
      relief = min(relief, basinDistance(q, vec2(0.02,-0.40), vec2(0.37,0.25)) + 0.23);
    } else if (u_form > 1.5) {
      float channel = abs(q.y - 0.11 * sin(5.0 * q.x)) * 1.9 + 0.38;
      relief = min(relief, max(channel, 1.12 - q.x));
    }
    // Only the inlet reaches the cut end of the specimen. Leave the other
    // shelves with their full mineral outlines.
    float extent = u_form > 1.5 ? q.x - 1.04 : -1.0;
    float border = max(relief - 1.12, extent);
    float wet = 0.38 + 0.052 * sin(plateTime() * 0.95);
    float stepCount = floor(6.0 + 9.0 * u_amount);
    float terrace = max(0.0, relief - wet) * stepCount;
    float cut = fract(terrace);
    float slope = dFdy(relief) / max(length(vec2(dFdx(relief), dFdy(relief))), 0.0001);
    float riser = 1.0 - smoothstep(0.03, 0.24 + 0.12 * slope, cut);
    float ledge = 0.19 + 0.17 * (1.0 - relief / 1.2) + (0.27 + 0.19 * slope) * riser
      + 0.07 * sin(floor(terrace) * 2.8);
    float ripple = 0.50 + 0.50 * sin(42.0 * relief - plateTime() * 2.0 + 3.0 * p.y);
    float water = insideMark(relief - wet);
    float tone = mix(ledge, 0.22 + 0.20 * ripple, water) * insideMark(border);
    tone = max(tone, 0.67 * hair(relief - wet,0.007) * insideMark(extent));
    pica_color = pica_tone(tone, mix(u_fg, u_accent, 0.82 * water), 14.0);
  }
`;

const fallback = `repeating-radial-gradient(ellipse closest-side at 46% 50%, ${studyInk(36)} 0 8%, ${studyInk(65)} 9% 10%, ${studyInk(18)} 11% 16%) center / 73% 53% no-repeat`;

export const mount: Mount<SaltTerracesProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["basin", "chain", "inlet"].indexOf(props.form),
  props.levels,
]);
