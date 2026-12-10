import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiZoetropeDrumProps extends MotionProps {
  /** Picture band. */
  scene: "horse" | "wave" | "flight";
  /** Drum speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiZoetropeDrumProps = {
  scene: "horse",
  speed: 1,
  label: "Viewing slots travel around a striped drum above a stationary spindle and foot.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiZoetropeDrumProps, t: number): void {
  const narrow = props.scene === "flight";
  const cx = 24;
  const radius = narrow ? 12 : 16;
  const left = cx - radius;
  const right = cx + radius;
  const base = narrow ? 14 : 13;
  page.stamp(cx - 9, base + 1, ["        ||", "        ||", "     ___||___", "  .-'________'-."]);
  page.write(left + 3, 2, ".-" + "_".repeat(2 * radius - 9) + "-.");
  page.write(left, 3, ".-'" + " ".repeat(2 * radius - 5) + "'-.");
  page.write(left, 4, "(" + "_".repeat(2 * radius - 1) + ")");
  for (let y = 5; y < base; y++) {
    page.write(left, y, "|");
    page.write(right, y, "|");
  }
  page.write(left, base, "'-." + "_".repeat(2 * radius - 5) + ".-'");
  const phase = t * 1.48;
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6 + phase;
    const depth = Math.cos(angle);
    if (depth < 0.12) continue;
    const x = Math.round(cx + (radius - 1) * Math.sin(angle));
    const y = depth > 0.66 ? 6 : 5;
    const width = depth > 0.65 ? 2 : 1;
    for (let j = 0; j < 3; j++) page.write(x - Math.floor(width / 2), y + j, "|".repeat(width));
    if (depth < 0.4) continue;
    if (props.scene === "wave") {
      page.stamp(x - 2, y + 4, [" .~)", "_/  "], true);
    } else if (narrow) {
      page.stamp(x - 2, y + 4, i % 2 ? ["\\  /", " \\/"] : ["_  _", " \\/"], true);
    } else {
      page.stamp(x - 2, y + 3, ["  ,^", "/==)", i % 2 ? "/ /" : " \\\\"], true);
    }
  }
}

export const mount: Mount<AsciiZoetropeDrumProps> = almanacMount(defaults, draw);
