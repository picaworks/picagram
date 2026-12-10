import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface SoapBubbleNeckProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "pair" | "pendant" | "cluster";
  /** Thin the film between the two bubble chambers. */
  tension: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: SoapBubbleNeckProps = {
  form: "pair", tension: 0.65, speed: 0.85,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  // The polynomial union blends distance fields only near the films' contact.
  float joinFilm(float a, float b, float width) {
    float h = max(width - abs(a - b), 0.0) / width;
    return min(a, b) - h * h * width * 0.25;
  }
  void main() {
    vec2 p = platePoint();
    bool pendant = u_form > 0.5 && u_form < 1.5;
    p = turn(pendant ? 1.4 : -0.12) * p / (pendant ? 0.80 : 1.0);
    float t = plateTime();
    float travel = 0.035 * sin(t * 1.3);
    float left = length((p - vec2(-0.40 - travel, -0.02)) * vec2(0.98, 1.06)) - 0.48;
    float right = length(p - vec2(0.36 + travel, 0.04)) - (pendant ? 0.32 : 0.38);
    float d = joinFilm(left, right, 0.20 + (1.0 - u_amount) * 0.32);
    float pair = d;
    float third = length(p - vec2(0.20, 0.44)) - 0.245;
    if (u_form > 1.5) d = joinFilm(pair, third, 0.16);
    float coverage = insideMark(d);
    float perimeter = exp(-abs(d) * 19.0);
    float tilt = 7.0 * p.x - 9.0 * p.y;
    float sweep = 0.5 + 0.5 * sin(tilt + t * 0.90 + 5.0 * d);
    float ribbons = 0.5 + 0.5 * cos(105.0 * d + 3.8 * sin(tilt * 0.35 + t * 0.45));
    float skin = 0.030 + 0.12 * sweep + perimeter * (0.29 + 0.48 * ribbons);
    float reflection = hair(d + 0.044, 0.008) * smoothstep(0.69, 0.94, sweep);
    skin += 0.25 * reflection;
    float contact = hair(left - right, 0.005) * coverage * smoothstep(-0.28, -0.03, d);
    if (u_form > 1.5) contact = max(contact, hair(pair - third, 0.005) * coverage);
    float lightArc = perimeter * smoothstep(0.50, 0.96, sweep);
    pica_color = pica_tone(max(skin * coverage + 0.31 * contact, 0.73 * hair(d, 0.006)), mix(u_fg, u_accent, lightArc), 16.0);
  }
`;

const fallback = `radial-gradient(ellipse closest-side, transparent 0 60%, ${studyInk(28)} 65%, ${studyInk(76)} 77%, transparent 82%) 30% 50% / 49% 64% no-repeat, radial-gradient(ellipse closest-side, transparent 0 54%, ${studyInk(25)} 65%, ${studyInk(65)} 80%, transparent 84%) 71% 51% / 36% 50% no-repeat`;

export const mount: Mount<SoapBubbleNeckProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["pair", "pendant", "cluster"].indexOf(props.form),
  props.tension,
]);
