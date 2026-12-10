# Potter's Wheel

> Turning clay carries a moving slip mark around a vessel on a low kick wheel.

Category: ascii. Tags: studio, ceramics, vessel, illustration, printable. Animated. Holds a still frame under prefers-reduced-motion, and stops offscreen and in hidden tabs. Size: 3.4 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/ascii-potters-wheel.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Presets

Use these JSON props in React or as window.PICA_PROPS in HTML. The catalog applies them before copying either format.

### Storage Jar

A shouldered jar turns on the clay bat.

```json
{
  "scene": "jar"
}
```

### Open Bowl

A wide, shallow vessel sits below its elliptical lip.

```json
{
  "scene": "bowl"
}
```

### Bottle Neck

A narrow neck rises from full clay shoulders.

```json
{
  "scene": "bottle"
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `scene` | "jar" \| "bowl" \| "bottle" | `"jar"` | Vessel profile. |
| `speed` | number | `1` | Wheel speed as a multiple of the normal pace. |
| `label` | string | `"Turning clay carries a moving slip mark around a vessel on a low kick wheel."` | Accessible description of the illustration. An empty label makes it decorative. |
| `paused` | boolean | `false` | Stop animating and hold the current frame. |
| `time` | number \| null | `null` | Render exactly this animation time, in milliseconds, and do not animate. Null animates. |
| `seed` | number | `1` | Seed for every random choice, so the same seed always draws the same frame. |

## Colors

Draws with `--pica-fg`, `--pica-accent`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Potter's Wheel · ascii-potters-wheel
// MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
// Docs and credits: https://github.com/rishabbalak/picagram

// lib/events.ts
/** Events a core reports from its host. Each is a CustomEvent named "pica:" plus the event's name in lower
 *  case, dispatched on the host without bubbling, so a composed child's events never reach its parent's
 *  listeners. React wrappers turn them into `on` props through lib/use-pica.ts. A core emits only in
 *  response to input, never from mount or update, so echoing a value back cannot loop.
 *  See docs/architecture/contract.md. */

/** The DOM event type for an event name: "valueChange" becomes "pica:valuechange". */
function eventType(name: string): string {
  return `pica:${name.toLowerCase()}`;
}

/** A function that dispatches a core's events on its host. `E` maps each event name to its detail. */
function emitter<E>(host: HTMLElement): <K extends keyof E & string>(name: K, detail: E[K]) => void {
  return (name, detail) => {
    host.dispatchEvent(new CustomEvent(eventType(name), { detail, bubbles: false }));
  };
}

// lib/types.ts
/** The contract every Pica core implements. See docs/architecture/contract.md. */

/** A mounted component. */
interface PicaInstance<P> {
  /** Merge new prop values. The core decides what has to be rebuilt. */
  update(props: Partial<P>): void;
  /** Stop all work and remove everything the core added. Safe to call twice. */
  destroy(): void;
}

/** Mounts a core into a host element. Props are JSON values, so they pass through window.PICA_PROPS,
 *  postMessage, and the catalog's inspector unchanged. */
type Mount<P> = (host: HTMLElement, props?: Partial<P>) => PicaInstance<P>;

/** Any value JSON can carry. A prop may hold one. A core never writes into it, because React passes the
 *  parent's own objects; compare with sameJson from lib/json.ts. */
type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

/** Props every animated core accepts, so captures and reduced motion behave the same everywhere. */
interface MotionProps {
  /** Stop animating and hold the current frame. */
  paused: boolean;
  /** Render exactly this animation time, in milliseconds, and do not animate. Null animates. */
  time: number | null;
  /** Seed for every random choice, so the same seed always draws the same frame. */
  seed: number;
}

// lib/use-pica.ts
/** React props for a core's events: an event named valueChange becomes onValueChange. */
type Handlers<Events> = {
  [K in keyof Events & string as `on${Capitalize<K>}`]?: (detail: Events[K]) => void;
};

/** Colors for one instance. Each sets a --pica-* custom property on the host, which beats a value inherited
 *  from the page. See lib/palette.ts. */
interface PaletteProp {
  fg?: string;
  bg?: string;
  accent?: string;
  muted?: string;
}

/** Props every wrapper accepts besides its core's own. */
interface WrapperProps {
  className?: string;
  style?: CSSProperties;
  /** Colors for this instance, as CSS colors. Unset tokens follow the page. */
  palette?: PaletteProp;
}

/** The host style for a palette: one custom property per token that is set. */
function paletteStyle(palette: PaletteProp | undefined): CSSProperties {
  const style: Record<string, string> = {};
  for (const [token, color] of Object.entries(palette ?? {})) {
    if (color) style[`--pica-${token}`] = color;
  }
  return style as CSSProperties;
}

/** Mounts a Pica core into the returned ref, forwards data prop changes to it, and calls `on` props when the
 *  core reports events. Data props are JSON, so a JSON key is enough to detect a change. Functions stay out
 *  of that key, so an inline handler never causes an update. `E` is the host element's type. */
function usePica<P, E extends HTMLElement = HTMLDivElement>(mount: Mount<P>, props: Partial<P>) {
  const ref = useRef<E>(null);
  const instance = useRef<PicaInstance<P> | null>(null);
  const { data, handlers } = splitProps(props);
  const latest = useRef(data);
  latest.current = data;
  const listeners = useRef(handlers);
  listeners.current = handlers;
  const key = JSON.stringify(data);
  const names = Object.keys(handlers).sort().join(" ");

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const mounted = mount(host, latest.current);
    instance.current = mounted;
    return () => {
      mounted.destroy();
      instance.current = null;
    };
  }, [mount]);

  useEffect(() => {
    instance.current?.update(latest.current);
  }, [key]);

  useEffect(() => {
    const host = ref.current;
    if (!host || !names) return;
    const removers = names.split(" ").map((name) => {
      const type = eventType(name.slice(2));
      const listener = (event: Event): void => listeners.current[name]?.((event as CustomEvent).detail);
      host.addEventListener(type, listener);
      return () => host.removeEventListener(type, listener);
    });
    return () => {
      for (const remove of removers) remove();
    };
  }, [names]);

  return ref;
}

/** Splits props into data, which goes to the core, and `on` handlers, which listen for its events. Undefined
 *  values are dropped, so an unset prop keeps the core's default. */
function splitProps<P>(props: Partial<P>): { data: Partial<P>; handlers: Record<string, (detail: unknown) => void> } {
  const data: Record<string, unknown> = {};
  const handlers: Record<string, (detail: unknown) => void> = {};
  for (const [name, raw] of Object.entries(props)) {
    const value: unknown = raw;
    if (value === undefined) continue;
    if (typeof value === "function" && /^on[A-Z]/.test(name)) handlers[name] = value as (detail: unknown) => void;
    else data[name] = value;
  }
  return { data: data as Partial<P>, handlers };
}

// lib/font.ts
/** The monospace stack glyph components default to. It lives in its own module, so a text component that
 *  never draws a grid does not carry lib/glyph-grid.ts into its single React file just for the font. */
const GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

// lib/host.ts
/** What a core may change on its host, and the nodes it adds, each undone on destroy. A core never writes
 *  to, moves, or removes a node it did not create, and every node it adds carries data-pica.
 *  See docs/architecture/contract.md. */

/** A number unique across every Pica component on the page. Each pasted component carries its own copy of
 *  lib/, so the counter lives on globalThis rather than in this module. */
function nextSerial(): number {
  const g = globalThis as unknown as { __picaSerial?: number };
  g.__picaSerial = (g.__picaSerial ?? 0) + 1;
  return g.__picaSerial;
}

/** An id for ARIA relationships, such as the listbox a trigger controls. */
function nextId(prefix: string): string {
  return `${prefix}-${nextSerial()}`;
}

/** Hosts that had no style attribute before any core styled them, so the last restore can remove it. */
const unstyled = new WeakMap<HTMLElement, boolean>();

/** Sets inline styles on the host, named as in CSS, and returns a function that puts back what was there.
 *  Calling the function twice is harmless. */
function styleHost(host: HTMLElement, styles: Readonly<Record<string, string>>): () => void {
  if (!unstyled.has(host)) unstyled.set(host, !host.hasAttribute("style"));
  const before = Object.keys(styles).map(
    (name) => [name, host.style.getPropertyValue(name), host.style.getPropertyPriority(name)] as const,
  );
  for (const [name, value] of Object.entries(styles)) host.style.setProperty(name, value);
  let restored = false;
  return () => {
    if (restored) return;
    restored = true;
    for (const [name, value, priority] of before) {
      if (value) host.style.setProperty(name, value, priority);
      else host.style.removeProperty(name);
    }
    if (host.style.length === 0 && unstyled.get(host)) host.removeAttribute("style");
  };
}

/** Attributes a core sets on its host over its lifetime, such as disabled or aria-busy. */
interface HostAttributes {
  /** Sets an attribute, or removes it when `value` is null. */
  set(name: string, value: string | null): void;
  /** Puts back every attribute set through this object as it was before the first change. */
  restore(): void;
}

/** Tracks attribute changes on the host, remembering each attribute's first value so destroy can restore it. */
function hostAttributes(host: HTMLElement): HostAttributes {
  const original = new Map<string, string | null>();
  const apply = (name: string, value: string | null): void => {
    if (value === null) host.removeAttribute(name);
    else host.setAttribute(name, value);
  };
  return {
    set(name, value) {
      if (!original.has(name)) original.set(name, host.getAttribute(name));
      apply(name, value);
    },
    restore() {
      for (const [name, value] of original) apply(name, value);
      original.clear();
    },
  };
}

/** A node drawn over or under the host's content. It is the core's own, hidden from assistive technology,
 *  and ignores the pointer, so content beneath it stays clickable. */
interface Layer {
  readonly el: HTMLElement;
  /** Removes the node and undoes the host styles it needed. */
  remove(): void;
}

/** Adds a layer that covers the host. "over" paints above the host's content; "under" paints below it and
 *  above the host's background, which needs the host to be its own stacking context. */
function layer(host: HTMLElement, where: "under" | "over", tag: keyof HTMLElementTagNameMap = "div"): Layer {
  const el = document.createElement(tag);
  el.setAttribute("data-pica", "");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:${where === "under" ? -1 : 1}`;
  const styles: Record<string, string> = {};
  if (getComputedStyle(host).position === "static") styles.position = "relative";
  if (where === "under") styles.isolation = "isolate";
  const restore = styleHost(host, styles);
  if (where === "under") host.prepend(el);
  else host.append(el);
  return {
    el,
    remove() {
      el.remove();
      restore();
    },
  };
}

/** A stylesheet that applies to one host only, through a data-pica-id attribute. It scopes by attribute
 *  rather than class, because React resets `class` whenever `className` changes. One scope per host. */
interface Scope {
  /** The selector for this host, such as [data-pica-id="7"]. Write every rule against it. */
  readonly selector: string;
  /** Replaces the scoped rules. */
  setRules(css: string): void;
  /** Removes the stylesheet and the attribute. */
  destroy(): void;
}

function scope(host: HTMLElement): Scope {
  const id = String(nextSerial());
  host.setAttribute("data-pica-id", id);
  const style = document.createElement("style");
  style.setAttribute("data-pica", "");
  host.append(style);
  return {
    selector: `[data-pica-id="${id}"]`,
    setRules(css) {
      style.textContent = css;
    },
    destroy() {
      style.remove();
      host.removeAttribute("data-pica-id");
    },
  };
}

// lib/palette.ts
/** The four colors every component draws with. They live in CSS custom properties, so they cascade: set
 *  them once on a page or a section and every component follows, including on a theme switch. A wrapper's
 *  palette prop writes the same properties onto one host. This is the only module that reads them.
 *  See STYLE.md and docs/decisions/0005-palette.md. */

type Token = "fg" | "bg" | "accent" | "muted";

const TOKENS: readonly Token[] = ["fg", "bg", "accent", "muted"];

/** What each token falls back to when neither the page nor a palette prop sets it. Muted is the ink at 65%,
 *  which keeps 4.5:1 contrast on both the dark and the light ground. */
const TOKEN_FALLBACK: Readonly<Record<Token, string>> = {
  fg: "currentColor",
  bg: "transparent",
  accent: "#13C4A3",
  muted: "color-mix(in srgb, var(--pica-fg, currentColor) 65%, transparent)",
};

/** The CSS value of a token, with its fallback, for use in a style: var(--pica-accent, #13C4A3). */
function cssVar(token: Token): string {
  return `var(--pica-${token}, ${TOKEN_FALLBACK[token]})`;
}

/** A readable ink for text set on a token's color: black on a light color, white on a dark one. Relative
 *  color syntax does it in CSS alone, so it follows any palette without script. */
function cssOn(token: Token): string {
  return `oklch(from ${cssVar(token)} clamp(0, (0.62 - l) * 1000, 1) 0 0)`;
}

/** Each token's color as the browser computes it, usable as a canvas fill. */
type Colors = Readonly<Record<Token, string>>;

/** Event types the probe stops, so its transitions never reach the page's own listeners. */
const PROBE_EVENTS = ["transitionrun", "transitionstart", "transitionend", "transitioncancel"] as const;

/** A zero-size probe inside the host whose color properties are the four tokens, so currentColor,
 *  light-dark(), and color-mix() resolve exactly as they do on the page. */
function createProbe(host: HTMLElement): HTMLElement {
  const probe = document.createElement("span");
  probe.setAttribute("data-pica", "");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = [
    "position:absolute",
    "width:0",
    "height:0",
    "overflow:hidden",
    "visibility:hidden",
    "pointer-events:none",
    `color:${cssVar("fg")}`,
    `background-color:${cssVar("bg")}`,
    `border-top:0 solid ${cssVar("accent")}`,
    `outline:0 solid ${cssVar("muted")}`,
    // A 1 ms transition turns any change to a token into a transitionend event, which watchPalette hears.
    "transition:color 1ms,background-color 1ms,border-top-color 1ms,outline-color 1ms",
  ].join(";");
  host.appendChild(probe);
  return probe;
}

function probeColors(probe: HTMLElement): Colors {
  const style = getComputedStyle(probe);
  return { fg: style.color, bg: style.backgroundColor, accent: style.borderTopColor, muted: style.outlineColor };
}

/** Reads the four colors once. A core that needs them every frame keeps a watchPalette handle instead. */
function readPalette(host: HTMLElement): Colors {
  const probe = createProbe(host);
  const colors = probeColors(probe);
  probe.remove();
  return colors;
}

interface PaletteWatch {
  /** The colors as of the last read. */
  readonly colors: Colors;
  /** Reads again now, for example in update() or after a resize. Returns true when any color changed. */
  refresh(): boolean;
  /** Removes the probe and its listeners. */
  destroy(): void;
}

/** Keeps a probe in the host and calls `onChange` whenever a token's color changes, however it changed: a
 *  theme class, a media query, a palette prop, or a React style. Canvas and WebGL components repaint there.
 *  A page that turns every transition off hides these changes, so cores also call refresh() in update(). */
function watchPalette(host: HTMLElement, onChange: (colors: Colors) => void): PaletteWatch {
  const probe = createProbe(host);
  let colors = probeColors(probe);

  function refresh(): boolean {
    const next = probeColors(probe);
    const differs = TOKENS.some((token) => next[token] !== colors[token]);
    colors = next;
    return differs;
  }

  const onEvent = (event: Event): void => {
    event.stopPropagation();
    if (event.type === "transitionend" && refresh()) onChange(colors);
  };
  for (const type of PROBE_EVENTS) probe.addEventListener(type, onEvent);

  return {
    get colors() {
      return colors;
    },
    refresh,
    destroy() {
      for (const type of PROBE_EVENTS) probe.removeEventListener(type, onEvent);
      probe.remove();
    },
  };
}

// lib/glyph-grid.ts
/** A monospace cell grid painted as text rows or onto a canvas. See docs/architecture/contract.md. */

interface GridOptions {
  /** CSS font-family stack. Must be monospace. */
  fontFamily: string;
  /** Glyph size in CSS pixels. Ignored when `columns` is above zero. */
  fontSize: number;
  /** Fit exactly this many columns across the host and derive the glyph size from it. 0 uses `fontSize`. */
  columns: number;
  /** Line height as a multiple of the glyph size. */
  lineHeight: number;
  /** "dom" keeps glyphs as text and is cheapest up to DOM_CELL_LIMIT cells. "canvas" handles more
   *  cells and per-cell color. "auto" picks by cell count. */
  renderer: "dom" | "canvas" | "auto";
  /** Glyph color. Empty uses --pica-fg, and failing that the host's inherited color. */
  color: string;
  /** Canvas only: position and fit each glyph to its cell when fallback fonts have unequal advances. */
  fixedCells?: boolean;
}

/** Above this many cells, "auto" paints to a canvas instead of text rows. */
const DOM_CELL_LIMIT = 12000;

interface Grid {
  readonly cols: number;
  readonly rows: number;
  /** Cell width over cell height, for sampling images and fields without stretching them. */
  readonly aspect: number;
  /** Cell width in CSS pixels, for mapping a pointer or a layout onto cells. */
  readonly cellWidth: number;
  /** Cell height in CSS pixels. */
  readonly cellHeight: number;
  /** The CSS font shorthand glyphs are drawn in. */
  readonly font: string;
  /** Writes one glyph into the back buffer. `color` is honored by the canvas renderer only. */
  set(x: number, y: number, glyph: string, color?: string): void;
  /** Writes a string starting at (x, y), clipped to the grid. */
  write(x: number, y: number, text: string, color?: string): void;
  /** Fills the back buffer. */
  clear(glyph?: string): void;
  /** Paints the rows that changed since the last flush. */
  flush(): void;
  update(options: Partial<GridOptions>): void;
  destroy(): void;
}

let measurer: CanvasRenderingContext2D | null | undefined;

/** A glyph's advance as a share of the font size, or 0.6 where nothing can be measured. Measured on every
 *  call, because a web font can finish loading between calls. */
function advanceOf(fontFamily: string): number {
  if (measurer === undefined) measurer = document.createElement("canvas").getContext("2d");
  if (!measurer) return 0.6;
  measurer.font = `100px ${fontFamily}`;
  return measurer.measureText("M").width / 100 || 0.6;
}

/** The cell a glyph grid draws for this font, in CSS pixels. */
function measureCell(fontFamily: string, fontSize: number, lineHeight: number): { w: number; h: number } {
  return { w: fontSize * advanceOf(fontFamily), h: Math.max(1, Math.round(fontSize * lineHeight)) };
}

/** Creates a grid inside `host`. `onLayout` runs whenever the cell count changes (resize, font load),
 *  after which the back buffer is blank and the caller should draw again. */
function createGrid(host: HTMLElement, options: GridOptions, onLayout: () => void): Grid {
  let opts: GridOptions = { ...options };
  let cols = 1;
  let rows = 1;
  let cellW = 7.2;
  let cellH = 14;
  let fontPx = 12;
  let width = -1;
  let height = -1;
  let cells: string[] = [" "];
  let tints: (string | undefined)[] = [undefined];
  let shown: string[] = [];
  let view: HTMLElement | null = null;
  let lines: HTMLElement[] = [];
  let ctx: CanvasRenderingContext2D | null = null;
  let ink = "";
  let alive = true;

  const restoreHost = styleHost(
    host,
    getComputedStyle(host).position === "static" ? { position: "relative", overflow: "hidden" } : { overflow: "hidden" },
  );
  const font = (): string => `${fontPx}px ${opts.fontFamily}`;

  /** Recomputes the cell grid from the host's size. Returns true when the grid was rebuilt. */
  function layout(force: boolean): boolean {
    const w = host.clientWidth;
    const h = host.clientHeight;
    const advance = advanceOf(opts.fontFamily);
    const px = opts.columns > 0 ? Math.max(1, w) / (opts.columns * advance) : opts.fontSize;
    const nextCellH = Math.max(1, Math.round(px * opts.lineHeight));
    const nextCols = Math.max(1, opts.columns > 0 ? opts.columns : Math.floor(w / (px * advance)));
    const nextRows = Math.max(1, Math.floor(h / nextCellH));
    if (!force && w === width && h === height && nextCols === cols && nextRows === rows) return false;
    width = w;
    height = h;
    fontPx = px;
    cellW = px * advance;
    cellH = nextCellH;
    cols = nextCols;
    rows = nextRows;
    cells = new Array<string>(cols * rows).fill(" ");
    tints = new Array<string | undefined>(cols * rows).fill(undefined);
    mountView();
    return true;
  }

  function mountView(): void {
    view?.remove();
    lines = [];
    ctx = null;
    const color = opts.color || cssVar("fg");
    const mode = opts.renderer === "auto" ? (cols * rows > DOM_CELL_LIMIT ? "canvas" : "dom") : opts.renderer;
    if (mode === "dom") {
      const pre = document.createElement("pre");
      pre.style.cssText = [
        "position:absolute", "inset:0", "margin:0", "padding:0", "overflow:hidden",
        "white-space:pre", "letter-spacing:0", "user-select:none", "pointer-events:none",
        "font-kerning:none", "font-variant-ligatures:none",
        `font-family:${opts.fontFamily}`, `font-size:${fontPx}px`, `line-height:${cellH}px`, `color:${color}`,
      ].join(";");
      for (let y = 0; y < rows; y++) {
        const line = document.createElement("span");
        line.style.display = "block";
        line.style.height = `${cellH}px`;
        pre.appendChild(line);
        lines.push(line);
      }
      view = pre;
    } else {
      const canvas = document.createElement("canvas");
      // Text rows follow a palette change through CSS on their own; a canvas has to be painted again. A 1 ms
      // color transition turns any change to its ink into a transitionend, which repaints it, for far fewer
      // bytes than a palette watcher.
      canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;color:${color};transition:color 1ms`;
      canvas.addEventListener("transitionend", (event) => {
        event.stopPropagation();
        if (ctx && view === canvas) paintCanvas(ctx, canvas);
      });
      const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.textBaseline = "middle";
        ctx.font = font();
      }
      view = canvas;
    }
    view.setAttribute("data-pica", "");
    view.setAttribute("aria-hidden", "true");
    shown = new Array<string>(rows).fill("\u0000");
    ink = "";
    host.appendChild(view);
  }

  function paintCanvas(context: CanvasRenderingContext2D, target: HTMLElement): void {
    const color = getComputedStyle(target).color;
    if (color !== ink) {
      ink = color;
      shown.fill("\u0000");
    }
    for (let y = 0; y < rows; y++) {
      const start = y * cols;
      const text = cells.slice(start, start + cols).join("");
      let tinted = false;
      for (let x = 0; x < cols; x++) {
        if (tints[start + x] !== undefined) {
          tinted = true;
          break;
        }
      }
      const key = tinted ? `${text}\u0000${tints.slice(start, start + cols).join(",")}` : text;
      if (key === shown[y]) continue;
      shown[y] = key;
      const top = y * cellH;
      context.clearRect(0, top, width, cellH);
      if (opts.fixedCells) {
        for (let x = 0; x < cols; x++) {
          const glyph = cells[start + x] ?? " ";
          if (glyph === " ") continue;
          context.fillStyle = tints[start + x] ?? ink;
          context.fillText(glyph, x * cellW, top + cellH / 2, cellW);
        }
        continue;
      }
      if (!tinted) {
        context.fillStyle = ink;
        context.fillText(text, 0, top + cellH / 2);
        continue;
      }
      // One fillText per run of same-colored cells: monospace advances keep every glyph on its cell.
      let x = 0;
      while (x < cols) {
        const tint = tints[start + x] ?? ink;
        let end = x + 1;
        while (end < cols && (tints[start + end] ?? ink) === tint) end++;
        context.fillStyle = tint;
        context.fillText(cells.slice(start + x, start + end).join(""), x * cellW, top + cellH / 2);
        x = end;
      }
    }
  }

  function paintText(): void {
    for (let y = 0; y < rows; y++) {
      const row = cells.slice(y * cols, (y + 1) * cols).join("");
      if (row === shown[y]) continue;
      shown[y] = row;
      const line = lines[y];
      if (line) line.textContent = row;
    }
  }

  function set(x: number, y: number, glyph: string, color?: string): void {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = y * cols + x;
    cells[i] = glyph;
    tints[i] = color;
  }

  const resizeObserver = typeof ResizeObserver === "function"
    ? new ResizeObserver(() => {
        if (alive && layout(false)) onLayout();
      })
    : null;
  resizeObserver?.observe(host);

  const onFonts = (): void => {
    if (alive && layout(true)) onLayout();
  };
  document.fonts.addEventListener("loadingdone", onFonts);

  layout(true);

  return {
    get cols() {
      return cols;
    },
    get rows() {
      return rows;
    },
    get aspect() {
      return cellW / cellH;
    },
    get cellWidth() {
      return cellW;
    },
    get cellHeight() {
      return cellH;
    },
    get font() {
      return font();
    },
    set,
    write(x, y, text, color) {
      let i = 0;
      for (const glyph of text) {
        set(x + i, y, glyph, color);
        i++;
      }
    },
    clear(glyph = " ") {
      cells.fill(glyph);
      tints.fill(undefined);
    },
    flush() {
      if (!view) return;
      if (ctx) paintCanvas(ctx, view);
      else paintText();
    },
    update(next) {
      opts = { ...opts, ...next };
      layout(true);
      onLayout();
    },
    destroy() {
      alive = false;
      resizeObserver?.disconnect();
      document.fonts.removeEventListener("loadingdone", onFonts);
      view?.remove();
      view = null;
      restoreHost();
    },
  };
}

// lib/loop.ts
/** The only place Pica schedules frames. Cores never call requestAnimationFrame themselves.
 *  A loop animates only while its element is on screen, the tab is visible, motion is allowed,
 *  it is not paused, and no fixed time is set. Otherwise it shows a single held frame. */

interface LoopState {
  /** Hold the current frame. */
  paused: boolean;
  /** Show exactly this animation time, in milliseconds, and do not animate. Null animates. */
  time: number | null;
  /** Frames per second ceiling. */
  fps: number;
  /** The frame shown under prefers-reduced-motion, in milliseconds of animation time. */
  still: number;
}

interface LoopOptions extends LoopState {
  /** Element whose visibility on screen gates the loop. */
  el: Element;
  /** Draws the frame for animation time `t`, in milliseconds. `reduced` is true while the viewer asks for
   *  reduced motion, so a core can drop pointer effects then too. */
  frame: (t: number, reduced: boolean) => void;
}

interface Loop {
  update(state: Partial<LoopState>): void;
  /** Draws the current frame again, for example after a resize. */
  redraw(): void;
  /** Whether the viewer asks for reduced motion right now. */
  readonly reduced: boolean;
  destroy(): void;
}

/** A gap longer than this, such as a tab switch, advances the animation by this much at most. */
const MAX_STEP_MS = 100;

function createLoop(options: LoopOptions): Loop {
  const { el, frame } = options;
  let state: LoopState = { paused: options.paused, time: options.time, fps: options.fps, still: options.still };
  let t = 0;
  let last = 0;
  let raf = 0;
  let onScreen = true;
  let tabVisible = typeof document === "undefined" || document.visibilityState !== "hidden";
  const motionQuery = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduced = motionQuery?.matches ?? false;

  const animating = (): boolean =>
    !state.paused && state.time === null && !reduced && onScreen && tabVisible;
  const heldTime = (): number => (state.time !== null ? state.time : reduced ? state.still : t);

  function tick(now: number): void {
    raf = 0;
    if (!animating()) return;
    if (last === 0) last = now;
    const elapsed = now - last;
    // One millisecond of tolerance so a 60 Hz display lands evenly on a 30 fps ceiling.
    if (elapsed >= 1000 / Math.max(1, state.fps) - 1) {
      t += Math.min(elapsed, MAX_STEP_MS);
      last = now;
      frame(t, reduced);
    }
    raf = requestAnimationFrame(tick);
  }

  function sync(drawHeld: boolean): void {
    const go = animating();
    if (go && raf === 0) {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else if (!go && raf !== 0) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (!go && drawHeld) frame(heldTime(), reduced);
  }

  const observer = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        onScreen = entry ? entry.isIntersecting : true;
        sync(false);
      })
    : null;
  observer?.observe(el);

  const onVisibility = (): void => {
    tabVisible = document.visibilityState !== "hidden";
    sync(false);
  };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);

  const onMotion = (): void => {
    reduced = motionQuery?.matches ?? false;
    sync(true);
  };
  motionQuery?.addEventListener("change", onMotion);

  frame(heldTime(), reduced);
  sync(false);

  return {
    update(next) {
      const timeChanged = next.time !== undefined && next.time !== state.time;
      state = { ...state, ...next };
      if (state.time !== null) t = state.time;
      sync(timeChanged || next.paused !== undefined || next.still !== undefined);
    },
    redraw() {
      frame(heldTime(), reduced);
    },
    get reduced() {
      return reduced;
    },
    destroy() {
      if (raf !== 0) cancelAnimationFrame(raf);
      raf = 0;
      observer?.disconnect();
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
      motionQuery?.removeEventListener("change", onMotion);
    },
  };
}

// lib/ascii-almanac.ts
/** A printable drawing surface. Writes clip at the edges, and may overwrite earlier marks. */
interface AlmanacPage {
  write(x: number, y: number, text: string, accent?: boolean): void;
  stamp(x: number, y: number, lines: readonly string[], accent?: boolean): void;
  line(x1: number, y1: number, x2: number, y2: number, mark: string, accent?: boolean): void;
}

const ALMANAC_WIDTH = 48;
const ALMANAC_HEIGHT = 20;

/** Draw on fixed text cells and keep the underlying preformatted illustration selectable. */
function almanacMount<P extends MotionProps & { label: string; speed: number }>(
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

// registry/ascii/ascii-potters-wheel/core.ts
export interface AsciiPottersWheelProps extends MotionProps {
  /** Vessel profile. */
  scene: "jar" | "bowl" | "bottle";
  /** Wheel speed as a multiple of the normal pace. */
  speed: number;
  /** Accessible description of the illustration. An empty label makes it decorative. */
  label: string;
}

export const defaults: AsciiPottersWheelProps = {
  scene: "jar",
  speed: 1,
  label: "Turning clay carries a moving slip mark around a vessel on a low kick wheel.",
  paused: false,
  time: null,
  seed: 1,
};

const PROFILES = {
  jar: [5, 4, 4, 7, 9, 10, 10, 9, 8, 6],
  bowl: [13, 13, 12, 11, 9, 7, 5],
  bottle: [3, 3, 3, 3, 5, 7, 8, 8, 7, 6, 5],
};
function draw(page: AlmanacPage, props: AsciiPottersWheelProps, t: number): void {
  const profile = PROFILES[props.scene] ?? PROFILES.jar;
  const cx = 24;
  const top = 13 - profile.length;
  const lip = profile[0] ?? 4;
  page.stamp(6, 13, [
    "   .---------------------------.",
    "  (=============================)",
    "   '-----------.||.------------'",
    "                ||",
    "       .========||========.",
    "      (____________________)",
    "           /_/      \\_\\",
  ]);
  page.write(cx - lip + 1, top - 1, "." + "-".repeat(2 * lip - 3) + ".");
  for (const [row, radius] of profile.entries()) {
    const last = profile[Math.max(0, row - 1)] ?? radius;
    const y = top + row;
    if (row > 0 && Math.abs(radius - last) > 1) {
      const side = Math.min(radius, last) + 1;
      const run = "_".repeat(Math.abs(radius - last) - 1);
      page.write(cx - side - run.length + 1, y - (radius > last ? 0 : 1), run);
      page.write(cx + side, y - (radius > last ? 0 : 1), run);
    }
    page.write(cx - radius, y, last === radius ? "(" : last < radius ? "/" : "\\");
    page.write(cx + radius, y, last === radius ? ")" : last < radius ? "\\" : "/");
    if (row === 0) {
      page.write(cx - radius + 1, y, "_".repeat(2 * radius - 1));
      continue;
    }
    // Slip ridges stay on the clay. Their bright face travels around its visible half.
    const a = t * 2.7 + row * 0.37;
    const face = Math.cos(a) >= 0 ? a : a + Math.PI;
    page.write(cx + Math.sin(face) * (radius - 2) - 1, y, row % 3 === 0 ? "==" : "::", true);
    if (row === profile.length - 2) page.write(cx - radius + 1, y, "_" + ".".repeat(radius - 3));
  }
  const foot = profile[profile.length - 1] ?? 5;
  page.write(cx - foot + 1, 12, "_".repeat(2 * foot - 1));
  const tread = Math.round(5 * Math.sin(t * 2.7));
  page.write(22 + tread, 17, "|||", true);
}

export const mount: Mount<AsciiPottersWheelProps> = almanacMount(defaults, draw);

// registry/ascii/ascii-potters-wheel/index.tsx
export type AsciiPottersWheelComponentProps = Partial<AsciiPottersWheelProps> & WrapperProps;

/** Turning clay carries a moving slip mark around a vessel on a low kick wheel. */
export function AsciiPottersWheel({ className, style, palette, ...props }: AsciiPottersWheelComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Potter's Wheel · ascii-potters-wheel
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Potter's Wheel · Pica</title>
<style>:root { --pica-accent: #13C4A3; }
html, body { margin: 0; height: 100%; background: #0a0a0a; color: #f1f1ef; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
@media (prefers-color-scheme: light) { html:not([data-ground]), html:not([data-ground]) body { background: #f1f1ef; color: #0a0a0a; } }
html[data-ground="paper"], html[data-ground="paper"] body { background: #f1f1ef; color: #0a0a0a; }
html[data-ground="checker"] body { background: repeating-conic-gradient(#161616 0% 25%, #0a0a0a 0% 50%) 50% / 24px 24px; }
#pica { width: 100%; height: 100%; }
html[data-stage="flow"] #pica, html[data-stage="flow"] #root > * { height: auto; min-height: 100vh; }
.pica-stage { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: clamp(20px, 3.2vw, 40px); }
.pica-stage #pica { width: auto; height: auto; }
.pica-stage span#pica, .pica-stage div#pica { display: inline-block; }</style>
</head>
<body>
<div id="pica"></div>
<script>
"use strict";
var PicaAsciiPottersWheel = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // registry/ascii/ascii-potters-wheel/core.ts
  var core_exports = {};
  __export(core_exports, {
    defaults: () => defaults,
    mount: () => mount
  });

  // lib/font.ts
  var GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

  // lib/host.ts
  var unstyled = /* @__PURE__ */ new WeakMap();
  function styleHost(host, styles) {
    if (!unstyled.has(host)) unstyled.set(host, !host.hasAttribute("style"));
    const before = Object.keys(styles).map(
      (name) => [name, host.style.getPropertyValue(name), host.style.getPropertyPriority(name)]
    );
    for (const [name, value] of Object.entries(styles)) host.style.setProperty(name, value);
    let restored = false;
    return () => {
      if (restored) return;
      restored = true;
      for (const [name, value, priority] of before) {
        if (value) host.style.setProperty(name, value, priority);
        else host.style.removeProperty(name);
      }
      if (host.style.length === 0 && unstyled.get(host)) host.removeAttribute("style");
    };
  }
  function hostAttributes(host) {
    const original = /* @__PURE__ */ new Map();
    const apply = (name, value) => {
      if (value === null) host.removeAttribute(name);
      else host.setAttribute(name, value);
    };
    return {
      set(name, value) {
        if (!original.has(name)) original.set(name, host.getAttribute(name));
        apply(name, value);
      },
      restore() {
        for (const [name, value] of original) apply(name, value);
        original.clear();
      }
    };
  }
  function layer(host, where, tag = "div") {
    const el = document.createElement(tag);
    el.setAttribute("data-pica", "");
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:${where === "under" ? -1 : 1}`;
    const styles = {};
    if (getComputedStyle(host).position === "static") styles.position = "relative";
    if (where === "under") styles.isolation = "isolate";
    const restore = styleHost(host, styles);
    if (where === "under") host.prepend(el);
    else host.append(el);
    return {
      el,
      remove() {
        el.remove();
        restore();
      }
    };
  }

  // lib/palette.ts
  var TOKEN_FALLBACK = {
    fg: "currentColor",
    bg: "transparent",
    accent: "#13C4A3",
    muted: "color-mix(in srgb, var(--pica-fg, currentColor) 65%, transparent)"
  };
  function cssVar(token) {
    return `var(--pica-${token}, ${TOKEN_FALLBACK[token]})`;
  }

  // lib/glyph-grid.ts
  var measurer;
  function advanceOf(fontFamily) {
    if (measurer === void 0) measurer = document.createElement("canvas").getContext("2d");
    if (!measurer) return 0.6;
    measurer.font = `100px ${fontFamily}`;
    return measurer.measureText("M").width / 100 || 0.6;
  }
  function measureCell(fontFamily, fontSize, lineHeight) {
    return { w: fontSize * advanceOf(fontFamily), h: Math.max(1, Math.round(fontSize * lineHeight)) };
  }

  // lib/loop.ts
  var MAX_STEP_MS = 100;
  function createLoop(options) {
    const { el, frame } = options;
    let state = { paused: options.paused, time: options.time, fps: options.fps, still: options.still };
    let t = 0;
    let last = 0;
    let raf = 0;
    let onScreen = true;
    let tabVisible = typeof document === "undefined" || document.visibilityState !== "hidden";
    const motionQuery = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduced = motionQuery?.matches ?? false;
    const animating = () => !state.paused && state.time === null && !reduced && onScreen && tabVisible;
    const heldTime = () => state.time !== null ? state.time : reduced ? state.still : t;
    function tick(now) {
      raf = 0;
      if (!animating()) return;
      if (last === 0) last = now;
      const elapsed = now - last;
      if (elapsed >= 1e3 / Math.max(1, state.fps) - 1) {
        t += Math.min(elapsed, MAX_STEP_MS);
        last = now;
        frame(t, reduced);
      }
      raf = requestAnimationFrame(tick);
    }
    function sync(drawHeld) {
      const go = animating();
      if (go && raf === 0) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!go && raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (!go && drawHeld) frame(heldTime(), reduced);
    }
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      onScreen = entry ? entry.isIntersecting : true;
      sync(false);
    }) : null;
    observer?.observe(el);
    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      sync(false);
    };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
    const onMotion = () => {
      reduced = motionQuery?.matches ?? false;
      sync(true);
    };
    motionQuery?.addEventListener("change", onMotion);
    frame(heldTime(), reduced);
    sync(false);
    return {
      update(next) {
        const timeChanged = next.time !== void 0 && next.time !== state.time;
        state = { ...state, ...next };
        if (state.time !== null) t = state.time;
        sync(timeChanged || next.paused !== void 0 || next.still !== void 0);
      },
      redraw() {
        frame(heldTime(), reduced);
      },
      get reduced() {
        return reduced;
      },
      destroy() {
        if (raf !== 0) cancelAnimationFrame(raf);
        raf = 0;
        observer?.disconnect();
        if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
        motionQuery?.removeEventListener("change", onMotion);
      }
    };
  }

  // lib/ascii-almanac.ts
  var ALMANAC_WIDTH = 48;
  var ALMANAC_HEIGHT = 20;
  function almanacMount(initialProps, draw2) {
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
      Object.assign(pre.style, {
        letterSpacing: "0",
        wordSpacing: "normal",
        textTransform: "none",
        textAlign: "left",
        textIndent: "0",
        direction: "ltr"
      });
      pre.style.fontFamily = GRID_FONT;
      pre.style.color = cssVar("fg");
      pre.style.width = ALMANAC_WIDTH + "ch";
      holder.el.append(pre);
      const cells = new Int16Array(ALMANAC_WIDTH * ALMANAC_HEIGHT);
      function write(x, y, text, accent = false) {
        const start = Math.round(x);
        const row = Math.round(y);
        if (row < 0 || row >= ALMANAC_HEIGHT) return;
        for (let i = Math.max(0, -start); i < Math.min(text.length, ALMANAC_WIDTH - start); i++) {
          const code = text.charCodeAt(i);
          cells[row * ALMANAC_WIDTH + start + i] = code === 32 ? 0 : accent ? -code : code;
        }
      }
      const page = {
        write,
        stamp(x, y, lines, accent) {
          lines.forEach((text, row) => write(x, y + row, text, accent));
        },
        line(x1, y1, x2, y2, mark, accent) {
          const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
          for (let i = 0; i <= steps; i++) write(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, mark, accent);
        }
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
      function fit() {
        const fontSize = Math.min(32, (host.clientWidth - 12) / (ALMANAC_WIDTH * advance), (host.clientHeight - 12) / ALMANAC_HEIGHT);
        pre.style.fontSize = Math.max(1, fontSize) + "px";
      }
      function describe() {
        const label = props.label.trim();
        attributes.set("role", label ? "img" : null);
        attributes.set("aria-label", label || null);
        attributes.set("aria-hidden", label ? null : "true");
      }
      let updating = false;
      function frame(ms, reduced) {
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
        const phase = Number.isFinite(props.seed) ? (Math.trunc(props.seed) - 1) % 97 * 0.19 : 0;
        draw2(page, props, Math.max(0, ms) * 1e-3 * rate + Math.abs(phase));
        rows.forEach((row, y) => {
          const start = y * ALMANAC_WIDTH;
          const band = cells.subarray(start, start + ALMANAC_WIDTH);
          if (band.every((value, x) => value === previous[start + x])) return;
          previous.set(band, start);
          let end = band.length;
          while (end > 0 && band[end - 1] === 0) end--;
          const runs = [];
          for (let x = 0; x < end; ) {
            const accent = (band[x] ?? 0) < 0;
            let text = "";
            do {
              text += String.fromCharCode(Math.abs(band[x++] ?? 0) || 32);
            } while (x < end && (band[x] ?? 0) < 0 === accent);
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
        }
      };
    };
  }

  // registry/ascii/ascii-potters-wheel/core.ts
  var defaults = {
    scene: "jar",
    speed: 1,
    label: "Turning clay carries a moving slip mark around a vessel on a low kick wheel.",
    paused: false,
    time: null,
    seed: 1
  };
  var PROFILES = {
    jar: [5, 4, 4, 7, 9, 10, 10, 9, 8, 6],
    bowl: [13, 13, 12, 11, 9, 7, 5],
    bottle: [3, 3, 3, 3, 5, 7, 8, 8, 7, 6, 5]
  };
  function draw(page, props, t) {
    const profile = PROFILES[props.scene] ?? PROFILES.jar;
    const cx = 24;
    const top = 13 - profile.length;
    const lip = profile[0] ?? 4;
    page.stamp(6, 13, [
      "   .---------------------------.",
      "  (=============================)",
      "   '-----------.||.------------'",
      "                ||",
      "       .========||========.",
      "      (____________________)",
      "           /_/      \\_\\"
    ]);
    page.write(cx - lip + 1, top - 1, "." + "-".repeat(2 * lip - 3) + ".");
    for (const [row, radius] of profile.entries()) {
      const last = profile[Math.max(0, row - 1)] ?? radius;
      const y = top + row;
      if (row > 0 && Math.abs(radius - last) > 1) {
        const side = Math.min(radius, last) + 1;
        const run = "_".repeat(Math.abs(radius - last) - 1);
        page.write(cx - side - run.length + 1, y - (radius > last ? 0 : 1), run);
        page.write(cx + side, y - (radius > last ? 0 : 1), run);
      }
      page.write(cx - radius, y, last === radius ? "(" : last < radius ? "/" : "\\");
      page.write(cx + radius, y, last === radius ? ")" : last < radius ? "\\" : "/");
      if (row === 0) {
        page.write(cx - radius + 1, y, "_".repeat(2 * radius - 1));
        continue;
      }
      const a = t * 2.7 + row * 0.37;
      const face = Math.cos(a) >= 0 ? a : a + Math.PI;
      page.write(cx + Math.sin(face) * (radius - 2) - 1, y, row % 3 === 0 ? "==" : "::", true);
      if (row === profile.length - 2) page.write(cx - radius + 1, y, "_" + ".".repeat(radius - 3));
    }
    const foot = profile[profile.length - 1] ?? 5;
    page.write(cx - foot + 1, 12, "_".repeat(2 * foot - 1));
    const tread = Math.round(5 * Math.sin(t * 2.7));
    page.write(22 + tread, 17, "|||", true);
  }
  var mount = almanacMount(defaults, draw);
  return __toCommonJS(core_exports);
})();

(function () {
  var host = document.getElementById("pica");
  function take(props) {
    var data = {};
    for (var key in props) {
      if (key !== "palette") data[key] = props[key];
    }
    var palette = props.palette || {};
    for (var token in palette) {
      if (palette[token]) host.style.setProperty("--pica-" + token, palette[token]);
      else host.style.removeProperty("--pica-" + token);
    }
    return data;
  }
  var initial = Object.assign({}, {}, window.PICA_PROPS || {});
  var instance = PicaAsciiPottersWheel.mount(host, take(initial));
  window.addEventListener("message", function (event) {
    if (event.source !== window.parent || !event.data) return;
    if (event.data.type === "pica:props") instance.update(take(event.data.props));
    if (event.data.type === "pica:ground") {
      document.documentElement.setAttribute("data-ground", event.data.ground);
      instance.update({});
    }
  });
})();
</script>
</body>
</html>
```

## Credits

Original to Picagram.
