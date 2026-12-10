import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiFunicularCrossingProps extends MotionProps {
  /** Track section. */
  scene: "hillside" | "viaduct" | "summit";
  /** Cable speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiFunicularCrossingProps = {
  scene: "hillside",
  speed: 1,
  label: "Two counterbalanced hillside cars climb and descend past a split in the track.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiFunicularCrossingProps, t: number): void {
  const bed = (x: number) => Math.round(17 - x * 0.25);
  if (props.scene === "summit") page.stamp(32, 0, ["      /\\", "   __/  \\___", "  /_________\\", "  | []   [] |", "  |____  ___|"]);
  if (props.scene === "viaduct") {
    for (let x = 3; x < 47; x += 10) {
      const y = bed(x) + 2;
      page.stamp(x, y, ["| .'---'.", "|/       \\", "||       |"]);
      page.line(x, y + 2, x, 19, "|");
    }
  } else {
    page.stamp(27, 15, ["              __,", "         _..-'   ", "  __..-''    ,  "]);
  }
  for (let x = 0; x < 48; x++) {
    const y = bed(x);
    page.write(x, y, bed(x - 1) === y ? "_" : "/");
    const split = Math.max(0, Math.round(2.7 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 9) / 29)))));
    page.write(x, y + split, x % 4 === 0 ? "+" : "_");
  }
  function car(x: number, lower: boolean): void {
    const bypass = lower ? Math.round(2.7 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 9) / 29)))) : 0;
    const y = bed(x) + bypass;
    page.stamp(x - 4, y - 4, [" _______", "/_|_|_|_\\", "|__|____|", " '-o--o'"], lower);
  }
  const progress = 0.5 - 0.5 * Math.cos(t * 0.82 + 0.43);
  car(6 + 35 * progress, false);
  car(41 - 35 * progress, true);
}

export const mount: Mount<AsciiFunicularCrossingProps> = almanacMount(defaults, draw);
