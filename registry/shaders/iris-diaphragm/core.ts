import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface IrisDiaphragmProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "hexagon" | "octagon" | "square";
  /** Increase how far the iris opens on a stroke. */
  opening: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: IrisDiaphragmProps = {
  form: "hexagon", opening: 0.65, speed: 0.85,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = platePoint();
    float r = length(p);
    float n = u_form < 0.5 ? 6.0 : u_form < 1.5 ? 8.0 : 4.0;
    float t = plateTime();
    float breath = 0.5 + 0.5 * sin(t * 0.82);
    float aperture = 0.12 + (0.12 + u_amount * 0.15) * breath;
    float wedge = tau / n;
    vec2 rotated = turn(0.15 + 0.20 * breath) * p;
    float a = atan(rotated.y, rotated.x + 0.000001);
    float face = mod(a + 0.5 * wedge, wedge) - 0.5 * wedge;
    float inner = r * cos(face) - aperture;
    // Each cut runs tangent to the polygon at its mouth and bows into the outer seat.
    float bend = acos(clamp(aperture / max(aperture, r), 0.0, 1.0));
    float phase = (a + bend) / wedge;
    float seam = min(fract(phase), 1.0 - fract(phase)) * wedge * r;
    float metal = 0.24 + 0.23 * fract(phase) + 0.14 * cos(floor(phase) * wedge - 0.8);
    metal = max(0.05, metal - 0.20 * hair(seam, 0.008));
    float body = insideMark(r - 0.68) * insideMark(-inner) * metal;
    float edge = hair(inner, 0.012) * 0.81;
    float collar = insideMark(r - 0.79) * (1.0 - insideMark(r - 0.68)) * (0.24 + 0.10 * cos(a - 0.7));
    collar = max(collar, max(hair(r - 0.69, 0.006), hair(r - 0.78, 0.007)) * 0.69);
    vec2 screw = vec2(r * cos(mod(a + 0.4, tau / 3.0) - tau / 6.0) - 0.735, r * sin(mod(a + 0.4, tau / 3.0) - tau / 6.0));
    collar += insideMark(length(screw) - 0.022) * (0.32 - 0.3 * hair(screw.x - screw.y, 0.003));
    pica_color = pica_tone(max(collar, max(body, edge)), u_fg, 14.0);
  }
`;

const fallback = `radial-gradient(circle closest-side, transparent 0 22%, ${studyInk(56)} 23% 31%, ${studyInk(21)} 32% 65%, ${studyInk(62)} 66% 68%, transparent 69%) center / min(88vw,88vh) min(88vw,88vh) no-repeat`;

export const mount: Mount<IrisDiaphragmProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["hexagon", "octagon", "square"].indexOf(props.form),
  props.opening,
]);
