import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AmberInclusionProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "midge" | "frond" | "bubbles";
  /** Increase the parallax of the inclusion through the resin. */
  depth: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: AmberInclusionProps = {
  form: "midge", depth: 0.65, speed: 0.65,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  float fossil(vec2 p) {
    float mark = 0.0;
    if (u_form < 0.5) {
      p = turn(0.52) * p;
      vec2 abdomen = p - vec2(0.10, 0.0);
      float belly = length(abdomen / vec2(0.21, 0.043));
      mark = insideMark(belly - 1.0) * (0.72 + 0.28 * smoothstep(-0.6, 0.15, cos(p.x * 100.0)));
      mark = max(mark, insideMark(length((p + vec2(0.086,0.0)) / vec2(0.078,0.057)) - 1.0));
      for (int i = 0; i < 2; i++) {
        vec2 wing = p;
        wing.y = abs(wing.y);
        wing = turn(i == 0 ? -0.70 : -1.04) * (wing - vec2(i == 0 ? -0.025 : 0.04, 0.02));
        wing.x += i == 0 ? -0.15 : -0.115;
        float ring = length(wing / (i == 0 ? vec2(0.19, 0.085) : vec2(0.14, 0.045)));
        mark = max(mark, 0.87 * hair(ring - 1.0, 0.036));
        mark = max(mark, 0.53 * hair(wing.y, 0.004) * insideMark(ring - 1.0));
      }
      mark = max(mark, insideMark(length(p - vec2(-0.181, 0.0)) - 0.038));
      mark = max(mark, hair(segmentDist(vec2(p.x, abs(p.y)), vec2(-0.201, 0.017), vec2(-0.315, 0.092)), 0.004));
      for (int i = 0; i < 3; i++) {
        float x = -0.095 + float(i) * 0.037;
        vec2 folded = vec2(p.x, abs(p.y));
        vec2 knee = vec2(x - 0.054 + float(i) * 0.027, 0.092);
        mark = max(mark, 0.76 * hair(segmentDist(folded, vec2(x,0.025), knee),0.004));
        mark = max(mark, 0.76 * hair(segmentDist(folded, knee, knee + vec2(-0.055,0.038)),0.004));
      }
    } else if (u_form < 1.5) {
      p = turn(-0.42) * p;
      mark = hair(segmentDist(p, vec2(0.0,-0.30), vec2(0.0,0.33)), 0.013);
      for (int i = 0; i < 6; i++) {
        float h = float(i) * 0.09 - 0.25;
        vec2 leaf = vec2(abs(p.x), p.y - h);
        float size = 0.20 * (1.0 - float(i) * 0.10);
        float reach = clamp(leaf.x / size, 0.0, 1.0);
        float axis = 0.085 * reach + 0.043 * reach * reach;
        float blade = abs(leaf.y - axis) - 0.023 * sin(reach * 3.14159);
        mark = max(mark, 0.91 * insideMark(max(blade, max(-leaf.x, leaf.x - size))));
      }
    } else {
      for (int i = 0; i < 7; i++) {
        float k = float(i);
        vec2 center = vec2(-0.18 + k * 0.069, -0.15 + 0.14 * sin(k * 0.83));
        float radius = (0.065 - k * 0.006);
        mark = max(mark, hair(length(p - center) - radius,0.006));
      }
    }
    return mark;
  }
  void main() {
    vec2 p = turn(-0.31) * platePoint();
    if (u_form > 0.5 && u_form < 1.5) p = turn(-0.84) * p;
    float t = plateTime();
    vec2 q = p / vec2(0.78 + 0.025 * sin(t), 0.54);
    float a = atan(q.y, q.x + 0.000001);
    float d = length(q) - 1.0 + 0.055 * sin(3.0 * a) + 0.035 * cos(5.0 * a);
    float mask = insideMark(d);
    vec2 shift = vec2(0.085 * sin(t), 0.052 * cos(t)) * u_amount;
    float inclusion = fossil(p + shift) * mask;
    float band = exp(-12.0 * abs(q.y - 0.43 - 0.17 * cos(q.x * 2.1 + t)));
    float resin = 0.31 + 0.20 * smoothstep(-0.55, 0.0, d) + 0.10 * sin(2.0 * a + t * 0.45)
      + 0.19 * band + 0.045 * smoothstep(0.4, 0.90, sin(19.0 * d + 1.7 * sin(2.0 * a)));
    // Small trapped highlights catch the same light as the polished outer bevel.
    for (int i = 0; i < 6; i++) {
      float k = float(i);
      vec2 speck = vec2(0.44 * cos(k * 2.39 + 0.48),0.28 * sin(k * 1.85 + 0.17));
      resin += 0.25 * insideMark(length(p - speck - shift * 0.44) - (0.010 + 0.004 * sin(k)));
    }
    float tone = max(mask * resin, 0.80 * hair(d, 0.009));
    pica_color = pica_tone(mix(tone, 0.96, inclusion), mix(u_fg, u_accent, 0.47 * inclusion), 15.0);
  }
`;

const fallback = `radial-gradient(ellipse at 48% 48%, ${studyInk(64)} 0 3%, ${studyInk(29)} 4% 15%, ${studyInk(41)} 27%, ${studyInk(69)} 34%, transparent 35%) center / 75% 90% no-repeat`;

export const mount: Mount<AmberInclusionProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["midge", "frond", "bubbles"].indexOf(props.form),
  props.depth,
]);
