import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiSwallowsOnWireProps extends MotionProps {
  /** Wire crossing. */
  scene: "span" | "pole" | "double";
  /** Flight speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiSwallowsOnWireProps = {
  scene: "span",
  speed: 1,
  label: "A swallow banks above perched birds on a sagging telephone wire.",
  paused: false,
  time: null,
  seed: 1,
};

function draw(page: AlmanacPage, props: AsciiSwallowsOnWireProps, t: number): void {
  const sag = (x: number) => Math.round(8 + 5 * Math.sin(Math.PI * (x + 3) / 53));
  for (let x = 0; x < 48; x++) {
    const y = sag(x);
    const mark = sag(x - 1) < y ? "\\" : sag(x + 1) < y ? "/" : "_";
    page.write(x, y, mark);
    if (props.scene === "double") page.write(x, y + 4, mark);
  }
  if (props.scene === "pole") {
    page.stamp(1, 5, ["   _    _", "  (:)  (:)", "===[====]====", "    ||", "   :||"]);
    page.line(6, 10, 6, 19, "|");
    page.line(7, 10, 7, 19, "|");
  }
  for (const [index, x] of [8, 19, 31, 37].entries()) {
    if (props.scene === "pole" && !index) continue;
    const y = sag(x) + (props.scene === "double" && index % 2 ? 4 : 0);
    const left = index % 2 === 0;
    page.stamp(x - 2, y - 3, left ? ["   ,_", "  (o'>", " /##)", "//''"] : [" _,", "<'o)", " (##\\", "  ''\\\\"]);
  }
  // The flying bird banks across the upper half, then returns with its wings folded.
  const angle = t * 0.87;
  const x = 22 + 15 * Math.sin(angle);
  const y = 3.4 + 1.7 * Math.cos(angle * 2);
  const beat = Math.sin(t * 5.9);
  if (beat > 0.25) page.stamp(x - 3, y - 1, ["\\      /", " '.__.'", "   <>"], true);
  else if (beat < -0.25) page.stamp(x - 3, y, ["  _<>_", " /    \\", "'      '"], true);
  else page.stamp(x - 4, y, ["__,,<>.,__", "    \\/"], true);
}

export const mount: Mount<AsciiSwallowsOnWireProps> = almanacMount(defaults, draw);
