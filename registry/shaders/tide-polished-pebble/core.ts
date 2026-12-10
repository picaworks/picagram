import { createShader } from "../../../lib/gl";
import { mountShaderStudy, STUDY_FIELDS, studyInk } from "../../../lib/shader-study";
import type { MotionProps, Mount } from "../../../lib/types";

export interface TidePolishedPebbleProps extends MotionProps {
  /** Select the construction shown in the plate. */
  form: "banded" | "split" | "eye";
  /** Tighten the moving highlight and clarify the mineral seam. */
  polish: number;
  /** Set motion speed, with zero holding the opening pose. */
  speed: number;
}

export const defaults: TidePolishedPebbleProps = {
  form: "banded", polish: 0.75, speed: 0.65,
  time: null, paused: false, seed: 1,
};

const fragment = `${STUDY_FIELDS}
  void main() {
    vec2 p = platePoint();
    bool splitRock = u_form > 0.5 && u_form < 1.5;
    bool agate = u_form > 1.5;
    float t = plateTime();
    vec2 q = turn(agate ? -0.75 : -0.13) * (p - vec2(-0.05,0.03));
    vec2 radii = agate ? vec2(0.70,0.47) : splitRock ? vec2(0.67,0.46) : vec2(0.82,0.43);
    q /= radii;
    float angle = atan(q.y,q.x + 0.000001);
    float edge = 1.0 + 0.065 * cos(3.0 * angle) + (splitRock ? 0.054 : 0.025) * sin(5.0 * angle);
    float r = length(q) / edge;
    float z = sqrt(max(0.0, 1.0 - r*r));
    vec2 normalXY = q * vec2(0.76,1.0) / edge;
    vec3 n = normalize(vec3(normalXY, max(0.01,z)));
    vec3 light = normalize(vec3(-0.57 + 0.54 * sin(t * 0.9),0.73,0.8));
    float diffuse = max(0.0, dot(n,light));
    float highlight = pow(max(0.0,dot(n,normalize(light + vec3(0.0,0.0,1.0)))), 10.0 + 30.0 * u_amount);
    float seam = q.y + 0.22 * q.x + 0.19 * sin(q.x * 3.1 + z) + 0.13 * z;
    if (splitRock) seam = min(abs(seam), abs(q.y - 0.52 * q.x + 0.37 + 0.05 * sin(q.x * 11.0)));
    if (agate) {
      vec2 mineral = (q - vec2(-0.21,0.08)) * vec2(0.78,1.3);
      float grainAngle = atan(mineral.y, mineral.x + 0.000001);
      float shells = length(mineral) * (1.0 + 0.044 * sin(3.0 * grainAngle));
      seam = sin(shells * 12.0 + q.x * 0.65) * 0.21;
    }
    float vein = hair(seam, splitRock ? 0.012 : 0.038);
    float darkInk = 1.0 - smoothstep(0.35, 0.65, dot(u_fg.rgb, vec3(0.2126,0.7152,0.0722)));
    float lighting = 0.39 * diffuse + 0.27 * highlight;
    float stone = mix(0.12 + lighting, 0.77 - lighting, darkInk)
      + (0.15 + 0.14 * u_amount) * vein;
    float grit = pica_random(floor(q * 87.0)) * 0.045;
    float rock = insideMark(r - 1.0);
    float water = 0.0;
    for (int i = 0; i < 3; i++) {
      float k = float(i);
      vec2 shore = (p + vec2(0.05,0.36 + 0.038 * k)) / vec2(0.90 + 0.10 * k,0.079 + 0.023 * k);
      float oval = length(shore);
      float exposed = smoothstep(-0.64,0.52,sin(3.2 * p.x + k * 2.3 + t * 0.58));
      water = max(water,(0.17 + 0.23 * exposed) * hair(oval - 1.0,0.030));
    }
    pica_color = pica_tone(mix(water, stone + grit, rock), u_fg, 17.0);
  }
`;

const fallback = `radial-gradient(ellipse at 43% 39%, ${studyInk(76)} 0 6%, ${studyInk(46)} 17%, ${studyInk(26)} 33%, ${studyInk(59)} 39%, transparent 40%) center / 84% 81% no-repeat`;

export const mount: Mount<TidePolishedPebbleProps> = mountShaderStudy(defaults, createShader, fragment, fallback, (props) => [
  ["banded", "split", "eye"].indexOf(props.form),
  props.polish,
]);
