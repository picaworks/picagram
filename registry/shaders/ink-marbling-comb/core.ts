import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface InkMarblingCombProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "feather" | "return" | "rake";
  /** Increase the gap between successive teeth of the comb. */
  teeth: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: InkMarblingCombProps = {
  form: "feather", teeth: 0.65, speed: 0.7,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = turn(0.09) * platePoint();
    float tray = max(abs(p.x) - 1.01, abs(p.y) - 0.59);
    float time = plateTime();
    float phase = 0.42 * sin(time * 0.68);
    float pitch = 0.16 + 0.16 * u_amount;
    bool diagonal = u_form > 1.5;
    float slide = p.y + (diagonal ? 0.23 * p.x : 0.0);
    float tooth = cos(tau * p.x / pitch);
    // Ahead of the rake the bath still carries straight bands. Below the teeth
    // the pulled tendrils remain visible as a wake.
    float wake = smoothstep(-0.05, 0.14, phase + 0.06 - slide);
    float drag = 0.016 + wake * (0.14 + 0.28 * exp(-1.7 * abs(slide - phase)));
    float y = slide - drag * exp(-2.85 * (1.0 - tooth));
    if (u_form > 0.5 && !diagonal)
      y += 0.27 * exp(-2.4 * (1.0 + tooth)) * exp(-2.8 * abs(slide + phase));
    float vein = y * 7.8 + 0.21 * sin(4.2 * p.x + time * 0.34) + 0.17 * sin(3.1 * y + 5.0 * p.x);
    float band = fract(vein);
    float pigment = 0.13 + 0.34 * (1.0 - smoothstep(0.24, 0.33, band)) + 0.21 * (1.0 - smoothstep(0.60, 0.85, band));
    float key = hair(band - 0.72, 0.026);
    float tone = (pigment + 0.18 * key) * insideMark(tray);
    tone = max(tone, 0.56 * hair(tray - 0.015,0.009));
    float rail = hair(slide - phase - 0.19, 0.016) * insideMark(abs(p.x) - 0.84);
    float tines = hair((fract(p.x / pitch + 0.5) - 0.5) * pitch, 0.004)
      * insideMark(abs(slide - phase - 0.10) - 0.095) * insideMark(abs(p.x) - 0.82);
    float handle = insideMark(max(abs(p.x) - 0.055, abs(slide - phase - 0.265) - 0.075));
    float comb = max(handle, max(rail, tines));
    pica_color = pica_tone(max(tone, 0.96 * comb), mix(u_fg, u_accent, max(rail, tines)), 14.0);
  }
`;

const fallback = `repeating-linear-gradient(155deg, ${studyInk(52)} 0 2%, ${studyInk(18)} 2.5% 6%, ${studyInk(73)} 6.5% 7%, transparent 8% 11%) center / 70% 59% no-repeat`;

export const mount: Mount<InkMarblingCombProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["feather", "return", "rake"].indexOf(props.form),
  props.teeth,
]);
