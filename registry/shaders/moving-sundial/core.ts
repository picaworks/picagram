import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface MovingSundialProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "oval" | "tablet" | "half";
  /** Widen the daily sweep of the shadow. */
  travel: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: MovingSundialProps = {
  form: "oval", travel: 0.75, speed: 0.7,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  float triSide(vec2 a, vec2 b, vec2 p) {
    vec2 v = b - a; return (v.x * (p.y - a.y) - v.y * (p.x - a.x)) / length(v);
  }
  float triangle(vec2 p, vec2 a, vec2 b, vec2 c) {
    float s = sign(triSide(a, b, c));
    return insideMark(-min(min(s * triSide(a, b, p), s * triSide(b, c, p)), s * triSide(c, a, p)));
  }
  float dialBoundary(vec2 q) {
    if (u_form > 0.5 && u_form < 1.5) return max(abs(q.x) * 0.94, abs(q.y) * 1.03) - 0.97;
    if (u_form > 1.5) return max(length(q) - 1.0, -q.y - 0.27);
    return length(q) - 1.0;
  }
  void main() {
    vec2 p = platePoint() + vec2(0.0, 0.05);
    vec2 q = turn(-0.19) * vec2(p.x / 0.94, p.y / 0.51);
    float face = insideMark(dialBoundary(q));
    float underside = insideMark(dialBoundary(q + vec2(0.0, 0.10)));
    float tone = underside * 0.20;
    float r = length(q);
    float a = atan(q.y, q.x + 0.000001);
    float index = a / tau * 48.0;
    float local = (index - floor(index + 0.5)) * r;
    float isHour = 1.0 - step(0.1, mod(floor(index + 0.5), 4.0));
    float tick = hair(local, 0.035) * insideMark(r - 0.91) * insideMark(0.82 - 0.14 * isHour - r);
    float engraving = 0.48 * tick + 0.34 * hair(r - 0.922, 0.006);
    float arc = 0.4 + 0.91 * sin(plateTime() * 0.72) * (0.42 + 0.58 * u_amount);
    vec2 tip = vec2(0.79 * sin(arc), 0.70 * cos(arc));
    float shade = triangle(q, vec2(-0.32,-0.12), vec2(0.21,-0.12), tip);
    // Ink gets denser for a cast shadow on paper and less dense on a dark host.
    float darkInk = 1.0 - smoothstep(0.35, 0.65, dot(u_fg.rgb, vec3(0.2126, 0.7152, 0.0722)));
    float shadowInk = mix(-0.23, 0.31, darkInk);
    tone = mix(tone, 0.30 + engraving + shadowInk * shade + 0.035 * q.y, face);
    vec2 top = vec2(0.10, 0.45);
    float gnomon = triangle(p, vec2(-0.28,-0.08), vec2(0.20,-0.035), top);
    gnomon *= 1.0 - insideMark(length(p - vec2(0.070,0.24)) - 0.019);
    float edge = hair(segmentDist(p, vec2(-0.28,-0.08), top), 0.009);
    tone = mix(tone, 0.74 + 0.15 * p.y, gnomon);
    pica_color = pica_tone(max(tone, edge * 0.94), u_fg, 14.0);
  }
`;

const fallback = `conic-gradient(from 199deg at 73% 4%, ${studyInk(82)} 0 28deg, transparent 28.5deg) 47% 42% / min(29vw,35vh) min(23vw,28vh) no-repeat, radial-gradient(ellipse closest-side, ${studyInk(35)} 0 68%, ${studyInk(67)} 69% 71%, transparent 72%) center / 89% 75% no-repeat`;

export const mount: Mount<MovingSundialProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["oval", "tablet", "half"].indexOf(props.form),
  props.travel,
]);
