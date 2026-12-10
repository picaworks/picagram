import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiWindSockProps extends MotionProps {
  /** Wind condition. */
  scene: "breeze" | "gale" | "lull";
  /** Flutter rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiWindSockProps = {
  scene: "breeze",
  speed: 1,
  label: "A striped fabric wind sock lifts and folds around its mast.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiWindSockProps, t: number): void {
  const mast = 9;
  const slack = props.scene === "lull";
  const gale = props.scene === "gale";
  page.stamp(mast - 2, 1, ["  o", " _|_", "  |"]);
  page.line(mast, 5, mast, 17, "|");
  page.line(mast + 1, 5, mast + 1, 17, "|");
  page.stamp(mast - 5, 17, ["    /||\\", "___/_||_\\___"]);
  page.line(mast, 3, 14, 4, "-");
  page.line(mast, 7, 14, 6, "-");
  const length = slack ? 16 : gale ? 31 : 25;
  for (let i = 0; i <= length; i++) {
    const u = i / length;
    const wave = u * Math.sin(t * 3.8 - 6 * u) + 0.45 * u * Math.sin(t * 6 - 12 * u);
    const drop = (slack ? 9 : gale ? 0.65 : 4.5) * Math.pow(u, 1.4);
    const center = 5.4 + wave + drop;
    const radius = 2.9 - 1.65 * u;
    const top = Math.round(center - radius);
    const bottom = Math.round(center + radius);
    const stripe = Math.floor(u * 7) % 2 === 0;
    for (let y = top; y <= bottom; y++) {
      if (y === top || y === bottom) page.write(14 + i, y, i === 0 ? "(" : i === length ? ")" : "_", stripe);
      else if (i === 0 || i === length) page.write(14 + i, y, "|");
      else if (stripe) page.write(14 + i, y, "/", true);
    }
  }
}

export const mount: Mount<AsciiWindSockProps> = almanacMount(defaults, draw);
