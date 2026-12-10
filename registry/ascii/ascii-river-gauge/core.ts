import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiRiverGaugeProps extends MotionProps {
  /** Gauge location. */
  scene: "bank" | "pier" | "flood";
  /** Current rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiRiverGaugeProps = {
  scene: "bank",
  speed: 1,
  label: "A ruled gauge post stands in moving water while a float follows the changing level.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiRiverGaugeProps, t: number): void {
  const flood = props.scene === "flood";
  const pier = props.scene === "pier";
  const post = pier ? 27 : 16;
  const surface = Math.round((flood ? 8 : 12) + 1.65 * Math.sin(t * 1.3));
  if (pier) {
    page.stamp(0, 1, ["==============================", "|___/___/___/___/___/___/___/|", "  ||          ||            ||"]);
    page.line(2, 4, 2, 18, "|");
    page.line(15, 4, 15, 17, "|");
  } else {
    page.stamp(0, 8, ["  |  ,", "\\ | /  /", " \\\\|/ _/", "  || /  /", "__||/_./___"]);
  }
  page.write(post - 1, 1, ".----.");
  for (let y = 2; y < 18; y++) {
    const major = y % 3 === 0;
    page.write(post - 1, y, major ? "|==  |" : "|-   |");
    if (major) page.write(post + 2, y, String(7 - y / 3));
  }
  // Broken currents share a direction; deep marks drift more slowly than surface ripples.
  for (let band = 0; band < 4; band++) {
    const y = surface + 2 * band;
    const stride = 13 + band * 2;
    const shift = Math.floor(t * (5.5 - band * 0.8) + band * 6) % stride;
    for (let x = shift - stride; x < 48; x += stride) {
      if (x + 8 >= post - 1 && x <= post + 5) continue;
      page.write(x, y, band === 0 ? "~--~~--" : band === 1 ? "'--,_" : "..-", band === 0);
    }
  }
  page.stamp(post + 5, surface - 1, ["  __", "<(==)>", "  ''"], true);
}

export const mount: Mount<AsciiRiverGaugeProps> = almanacMount(defaults, draw);
