import { almanacMount, type AlmanacPage } from "../../../lib/ascii-almanac";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiJellyfishBellProps extends MotionProps {
  /** Species silhouette. */
  scene: "moon" | "nettle" | "twin";
  /** Pulse rate as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiJellyfishBellProps = {
  scene: "moon",
  speed: 1,
  label: "A jellyfish contracts its ribbed bell while its trailing tentacles curl through the water.",
  paused: false,
  time: null,
  seed: 1,
};

function jelly(page: AlmanacPage, cx: number, cy: number, radius: number, depth: number, legs: number, phase: number): void {
  const pulse = (Math.sin(phase) + 1) / 2;
  const width = radius * (0.83 + 0.17 * pulse);
  const height = depth * (1.16 - 0.24 * pulse);
  const rim = Math.round(cy + height);
  for (let i = 0; i < legs; i++) {
    const start = cx + (i / (legs - 1) - 0.5) * width * 1.5;
    const reach = Math.round((6 + 3 * Math.sin(i * 2.7)) * radius / 11);
    for (let j = 0; j < reach; j++) {
      const bend = Math.sin(phase * 0.7 + i * 1.6 - j * 0.67);
      page.write(start + bend * (0.5 + j / 4), rim + 1 + j, bend > 0.5 ? ")" : bend < -0.5 ? "(" : "|", i % 2 === 0);
    }
  }
  // Trace the outer hood and its meridians. The inner curves flatten at the rim.
  for (const rib of [-1, -0.54, 0, 0.54, 1]) {
    for (let step = 0; step <= 24; step++) {
      const a = Math.PI * step / 48;
      const x = cx + width * rib * Math.sin(a);
      const y = cy + height * (1 - Math.cos(a));
      const mark = step < 5 ? "_" : Math.abs(rib) < 0.1 ? ":" : rib < 0 ? "/" : "\\";
      page.write(x, y, mark);
    }
  }
  for (let x = -Math.floor(width); x <= width; x++) {
    const scallop = Math.cos(x * 0.85 + phase * 0.13) > 0.3;
    page.write(cx + x, rim + (scallop ? 1 : 0), scallop ? "u" : "_", true);
  }
}

function draw(page: AlmanacPage, props: AsciiJellyfishBellProps, t: number): void {
  const phase = t * 2.4;
  if (props.scene === "twin") {
    jelly(page, 15, 4 + Math.sin(phase) * 0.7, 8, 4, 5, phase);
    jelly(page, 34, 7 + Math.cos(phase) * 0.8, 6, 3, 5, phase + 2);
  } else {
    const nettle = props.scene === "nettle";
    jelly(page, 24 + 2 * Math.sin(t * 0.66), 2 + Math.cos(phase) * 0.7, nettle ? 9 : 13, nettle ? 7 : 5, nettle ? 5 : 9, phase);
  }
}

export const mount: Mount<AsciiJellyfishBellProps> = almanacMount(defaults, draw);
