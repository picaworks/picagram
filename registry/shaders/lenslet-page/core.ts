import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface LensletPageProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "sheet" | "ribbon" | "staggered";
  /** Increase the displacement of the line inside each lens. */
  power: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: LensletPageProps = {
  form: "sheet", power: 0.7, speed: 0.8,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = turn(0.08) * platePoint();
    float pitch = u_form > 0.5 && u_form < 1.5 ? 0.40 : 0.35;
    float row = floor(p.y / pitch + 0.5);
    float offset = u_form > 1.5 ? mod(row, 2.0) * 0.5 : 0.0;
    vec2 cell = vec2(floor(p.x / pitch + 0.5 - offset) + offset, row);
    vec2 center = cell * pitch;
    vec2 local = (p - center) / (pitch * 0.44);
    float r = length(local);
    float limit = u_form > 0.5 && u_form < 1.5 ? 0.33 : 0.63;
    float sheetEdge = max(abs(p.x) - 1.04, abs(p.y) - limit);
    float page = insideMark(sheetEdge);
    float base = page * (0.10 + 0.36 * hair(sheetEdge, 0.006));
    float mask = insideMark(r - 1.0) * insideMark(abs(center.y) - limit + 0.11) * insideMark(abs(center.x) - 0.92);
    float lineY = 0.055 + (limit - 0.11) * sin(plateTime() * 0.8);
    float baseLine = hair(p.y - 0.12 * p.x - lineY, 0.012) * page;
    vec2 refracted = center + (p - center) * (0.39 + 0.37 * r * r)
      + vec2(0.0, u_amount * 0.17 * (1.0 - r*r));
    float magnified = hair(refracted.y - 0.12 * refracted.x - lineY, 0.016);
    float rule = mix(baseLine, magnified, mask);
    float rim = min(1.0, 0.27 + 0.52 * pow(min(r, 1.0), 7.0) + 0.10 * (-local.x + local.y));
    float gleam = 0.34 * hair(length(local - vec2(0.08, -0.10)) - 0.84, 0.025) * step(0.3, local.y - local.x);
    float tone = mix(base, rim + gleam, mask) * (1.0 - 0.68 * rule);
    pica_color = pica_tone(max(tone, 0.89 * rule), mix(u_fg, u_accent, rule), 12.0);
  }
`;

const fallback = `repeating-radial-gradient(circle at 50% 50%, ${studyInk(12)} 0 21%, ${studyInk(55)} 22% 25%, transparent 26% 44%) center / min(12vw,14vh) min(12vw,14vh), linear-gradient(3deg, transparent 49%, ${studyInk(68)} 49% 50%, transparent 50%)`;

export const mount: Mount<LensletPageProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["sheet", "ribbon", "staggered"].indexOf(props.form),
  props.power,
]);
