import { GRID_FONT } from "./font";
import { measureCell } from "./glyph-grid";
import { hostAttributes, layer } from "./host";
import { createLoop } from "./loop";
import { cssVar } from "./palette";
import type { MotionProps, Mount } from "./types";

/** A printable drawing surface. Writes clip at the edges, and may overwrite earlier marks. */
export interface AlmanacPage {
  write(x: number, y: number, text: string, accent?: boolean): void;
  stamp(x: number, y: number, lines: readonly string[], accent?: boolean): void;
  line(x1: number, y1: number, x2: number, y2: number, mark: string, accent?: boolean): void;
}

const ALMANAC_WIDTH = 48;
const ALMANAC_HEIGHT = 20;

/** Draw on fixed text cells and keep the underlying preformatted illustration selectable. */
export function almanacMount<P extends MotionProps & { label: string; speed: number }>(
  initialProps: P,
  draw: (page: AlmanacPage, props: P, seconds: number) => void,
): Mount<P> {
  return (host, initial = {}) => {
    let props = { ...initialProps, ...initial };
    const attributes = hostAttributes(host);
    const holder = layer(host, "over");
    holder.el.style.display = "grid";
    holder.el.style.placeItems = "center";
    const pre = document.createElement("pre");
    pre.setAttribute("data-pica", "");
    pre.setAttribute("data-part", "art");
    pre.style.cssText = "margin:0;white-space:pre;line-height:1;pointer-events:auto;user-select:text;font-variant-ligatures:none;-webkit-text-size-adjust:100%";
    // Keep every cell on the drawing's own grid inside a typeset or right-to-left page.
    Object.assign(pre.style, {
      letterSpacing: "0", wordSpacing: "normal", textTransform: "none",
      textAlign: "left", textIndent: "0", direction: "ltr",
    });
    pre.style.fontFamily = GRID_FONT;
    pre.style.color = cssVar("fg");
    pre.style.width = ALMANAC_WIDTH + "ch";
    holder.el.append(pre);

    // A positive code is plain ink. A negative code is the same character in accent ink.
    const cells = new Int16Array(ALMANAC_WIDTH * ALMANAC_HEIGHT);
    function write(x: number, y: number, text: string, accent = false): void {
      const start = Math.round(x);
      const row = Math.round(y);
      if (row < 0 || row >= ALMANAC_HEIGHT) return;
      for (let i = Math.max(0, -start); i < Math.min(text.length, ALMANAC_WIDTH - start); i++) {
        const code = text.charCodeAt(i);
        cells[row * ALMANAC_WIDTH + start + i] = code === 32 ? 0 : accent ? -code : code;
      }
    }
    const page: AlmanacPage = {
      write,
      stamp(x, y, lines, accent) {
        lines.forEach((text, row) => write(x, y + row, text, accent));
      },
      line(x1, y1, x2, y2, mark, accent) {
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
        for (let i = 0; i <= steps; i++) write(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, mark, accent);
      },
    };
    const previous = new Int16Array(cells.length);
    const rows = Array.from({ length: ALMANAC_HEIGHT }, (_, index) => {
      const row = document.createElement("span");
      row.setAttribute("data-pica", "");
      pre.append(row);
      if (index < ALMANAC_HEIGHT - 1) pre.append("\n");
      return row;
    });
    const advance = measureCell(GRID_FONT, 100, 1).w / 100;
    function fit(): void {
      const fontSize = Math.min(32, (host.clientWidth - 12) / (ALMANAC_WIDTH * advance), (host.clientHeight - 12) / ALMANAC_HEIGHT);
      pre.style.fontSize = Math.max(1, fontSize) + "px";
    }
    function describe(): void {
      const label = props.label.trim();
      attributes.set("role", label ? "img" : null);
      attributes.set("aria-label", label || null);
      attributes.set("aria-hidden", label ? null : "true");
    }
    let updating = false;
    function frame(ms: number, reduced: boolean): void {
      // Replacing a row collapses selections anchored in its text. Hold that drawing while it is copied.
      if (!updating && !reduced && !props.paused && props.time === null) {
        const selection = pre.ownerDocument.getSelection();
        if (selection && !selection.isCollapsed) {
          for (let i = 0; i < selection.rangeCount; i++) {
            if (selection.getRangeAt(i).intersectsNode(pre)) return;
          }
        }
      }
      cells.fill(0);
      const rate = Number.isFinite(props.speed) ? Math.max(0.25, Math.min(2, props.speed)) : 1;
      const phase = Number.isFinite(props.seed) ? ((Math.trunc(props.seed) - 1) % 97) * 0.19 : 0;
      draw(page, props, Math.max(0, ms) * 0.001 * rate + Math.abs(phase));
      rows.forEach((row, y) => {
        const start = y * ALMANAC_WIDTH;
        const band = cells.subarray(start, start + ALMANAC_WIDTH);
        if (band.every((value, x) => value === previous[start + x])) return;
        previous.set(band, start);
        let end = band.length;
        while (end > 0 && band[end - 1] === 0) end--;
        const runs: (string | Node)[] = [];
        for (let x = 0; x < end;) {
          const accent = (band[x] ?? 0) < 0;
          let text = "";
          do {
            text += String.fromCharCode(Math.abs(band[x++] ?? 0) || 32);
          } while (x < end && ((band[x] ?? 0) < 0) === accent);
          if (accent) {
            const span = document.createElement("span");
            span.setAttribute("data-pica", "");
            span.style.color = cssVar("accent");
            span.textContent = text;
            runs.push(span);
          } else {
            runs.push(text);
          }
        }
        row.replaceChildren(...runs);
      });
    }
    fit();
    describe();
    const resize = new ResizeObserver(fit);
    resize.observe(host);
    const loop = createLoop({ el: host, paused: props.paused, time: props.time, fps: 16, still: 900, frame });
    attributes.set("data-pica-ready", "true");
    let active = true;
    return {
      update(next) {
        if (!active) return;
        props = { ...props, ...next };
        describe();
        updating = true;
        try {
          loop.update({ paused: props.paused, time: props.time });
          loop.redraw();
        } finally {
          updating = false;
        }
      },
      destroy() {
        if (!active) return;
        active = false;
        resize.disconnect();
        loop.destroy();
        holder.remove();
        attributes.restore();
      },
    };
  };
}
