import { quadrant } from "../../../lib/blocks";
import { GRID_FONT } from "../../../lib/font";
import { createGrid, measureCell } from "../../../lib/glyph-grid";
import { hostAttributes, layer, styleHost } from "../../../lib/host";
import { createLoop, type Loop } from "../../../lib/loop";
import { cssVar, watchPalette } from "../../../lib/palette";
import type { MotionProps, Mount } from "../../../lib/types";

export interface AsciiVacuumFormerProps extends MotionProps {
  /** Shape of the die bolted to the base. */
  die: "low" | "ribs" | "dome";
  /** Depth of the press stroke, from 0.75 to 1 of its available travel. */
  stroke: number;
  /** Press and release rate, from 0.5 to 1.75. */
  speed: number;
}
export const defaults: AsciiVacuumFormerProps = {
  die: "low", stroke: 1, speed: 1, paused: false, time: null, seed: 1,
};

type FormerPoint = readonly [number, number];
const FORMER_COLS = 46;
const FORMER_ROWS = 24;
const FORMER_LEADING = 1.12;
const FORMER_TABLE = 18;
const formerProfiles: Readonly<Record<AsciiVacuumFormerProps["die"], readonly FormerPoint[]>> = {
  low: [[10, 18], [13, 15.4], [17, 10.8], [28, 10.8], [32, 15.4], [35, 18]],
  ribs: [[8, 18], [13, 11.3], [17, 11.3], [21, 16], [24, 16], [28, 8.6], [32, 8.6], [37, 18]],
  dome: [[9, 18], [12, 14], [16, 8.9], [20, 6.5], [25, 6.5], [29, 8.9], [33, 14], [36, 18]],
};

function formerBound(value: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function formerEase(t: number): number {
  return t * t * (3 - 2 * t);
}

function formerMoldHeight(profile: readonly FormerPoint[], x: number): number {
  for (let i = 1; i < profile.length; i++) {
    const [ax, ay] = profile[i - 1]!;
    const [bx, by] = profile[i]!;
    if (x < ax || x > bx) continue;
    const ratio = (x - ax) / (bx - ax);
    return ay + (by - ay) * ratio;
  }
  return FORMER_TABLE;
}

export const mount: Mount<AsciiVacuumFormerProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let alive = true;
  let loop: Loop | null = null;
  const attributes = hostAttributes(host);
  attributes.set("role", null);
  attributes.set("aria-label", null);
  attributes.set("aria-hidden", "true");
  const restore = styleHost(host, { "background-color": cssVar("bg") });
  const tool = layer(host, "under");
  const palette = watchPalette(host, () => loop?.redraw());

  function fitFont(): number {
    const cell = measureCell(GRID_FONT, 100, FORMER_LEADING);
    return Math.max(1, Math.min(26, Math.floor(Math.min(
      (tool.el.clientWidth - 12) / (FORMER_COLS * cell.w / 100),
      (tool.el.clientHeight - 12) / (FORMER_ROWS * FORMER_LEADING),
    ))));
  }
  let fontSize = fitFont();
  const grid = createGrid(tool.el, {
    columns: 0, fontFamily: GRID_FONT, fontSize, lineHeight: FORMER_LEADING,
    renderer: "canvas", fixedCells: true, color: "",
  }, () => loop?.redraw());
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!alive) return;
    const size = fitFont();
    if (size !== fontSize) {
      fontSize = size;
      grid.update({ fontSize });
    }
  }) : null;
  observer?.observe(tool.el);

  function frame(milliseconds: number): void {
    if (!alive) return;
    const ox = Math.floor((grid.cols - FORMER_COLS) / 2);
    const oy = Math.floor((grid.rows - FORMER_ROWS) / 2);
    const put = (x: number, y: number, mark: string, color?: string): void => grid.set(x + ox, y + oy, mark, color);
    const write = (x: number, y: number, text: string, color?: string): void => grid.write(x + ox, y + oy, text, color);
    const { accent, muted } = palette.colors;
    const profile = formerProfiles[props.die] ?? formerProfiles.low;
    const speed = formerBound(props.speed, 1, 0.5, 1.75);
    const stroke = formerBound(props.stroke, 1, 0.75, 1);
    const seed = formerBound(props.seed, 1, 1, 99);
    const clock = 0.16 + milliseconds * speed / 10300 + (seed - 1) * 0.0025;
    const phase = clock - Math.floor(clock);
    const travel = formerEase(Math.min(1, Math.min(phase, 1 - phase) / 0.43));
    const clampHeight = 4 + travel * stroke * 12.5;

    function profileAt(x: number): number {
      return Math.max(4.8, formerMoldHeight(profile, x));
    }
    function filmAt(x: number): number {
      const clearance = 0.92;
      const shoulder = Math.min(profileAt(x), profileAt(x - 0.7) + 0.48, profileAt(x + 0.7) + 0.48);
      return Math.min(clampHeight, shoulder - clearance);
    }
    grid.clear();
    write(4, 2, "┌" + "─".repeat(36) + "┐", muted);
    for (let y = 3; y < FORMER_TABLE; y++) {
      put(4, y, "│", muted);
      put(41, y, "│", muted);
    }
    write(2, FORMER_TABLE, "╞" + "═".repeat(40) + "╡");
    write(2, FORMER_TABLE + 1, "└" + "─".repeat(40) + "┘");
    write(6, 20, "││");
    write(37, 20, "││");
    write(5, 21, "╞══╡");
    write(36, 21, "╞══╡");

    for (let x = 6; x <= 39; x++) {
      const left = profileAt(x - 0.25);
      const right = profileAt(x + 0.25);
      const leftFilm = filmAt(x - 0.25);
      const rightFilm = filmAt(x + 0.25);
      for (let y = 3; y < FORMER_TABLE; y++) {
        const top = y - 0.25;
        const bottom = y + 0.25;
        const mold = quadrant(top >= left, top >= right, bottom >= left, bottom >= right);
        if (mold !== " ") {
          const face = top > Math.max(left, right) + 0.7;
          if (!face) put(x, y, mold);
          else if ((x + y * 2) % 4 === 0) put(x, y, "╱", muted);
        }

        // The colored film is one band across the side guides, free of the mold at every sample.
        const film = quadrant(
          Math.abs(top - leftFilm) < 0.43, Math.abs(top - rightFilm) < 0.43,
          Math.abs(bottom - leftFilm) < 0.43, Math.abs(bottom - rightFilm) < 0.43,
        );
        if (film !== " ") put(x, y, film, accent);
      }
    }
    for (let x = 9; x <= 37; x += 4) put(x, Math.round(filmAt(x)), "┿");
    const clamp = Math.round(clampHeight);
    write(4, clamp, "╞█");
    write(40, clamp, "█╡");
    grid.flush();
    attributes.set("data-pica-ready", "true");
  }

  loop = createLoop({ el: host, fps: 22, paused: props.paused, time: props.time, still: 1400, frame });
  return {
    update(next) {
      if (!alive) return;
      props = { ...props, ...next };
      palette.refresh();
      loop?.update({ paused: props.paused, time: props.time });
      loop?.redraw();
    },
    destroy() {
      if (!alive) return;
      alive = false;
      observer?.disconnect();
      loop?.destroy();
      palette.destroy();
      grid.destroy();
      tool.remove();
      restore();
      attributes.restore();
    },
  };
};
