import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiTeaStrainerProps extends MotionProps {
  /** Brewing vessel. */
  scene: "cup" | "glass" | "bowl";
  /** Drip rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiTeaStrainerProps = {
  scene: "cup",
  speed: 1,
  label: "Tea falls from a suspended mesh basket into the open mouth of a cup.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiTeaStrainerProps, t: number): void {
  page.stamp(6, 1, [
    "       .------------.",
    "   _.-'              '._",
    "  (_____________________)============()",
    "   \\x.x.x.x.x.x.x.x.x.x/",
    "    \\x.x.x.x.x.x.x.x.x/",
    "      \\x.x.x.x.x.x.x/",
    "        '-.x.x.x.-'",
    "            '-'",
  ]);
  const glass = props.scene === "glass";
  const bowl = props.scene === "bowl";
  const top = bowl ? 14 : 12;
  if (bowl) {
    page.stamp(6, top, ["  .----------------------.", " (________________________)", "  \\                      /", "    '\\________________/'", "          [______]"]);
  } else if (glass) {
    page.stamp(13, top, [" .-----------.", "(_____________)", " \\ |       | /", " | |       | |", "  \\|       |/", "   |_______|", "   '-------'"]);
  } else {
    page.stamp(8, top, [" .-----------------.", "(___________________) .---.", " |                 |-'   /", " |                 |__.-'", "  \\               /", "   '.___________.'", "     '---------'"]);
  }
  const beat = t * 1.5;
  const fall = beat % 1;
  const x = 19;
  page.write(x, 8, fall < 0.3 ? "v" : ".", true);
  page.write(x, 9 + (top + 1 - 9) * fall * fall, fall < 0.68 ? "|" : "o", true);
  const spread = Math.round(2 + 5 * fall);
  page.write(x - spread, top + 1, "(_", true);
  page.write(x + spread - 1, top + 1, "_)", true);
}

export const mount: Mount<AsciiTeaStrainerProps> = almanacMount(defaults, draw);
