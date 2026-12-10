import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface BrushedRecordProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "single" | "album" | "acetate";
  /** Increase the spacing between the etched track bands. */
  tracks: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: BrushedRecordProps = {
  form: "single", tracks: 0.65, speed: 0.8,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = platePoint();
    vec2 q = p + vec2(0.19, 0.0);
    float radius = 0.80;
    float r = length(q);
    float a = atan(q.y, q.x + 0.000001);
    float t = plateTime();
    float labelRadius = u_form < 0.5 ? 0.30 : u_form < 1.5 ? 0.21 : 0.27;
    float track = fract((r - labelRadius) * (16.0 - 7.0 * u_amount));
    float glint = pow(abs(cos(a - 0.48 - 0.28 * sin(t * 0.76))), 8.0);
    float grooves = 0.5 + 0.5 * cos(272.0 * r + a + t * 1.3);
    float tone = (0.13 + 0.22 * glint + 0.13 * grooves + 0.14 * hair(track - 0.88, 0.026)) * insideMark(r - radius);
    tone = max(tone, 0.65 * hair(r - radius, 0.007));
    vec2 paper = turn(t * -0.80) * q;
    float label = insideMark(r - labelRadius);
    float stripe = hair(paper.y - 0.40 * labelRadius, 0.016) * insideMark(abs(paper.x) - 0.49 * labelRadius);
    float notch = u_form > 1.5 ? insideMark(max(abs(paper.y) - 0.035, -paper.x + 0.13)) : 0.0;
    tone = mix(tone, 0.47 + 0.12 * cos(paper.y * 6.0) - 0.27 * stripe - 0.36 * notch, label);
    tone *= 1.0 - insideMark(r - 0.037);
    vec2 pivot = vec2(0.80, 0.46);
    vec2 elbow = vec2(0.70, 0.13);
    vec2 tip = vec2(0.39 - 0.044 * sin(t * 0.55), -0.25);
    float arm = min(segmentDist(p,pivot,elbow), segmentDist(p,elbow,tip));
    float armOuter = insideMark(arm - 0.033);
    tone = mix(tone, 0.22 + 0.52 * hair(arm,0.016), armOuter);
    float bolt = length(p - pivot);
    tone = mix(tone, 0.41 + 0.38 * hair(bolt - 0.072,0.008), insideMark(bolt - 0.095));
    vec2 head = turn(-0.60) * (p - tip);
    float pickup = insideMark(max(abs(head.x) - 0.042,abs(head.y) - 0.087));
    pica_color = pica_tone(max(tone, 0.88 * pickup), mix(u_fg, u_accent, max(pickup, 0.84 * label)), 16.0);
  }
`;

const fallback = `radial-gradient(circle closest-side, transparent 0 3%, ${studyInk(66)} 4% 17%, ${studyInk(28)} 18% 22%, ${studyInk(48)} 23% 47%, ${studyInk(27)} 48% 58%, ${studyInk(63)} 59% 61%, transparent 62%) 40% 50% / min(110vw,118vh) min(110vw,118vh) no-repeat`;

export const mount: Mount<BrushedRecordProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["single", "album", "acetate"].indexOf(props.form),
  props.tracks,
]);
