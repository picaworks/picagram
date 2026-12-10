import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiWalkingCompassProps extends MotionProps {
  /** Survey path. */
  scene: "baseline" | "contour" | "bench";
  /** Pacing rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiWalkingCompassProps = {
  scene: "baseline",
  speed: 1,
  label: "A hinged drafting compass plants one point, swings its other leg, and steps across a ruled sheet.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiWalkingCompassProps, t: number): void {
  if (props.scene === "contour") {
    page.stamp(1, 5, ["         ,..--''", "   _,..-'   ,..--", ".-'    _,.-'     ", "  _,.-'      "]);
    page.stamp(31, 9, ["      __..---''", "  _.-'   __..-'", ".-'  _.-'      "]);
  }
  page.write(0, 16, "_".repeat(48));
  const walk = t * 0.62;
  // Follow the midpoint as one foot stays planted and the other traces a shallow arc.
  const step = Math.floor(walk);
  const frac = walk - step;
  const turn = 0.5 - 0.5 * Math.cos(Math.PI * frac);
  const stride = 11;
  const groundShift = Math.round(walk * stride);
  const planted = 22 + step * stride - groundShift;
  const mobile = planted - stride + 2 * stride * turn;
  const lift = 5.2 * Math.sin(Math.PI * frac);
  const head = (planted + mobile) / 2 + 3 * Math.cos(Math.PI * frac);
  const pivotY = 4 + Math.sin(Math.PI * frac) * 0.7;
  for (let x = -groundShift % stride; x < 48; x += stride) {
    page.write(x, 16, "+", true);
    if (props.scene === "bench") page.stamp(x, 17, ["|..:..:..:.", "|"]);
    else page.write(x, 17, "'");
  }
  page.line(head, pivotY + 1, planted, 15, head > planted ? "/" : "\\");
  page.line(head + 1, pivotY + 1, planted + 1, 14, "|");
  page.line(head, pivotY + 1, mobile, 15 - lift, head > mobile ? "/" : "\\", true);
  page.line(head - 1, pivotY + 1, mobile - 1, 14 - lift, ":", true);
  page.write(planted, 15, "v");
  page.write(mobile, 15 - lift, "v", true);
  page.stamp(head - 1, pivotY - 3, [" |", "[=]", "(o)", " V"]);
}

export const mount: Mount<AsciiWalkingCompassProps> = almanacMount(defaults, draw);
