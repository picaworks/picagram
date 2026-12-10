import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiUmbrellaDripProps extends MotionProps {
  /** Canopy shape. */
  scene: "dome" | "golf" | "parasol";
  /** Rain rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiUmbrellaDripProps = {
  scene: "dome",
  speed: 1,
  label: "Water slips from the tips of a sheltering umbrella and rings spread on the pavement.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiUmbrellaDripProps, t: number): void {
  const wide = props.scene === "golf";
  const pointed = props.scene === "parasol";
  const cx = 25;
  const top = pointed ? 1 : 3;
  const radius = wide ? 20 : pointed ? 13 : 16;
  const depth = wide ? 5 : pointed ? 9 : 7;
  const rim = top + depth;
  // The handle is visible below the canopy; the overdraw keeps rain outside its shelter.
  page.line(cx, rim, cx, 15, "|");
  page.stamp(cx - 4, 15, ["    |", "(   |", " '._'"]);
  for (let i = 0; i < 10; i++) {
    const x = (i * 13 + 4) % 48;
    const y = (t * 5 + i * 2.7) % 18;
    const outside = Math.abs(x - cx) >= radius + 1;
    if (outside || y < top - 1) page.write(x, y, "/");
  }
  for (let x = -radius; x <= radius; x++) {
    const u = Math.abs(x / radius);
    const rise = pointed ? u : 1 - Math.sqrt(Math.max(0, 1 - u * u));
    const y = top + Math.round(rise * depth);
    page.write(cx + x, y, u < 0.32 && !pointed ? "_" : x < 0 ? "/" : "\\");
    const scallop = Math.abs(Math.sin((x / radius + 1) * Math.PI * 2));
    page.write(cx + x, rim - Math.round(1.6 * scallop), scallop > 0.45 ? "_" : "v");
  }
  for (const side of [-1, 1]) page.line(cx, top + 1, cx + side * radius / 2, rim - 1, side < 0 ? "/" : "\\");
  page.write(cx, top - 1, "|");
  page.write(cx, top, "^");
  for (const [i, edge] of [-radius, radius].entries()) {
    const fall = (t * 1.17 + i * 0.42) % 1;
    const x = cx + edge;
    page.write(x, rim + 1 + fall * fall * (16 - rim), fall < 0.22 ? "v" : "o", true);
    const ring = Math.round(fall * 3);
    page.write(x - ring - 1, 18, "(" + "_".repeat(2 * ring + 1) + ")", true);
  }
}

export const mount: Mount<AsciiUmbrellaDripProps> = almanacMount(defaults, draw);
