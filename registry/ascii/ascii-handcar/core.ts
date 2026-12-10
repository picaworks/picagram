import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiHandcarProps extends MotionProps {
  /** Track setting. */
  scene: "ties" | "trestle" | "cut";
  /** Pump rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiHandcarProps = {
  scene: "ties",
  speed: 1,
  label: "A pump trolley travels along a straight rail while its walking beam rocks over the axle.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiHandcarProps, t: number): void {
  const phase = t * 3.1;
  if (props.scene === "cut") {
    page.stamp(0, 5, ["/\\", "//\\_", "//  '.__", "///     \\", "/   ..   '--._"]);
    page.stamp(35, 5, ["          /\\", "       _.' /", "     _/  : /", " _.-'  ..  /", "/  .::    /"]);
  }
  page.write(0, 14, "=".repeat(48));
  page.write(0, 15, "_".repeat(48));
  const offset = Math.floor(t * 5) % 8;
  for (let x = -8 - offset; x < 48; x += 8) {
    if (props.scene === "trestle") page.stamp(x, 16, ["|\\     /", "| \\   / ", "|  \\ /  ", "|   V   "]);
    else page.stamp(x, 16, [" [___]", " .  '"]);
  }
  const cx = 23 + Math.round(Math.sin(t * 0.45) * 6);
  const tilt = Math.sin(phase) * 2.2;
  page.line(cx - 9, 6 - tilt, cx + 9, 6 + tilt, "=", true);
  page.write(cx - 11, 6 - tilt, "[==]", true);
  page.write(cx + 8, 6 + tilt, "[==]", true);
  page.line(cx, 7, cx - 3, 10, "/");
  page.line(cx, 7, cx + 3, 10, "\\");
  page.line(cx + 5, 6 + tilt * 0.55, cx + 3, 12, "|", true);
  page.write(cx, 6, "O");
  page.stamp(cx - 11, 10, [" _____________________", "[_____________________]", "   .--.=========.--.", "   (  )         (  )"]);
  const spoke = Math.sin(phase * 2) > 0 ? "/" : "\\";
  page.write(cx - 7, 13, spoke, true);
  page.write(cx + 7, 13, spoke, true);
}

export const mount: Mount<AsciiHandcarProps> = almanacMount(defaults, draw);
