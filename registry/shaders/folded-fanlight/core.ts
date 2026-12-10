import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface FoldedFanlightProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "arch" | "quarter" | "oculus";
  /** Increase the number of folds separated by narrow ribs. */
  folds: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: FoldedFanlightProps = {
  form: "arch", folds: 0.65, speed: 0.7,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    bool quarter = u_form > 0.5 && u_form < 1.5;
    bool oculus = u_form > 1.5;
    vec2 p = platePoint();
    p = oculus ? p / 0.76 : quarter ? (p + vec2(0.46,0.42)) / 1.05 : (p + vec2(0.0,0.40)) / 0.99;
    float r = length(p);
    float a = atan(p.y, p.x + 0.000001);
    float frame = r - 1.0;
    if (!oculus) frame = max(frame, -p.y);
    if (quarter) frame = max(frame, -p.x);
    float count = floor(10.0 + 18.0 * u_amount);
    float phase = (a + tau) * count / tau;
    float fold = fract(phase);
    float bevel = 1.0 - abs(2.0 * fold - 1.0);
    float t = plateTime() * 0.72;
    float stripe = exp(-5.5 * abs(p.x * 0.79 + p.y * 0.45 - 0.67 * sin(t)));
    float rib = hair(min(fold, 1.0 - fold) * r, 0.022);
    float tone = 0.16 + 0.26 * bevel + stripe * (0.22 + 0.30 * (1.0 - bevel));
    tone = mix(tone, 0.67, rib);
    tone *= insideMark(frame);
    float bead = (hair(r - 0.93, 0.006) + hair(r - 0.19, 0.01)) * insideMark(frame);
    tone = max(tone, 0.8 * max(hair(frame, 0.014), bead));
    if (!oculus) {
      float sill = hair(p.y + 0.044, 0.014) * insideMark(abs(p.x - (quarter ? 0.50 : 0.0)) - (quarter ? 0.52 : 1.03));
      tone = max(tone, 0.48 * sill);
    }
    pica_color = pica_tone(tone, u_fg, 14.0);
  }
`;

const fallback = `conic-gradient(from 270deg at 50% 82%, ${studyInk(62)}, ${studyInk(24)} 19deg, ${studyInk(64)} 20deg, ${studyInk(25)} 38deg, ${studyInk(65)} 40deg, ${studyInk(21)} 64deg, ${studyInk(61)} 65deg, ${studyInk(30)} 90deg, transparent 91deg) center / 64% 65% no-repeat`;

export const mount: Mount<FoldedFanlightProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["arch", "quarter", "oculus"].indexOf(props.form),
  props.folds,
]);
