import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface DiffractionSpokesProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "bench" | "split" | "upright";
  /** Widen the angle between adjacent diffraction orders. */
  spread: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: DiffractionSpokesProps = {
  form: "bench", spread: 0.65, speed: 0.85,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = platePoint();
    vec2 q = u_form > 1.5 ? turn(-1.48) * (p - vec2(-0.02, -0.40)) * 1.13
      : turn(u_form > 0.5 ? -0.10 : 0.03) * (p - vec2(-0.55, u_form > 0.5 ? -0.06 : 0.06))
        * (u_form > 0.5 ? 1.24 : 1.0);
    float lengthwise = length(q);
    float angle = atan(q.y, q.x + 0.000001);
    float halfFan = 0.20 + 0.30 * u_amount;
    if (u_form > 0.5 && u_form < 1.5) angle = abs(angle) - 0.37;
    float wave = 0.055 * sin(plateTime() * 1.1);
    float order = (angle - wave) / halfFan * 6.0;
    float distanceToRay = abs(order - floor(order + 0.5)) * halfFan * lengthwise / 6.0;
    float mask = insideMark(abs(order) - 6.42) * insideMark(lengthwise - 1.30) * insideMark(-q.x);
    float envelope = 1.0 - smoothstep(1.08, 1.30, lengthwise);
    float blade = hair(distanceToRay, 0.0025) * 0.60 + hair(distanceToRay, 0.012) * 0.18;
    float paper = (0.065 + 0.055 * cos(order * 2.6 - plateTime())) * (1.0 - abs(order) / 7.0);
    float fan = (blade + paper) * mask * envelope;
    float beam = hair(q.y, 0.007) * insideMark(abs(q.x + 0.23) - 0.23);
    vec2 gate = turn(0.14) * q;
    float grating = insideMark(max(abs(gate.x) - 0.042, abs(gate.y) - 0.23));
    float etched = 0.32 + 0.37 * hair(fract(gate.y * 48.0) - 0.5, 0.14);
    float peak = mask * insideMark(abs(order) - 0.46) * envelope;
    pica_color = pica_tone(max(max(fan, 0.70 * beam), etched * grating), mix(u_fg, u_accent, max(beam, peak)), 12.0);
  }
`;

const fallback = `conic-gradient(from 56deg at 24% 53%, transparent 0deg, ${studyInk(22)} 4deg, transparent 7deg, ${studyInk(68)} 14deg, transparent 17deg, ${studyInk(48)} 23deg, transparent 26deg, ${studyInk(35)} 33deg, transparent 38deg) center / 70% 64% no-repeat`;

export const mount: Mount<DiffractionSpokesProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["bench", "split", "upright"].indexOf(props.form),
  props.spread,
]);
