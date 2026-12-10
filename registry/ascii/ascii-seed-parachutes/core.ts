import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiSeedParachutesProps extends MotionProps {
  /** Seed flight. */
  scene: "bank" | "eddy" | "gust";
  /** Wind speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiSeedParachutesProps = {
  scene: "bank",
  speed: 1,
  label: "Feathered seeds drift away from a dandelion head on a bowed stalk.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiSeedParachutesProps, t: number): void {
  const gust = props.scene === "gust";
  const eddy = props.scene === "eddy";
  const cx = gust ? 14 : 10;
  const cy = eddy ? 10 : 9;
  page.stamp(3, 14, ["      /", "  _  /", "  \\/|    ,", "   \\|  _/", "____|,'______"]);
  page.line(7, 17, cx, cy + 1, "/");
  for (let i = 0; i < (eddy ? 12 : 18); i++) {
    const a = 0.48 + i * 0.33;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const x = cx + dx * (eddy ? 4 : 6);
    const y = cy + dy * (eddy ? 3 : 4);
    page.line(cx, cy, x, y, Math.abs(dy) < 0.35 ? "-" : dx * dy >= 0 ? "\\" : "/");
    page.write(x, y, "*");
  }
  page.write(cx, cy, "@", true);
  const count = gust ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const u = (t * (gust ? 0.16 : 0.105) + i / count) % 1;
    const x = cx + 3 + u * (52 - cx);
    const y = cy - 1.6 - 4.2 * Math.sin(Math.PI * u) + Math.sin(u * Math.PI * (eddy ? 4 : 2) + i) * (eddy ? 2.5 : 1);
    page.stamp(x - 2, y, ["\\|/", " |", Math.sin(8 * u) > 0 ? "  '" : " ,"], true);
  }
}

export const mount: Mount<AsciiSeedParachutesProps> = almanacMount(defaults, draw);
