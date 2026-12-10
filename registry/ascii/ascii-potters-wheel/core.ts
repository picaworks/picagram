import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiPottersWheelProps extends MotionProps {
  /** Vessel profile. */
  scene: "jar" | "bowl" | "bottle";
  /** Wheel speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiPottersWheelProps = {
  scene: "jar",
  speed: 1,
  label: "Turning clay carries a moving slip mark around a vessel on a low kick wheel.",
  paused: false,
  time: null,
  seed: 1,
};

const PROFILES = {
  jar: [5, 4, 4, 7, 9, 10, 10, 9, 8, 6],
  bowl: [13, 13, 12, 11, 9, 7, 5],
  bottle: [3, 3, 3, 3, 5, 7, 8, 8, 7, 6, 5],
};
function draw(page: AlmanacPage, props: AsciiPottersWheelProps, t: number): void {
  const profile = PROFILES[props.scene] ?? PROFILES.jar;
  const cx = 24;
  const top = 13 - profile.length;
  const lip = profile[0] ?? 4;
  page.stamp(6, 13, [
    "   .---------------------------.",
    "  (=============================)",
    "   '-----------.||.------------'",
    "                ||",
    "       .========||========.",
    "      (____________________)",
    "           /_/      \\_\\",
  ]);
  page.write(cx - lip + 1, top - 1, "." + "-".repeat(2 * lip - 3) + ".");
  for (const [row, radius] of profile.entries()) {
    const last = profile[Math.max(0, row - 1)] ?? radius;
    const y = top + row;
    if (row > 0 && Math.abs(radius - last) > 1) {
      const side = Math.min(radius, last) + 1;
      const run = "_".repeat(Math.abs(radius - last) - 1);
      page.write(cx - side - run.length + 1, y - (radius > last ? 0 : 1), run);
      page.write(cx + side, y - (radius > last ? 0 : 1), run);
    }
    page.write(cx - radius, y, last === radius ? "(" : last < radius ? "/" : "\\");
    page.write(cx + radius, y, last === radius ? ")" : last < radius ? "\\" : "/");
    if (row === 0) {
      page.write(cx - radius + 1, y, "_".repeat(2 * radius - 1));
      continue;
    }
    // Slip ridges stay on the clay. Their bright face travels around its visible half.
    const a = t * 2.7 + row * 0.37;
    const face = Math.cos(a) >= 0 ? a : a + Math.PI;
    page.write(cx + Math.sin(face) * (radius - 2) - 1, y, row % 3 === 0 ? "==" : "::", true);
    if (row === profile.length - 2) page.write(cx - radius + 1, y, "_" + ".".repeat(radius - 3));
  }
  const foot = profile[profile.length - 1] ?? 5;
  page.write(cx - foot + 1, 12, "_".repeat(2 * foot - 1));
  const tread = Math.round(5 * Math.sin(t * 2.7));
  page.write(22 + tread, 17, "|||", true);
}

export const mount: Mount<AsciiPottersWheelProps> = almanacMount(defaults, draw);
