import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface FresnelStepsProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "tower" | "porthole" | "twin";
  /** Spread the stepped rings farther apart. */
  pitch: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: FresnelStepsProps = {
  form: "tower", pitch: 0.55, speed: 0.85,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = platePoint();
    if (u_form > 1.5) p = (vec2(abs(p.x) - 0.53, p.y)) / 0.77;
    bool roundPanel = u_form > 0.5 && u_form < 1.5;
    float width = roundPanel ? 0.66 : 0.47 + 0.15 * max(0.0, 1.0 - p.y * p.y * 1.8);
    vec2 glass = vec2(p.x / width, p.y / 0.68);
    float rim = roundPanel ? length(glass) : max(abs(glass.x), abs(glass.y));
    float mask = insideMark(rim - 1.0);
    float radius = length(vec2(glass.x * (roundPanel ? 1.0 : 0.70), glass.y));
    float belt = floor(radius * (14.0 - 6.0 * u_amount));
    float face = fract(radius * (14.0 - 6.0 * u_amount));
    float beam = sin(plateTime() * 0.9);
    float glint = exp(-10.0 * abs(glass.x - 0.53 * beam + 0.023 * belt));
    float steps = mask * (0.15 + 0.31 * face + 0.47 * glint + 0.10 * sin(belt * 1.9));
    float frame = hair(rim - 1.0, 0.013) * 0.69;
    if (roundPanel) {
      float carrier = max(abs(p.x), abs(p.y)) - 0.72;
      frame = max(frame, 0.55 * hair(carrier, 0.009));
      vec2 screws = abs(p) - vec2(0.66);
      frame = max(frame, 0.62 * insideMark(length(screws) - 0.021));
    }
    if (!roundPanel) {
      float bands = max(hair(abs(p.y) - 0.712, 0.012), hair(abs(p.y) - 0.744, 0.005));
      frame = max(frame, bands * insideMark(abs(p.x) - 0.55) * 0.78);
      float rimTier = smoothstep(0.44, 0.78, abs(glass.y));
      float seam = hair(fract(abs(glass.y) * 9.0) - 0.5, 0.034);
      steps *= 1.0 - 0.35 * rimTier * seam;
    }
    float eye = insideMark(radius - 0.205);
    float eyeTone = 0.40 + 0.34 * cos(glass.x * 7.0 - beam * 2.4)
      + 0.22 * hair(radius - 0.17, 0.015);
    pica_color = pica_tone(max(frame, mix(steps, eyeTone, eye)), mix(u_fg, u_accent, eye * 0.82), 13.0);
  }
`;

const fallback = `radial-gradient(ellipse closest-side, ${studyInk(76)} 0 11%, transparent 13% 16%, ${studyInk(34)} 17% 19%, transparent 20% 24%, ${studyInk(56)} 25% 29%, transparent 30% 32%, ${studyInk(36)} 33% 39%, transparent 40% 42%, ${studyInk(50)} 43% 50%, transparent 52%) center / 98% 98% no-repeat`;

export const mount: Mount<FresnelStepsProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["tower", "porthole", "twin"].indexOf(props.form),
  props.pitch,
]);
