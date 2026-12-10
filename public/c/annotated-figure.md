# Annotated Figure

> Numbered pins on a fitted picture let readers select captions by keyboard or pointer.

Category: ui. Tags: figure, annotations, caption, diagram. Static. Size: 5.3 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/annotated-figure.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Presets

Use these JSON props in React or as window.PICA_PROPS in HTML. The catalog applies them before copying either format.

### Sidebar

The selected note sits beside the figure when the container is wide.

```json
{
  "layout": "rail"
}
```

### Caption Below

One selected note sits below the figure in a single column.

```json
{
  "layout": "below"
}
```

### Print Index

All notes are available below the picture while the pins still select a reference.

```json
{
  "layout": "index"
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | string | `""` | Optional embedded raster image as a PNG, JPEG, WebP, or AVIF data URL. |
| `alt` | string | `"A roof section with a gutter, a bent downpipe and a storage tank."` | Alternative text for the supplied picture. |
| `caption` | string | `"Rainwater collection at the roof edge"` | Plain language caption for the figure. |
| `annotations` | readonly FigureAnnotation[] | `[{"id":"inlet","x":0.54,"y":0.38,"title":"Gutter inlet","note":"The pitched roof drains into a low gutter behind the edge trim."},{"id":"downpipe","x":0.71,"y":0.54,"title":"Downpipe","note":"An offset in the pipe keeps the route clear of the wall and carries water to the tank."},{"id":"tank","x":0.8,"y":0.78,"title":"Storage tank","note":"The tank sits on a raised base and stores water before it is used in the garden."}]` | Up to six numbered notes in reading order. |
| `layout` | "rail" \| "below" \| "index" | `"rail"` | Where the selected note or full index appears. |
| `defaultValue` | string | `"inlet"` | Initial note identifier in uncontrolled mode. |
| `value` | string \| null | `null` | Selected note identifier, or null for local selection. |

## Events

Each event is a CustomEvent on the host named `pica:` plus the event name in lower case. It does not bubble. In React, pass the matching `on` prop.

| Event | React prop | Detail | Description |
|---|---|---|---|
| `valueChange` | `onValueChange` | `string` | The identifier of the note chosen by the reader. |

## Colors

Draws with `--pica-fg`, `--pica-bg`, `--pica-accent`, `--pica-muted`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Annotated Figure · annotated-figure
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

// lib/canvas.ts
/** A canvas that covers the host, marked as the core's own and hidden from assistive technology. By default
 *  its backing store follows the host's size in device pixels. Used by canvas components and lib/gl.ts. */

interface CanvasOptions {
  /** Device pixel ratio ceiling. */
  maxDpr: number;
  /** Backing-store pixel ceiling, so a very large host cannot allocate a very large canvas. */
  maxPixels: number;
  /** Size the backing store to the host in device pixels. Off leaves sizing to the caller, for drawing at a
   *  lower resolution that CSS scales up. */
  autoSize: boolean;
  /** Extra inline CSS for the canvas, such as image-rendering:pixelated. */
  css: string;
  /** Runs when the host's size changes, with its new size in CSS pixels. It is not called at creation, so
   *  draw once yourself after creating the canvas. With autoSize on, the backing store is already resized. */
  onResize: (cssWidth: number, cssHeight: number) => void;
}

interface Surface {
  readonly canvas: HTMLCanvasElement;
  /** Backing-store size in device pixels, kept up to date when autoSize is on. */
  readonly width: number;
  readonly height: number;
  /** Device pixels per CSS pixel, after the ceilings. */
  readonly dpr: number;
  /** The host's size in CSS pixels. */
  readonly cssWidth: number;
  readonly cssHeight: number;
  /** Stops following the host, removes the canvas, and restores the host's styles. */
  destroy(): void;
}

function createCanvas(host: HTMLElement, options: Partial<CanvasOptions> = {}): Surface {
  const { maxDpr = 2, maxPixels = Number.POSITIVE_INFINITY, autoSize = true, css = "", onResize } = options;
  const restore = styleHost(
    host,
    getComputedStyle(host).position === "static" ? { position: "relative", overflow: "hidden" } : { overflow: "hidden" },
  );
  const canvas = document.createElement("canvas");
  canvas.setAttribute("data-pica", "");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;${css}`;
  host.appendChild(canvas);
  let cssWidth = -1;
  let cssHeight = -1;
  let width = 0;
  let height = 0;
  let dpr = 1;

  /** Reads the host's size. Returns true when it changed. */
  function measure(): boolean {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w === cssWidth && h === cssHeight) return false;
    cssWidth = w;
    cssHeight = h;
    dpr = Math.min(globalThis.devicePixelRatio || 1, maxDpr, Math.sqrt(maxPixels / (Math.max(1, w) * Math.max(1, h))));
    if (autoSize) {
      width = Math.max(1, Math.round(w * dpr));
      height = Math.max(1, Math.round(h * dpr));
      canvas.width = width;
      canvas.height = height;
    }
    return true;
  }

  measure();
  const observer = typeof ResizeObserver === "function"
    ? new ResizeObserver(() => {
        if (measure()) onResize?.(cssWidth, cssHeight);
      })
    : null;
  observer?.observe(host);

  return {
    canvas,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get dpr() {
      return dpr;
    },
    get cssWidth() {
      return cssWidth;
    },
    get cssHeight() {
      return cssHeight;
    },
    destroy() {
      observer?.disconnect();
      canvas.remove();
      restore();
    },
  };
}

// lib/font.ts
/** The monospace stack glyph components default to. It lives in its own module, so a text component that
 *  never draws a grid does not carry lib/glyph-grid.ts into its single React file just for the font. */
const GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

// lib/json.ts
/** Comparing props that hold JSON. React passes fresh arrays and objects on every render, so a core compares
 *  them by content before deciding what to rebuild. */

/** Deep equality for JSON values. */
function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!sameJson(a[i], b[i])) return false;
    }
    return true;
  }
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  if (keys.length !== Object.keys(right).length) return false;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(right, key) || !sameJson(left[key], right[key])) return false;
  }
  return true;
}

/** Whether any of `keys` holds a different value in `after` than in `before`, compared as JSON. */
function changed<P>(before: P, after: P, keys: readonly (keyof P)[]): boolean {
  return keys.some((key) => !sameJson(before[key], after[key]));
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

// lib/color.ts
/** Reading colors from the page, so components inherit instead of impose. See STYLE.md, principle 4. */


let colorProbe: CanvasRenderingContext2D | null | undefined;

/** Any CSS color as [r, g, b, a], each 0 to 255. A color the browser cannot parse reads as transparent. */
function parseColor(color: string): [number, number, number, number] {
  if (colorProbe === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    colorProbe = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!colorProbe) return [0, 0, 0, 0];
  colorProbe.clearRect(0, 0, 1, 1);
  colorProbe.fillStyle = "rgba(0, 0, 0, 0)";
  colorProbe.fillStyle = color;
  colorProbe.fillRect(0, 0, 1, 1);
  const d = colorProbe.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, d[3] ?? 0];
}

/** WCAG relative luminance of a CSS color: 0 for black, 1 for white. */
function relativeLuminance(color: string): number {
  const [r, g, b] = parseColor(color);
  const linear = (v: number): number => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** The color glyphs are drawn in: --pica-fg when set, otherwise the host's inherited color. It reads once;
 *  a core that needs the color every frame keeps a watchPalette handle from lib/palette.ts instead. */
function inkColor(host: HTMLElement): string {
  return readPalette(host).fg;
}

/** Whether the host shows light glyphs on a dark ground or the reverse, read from computed colors. */
function hostTone(host: HTMLElement): "light-on-dark" | "dark-on-light" {
  const fg = relativeLuminance(inkColor(host));
  let bg = 1; // A page with no background set anywhere renders white.
  for (let el: HTMLElement | null = host; el; el = el.parentElement) {
    const background = getComputedStyle(el).backgroundColor;
    if (parseColor(background)[3] > 0) {
      bg = relativeLuminance(background);
      break;
    }
  }
  return fg > bg ? "light-on-dark" : "dark-on-light";
}

// lib/sample.ts
/** Turns any drawable (image, video frame, canvas) into ink values for a glyph grid. */

interface SampleOptions {
  cols: number;
  rows: number;
  /** Cell width over cell height, from the grid. */
  aspect: number;
  /** Samples per cell side: 1 for ramp picking, 3 for shape matching. */
  n: number;
  /** Samples per cell vertically, when it differs from `n`: braille cells are 2 wide by 4 tall. */
  ny?: number;
  fit: "cover" | "contain";
  tone: "auto" | "light-on-dark" | "dark-on-light";
  /** Contrast around mid grey. 1 leaves the source as it is. */
  contrast: number;
  /** Mirror horizontally, as a webcam preview expects. */
  mirror: boolean;
  /** Where a fitted source sits across the grid: 0 at the left, 0.5 centered, 1 at the right. */
  alignX?: number;
  /** Where a fitted source sits down the grid: 0 at the top, 0.5 centered, 1 at the bottom. */
  alignY?: number;
}

interface Sampler {
  /** Ink wanted at each sample, 0 to 1, row-major, (cols * n) wide by (rows * (ny ?? n)) tall.
   *  THE BUFFER IS REUSED: the next call overwrites it. Copy it with .slice() before sampling again if you
   *  need both results, as a morph between two sources does. */
  sample(source: CanvasImageSource, sourceW: number, sourceH: number, host: HTMLElement, options: SampleOptions): Float32Array;
}

/** Where a source lands when fitted into a box: "cover" fills the box and crops, "contain" shows all of it.
 *  `alignX` and `alignY` place it: 0 at the left or top, 0.5 centered, 1 at the right or bottom. */
function fitRect(
  sourceW: number,
  sourceH: number,
  boxW: number,
  boxH: number,
  fit: "cover" | "contain",
  alignX = 0.5,
  alignY = 0.5,
): { x: number; y: number; w: number; h: number } {
  const scale = fit === "cover" ? Math.max(boxW / sourceW, boxH / sourceH) : Math.min(boxW / sourceW, boxH / sourceH);
  const w = sourceW * scale;
  const h = sourceH * scale;
  return { x: (boxW - w) * alignX, y: (boxH - h) * alignY, w, h };
}

function createSampler(): Sampler {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let ink = new Float32Array(0);

  return {
    sample(source, sourceW, sourceH, host, o) {
      const ny = o.ny ?? o.n;
      const sw = o.cols * o.n;
      const sh = o.rows * ny;
      if (ink.length !== sw * sh) ink = new Float32Array(sw * sh);
      if (!ctx || sourceW <= 0 || sourceH <= 0) return ink.fill(0);
      if (canvas.width !== sw) canvas.width = sw;
      if (canvas.height !== sh) canvas.height = sh;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, sw, sh);
      if (o.mirror) ctx.setTransform(-1, 0, 0, 1, sw, 0);
      // Work in cell units, where a cell is `aspect` wide and 1 tall, then convert to sample pixels.
      const box = fitRect(sourceW, sourceH, o.cols * o.aspect, o.rows, o.fit, o.alignX, o.alignY);
      const toX = o.n / o.aspect;
      ctx.drawImage(source, box.x * toX, box.y * ny, box.w * toX, box.h * ny);
      const data = ctx.getImageData(0, 0, sw, sh).data;
      const lightOnDark = (o.tone === "auto" ? hostTone(host) : o.tone) === "light-on-dark";
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        const alpha = (data[i + 3] ?? 0) / 255;
        const luma = (0.2126 * (data[i] ?? 0) + 0.7152 * (data[i + 1] ?? 0) + 0.0722 * (data[i + 2] ?? 0)) / 255;
        // Contrast acts on perceived brightness; the result goes to linear light, because glyph coverage
        // mixes with the ground linearly.
        const linear = Math.min(1, Math.max(0, (luma - 0.5) * o.contrast + 0.5)) ** 2.2;
        ink[p] = alpha * (lightOnDark ? linear : 1 - linear);
      }
      return ink;
    },
  };
}

// lib/subject.ts
/** The built-in subject image components draw when given no source: a sphere lit from one side, drawn
 *  locally so nothing is fetched. Animated components move the light by passing its position. */
function litSphere(size = 256, lightX = 0.36, lightY = 0.34): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const light = ctx.createRadialGradient(size * lightX, size * lightY, size * 0.02, size * 0.5, size * 0.5, size * 0.46);
    light.addColorStop(0, "#ffffff");
    light.addColorStop(0.55, "#8a8a8a");
    light.addColorStop(1, "#141414");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

/** Keywords that can come before the size in a CSS font shorthand: style, variant, weight, and stretch. */
const SHORTHAND_KEYWORDS = new Set([
  "normal", "italic", "oblique", "small-caps", "bold", "bolder", "lighter",
  "ultra-condensed", "extra-condensed", "condensed", "semi-condensed",
  "semi-expanded", "expanded", "extra-expanded", "ultra-expanded",
]);

/** A size token, with an optional line height after a slash. */
const SIZE_TOKEN =
  /^(?:[\d.]+(?:px|pt|pc|em|rem|ex|ch|%|vw|vh|vmin|vmax|cm|mm|in|q)|xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)(?:\/\S+)?$/i;

/** A CSS font shorthand at `px` pixels. It replaces the size in `font`, or adds one before the family list
 *  when `font` has none, as in '700 "Barlow Condensed", sans-serif'. Keywords match in any case. */
function sizedFont(font: string, px: number): string {
  const tokens = font.trim().split(/\s+/);
  const lead: string[] = [];
  let i = 0;
  for (; i < tokens.length; i++) {
    const token = tokens[i] ?? "";
    if (SIZE_TOKEN.test(token)) {
      i++;
      break;
    }
    if (SHORTHAND_KEYWORDS.has(token.toLowerCase()) || /^\d+(?:\.\d+)?$/.test(token)) {
      lead.push(token);
      continue;
    }
    break;
  }
  return [...lead, `${px}px`, tokens.slice(i).join(" ") || "sans-serif"].join(" ");
}

/** Text drawn into an offscreen canvas for sampling, cropped tight to its ink. lib/sample.ts reads ink from
 *  brightness, so the fill is white when the host shows light glyphs on dark and black otherwise. Pass a
 *  canvas to reuse it. Returns null for empty text. */
function textSubject(
  text: string,
  font: string,
  tone: "light-on-dark" | "dark-on-light",
  px = 240,
  canvas: HTMLCanvasElement = document.createElement("canvas"),
): HTMLCanvasElement | null {
  const ctx = canvas.getContext("2d");
  if (!ctx || !text) return null;
  const spec = sizedFont(font, px);
  ctx.font = spec;
  const measured = ctx.measureText(text);
  // The advance includes side bearings, which are rarely symmetric, so the tight ink box is what makes a
  // canvas that fits the glyphs exactly.
  const left = measured.actualBoundingBoxLeft || 0;
  const right = measured.actualBoundingBoxRight || measured.width;
  const ascent = measured.actualBoundingBoxAscent || px * 0.75;
  const descent = measured.actualBoundingBoxDescent || px * 0.25;
  canvas.width = Math.max(1, Math.ceil(left + right));
  canvas.height = Math.max(1, Math.ceil(ascent + descent));
  // Resizing a canvas resets its context, so the font is set again.
  ctx.font = spec;
  ctx.fillStyle = tone === "light-on-dark" ? "#fff" : "#000";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, left, ascent);
  return canvas;
}

// lib/source.ts
/** The image a component draws: a URL or data URI, or the built-in sphere when there is none, so every image
 *  component renders with no network. Also the host's proportions, and the one failure note every image
 *  component shows. */

interface Source {
  readonly image: CanvasImageSource;
  readonly width: number;
  readonly height: number;
  /** True for the built-in sphere, which is always fitted whole, never cropped. */
  readonly builtIn: boolean;
}

/** Loads `src` and calls `ready` with it, or `fail` when it cannot load. An empty `src` calls `ready` at once
 *  with the built-in sphere. Returns a function that cancels: after it, neither is called. */
function loadSource(src: string, ready: (source: Source) => void, fail: () => void): () => void {
  if (!src) {
    const sphere = litSphere();
    ready({ image: sphere, width: sphere.width, height: sphere.height, builtIn: true });
    return () => undefined;
  }
  let live = true;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.decoding = "async";
  img.onload = () => {
    if (live) ready({ image: img, width: img.naturalWidth, height: img.naturalHeight, builtIn: false });
  };
  img.onerror = () => {
    if (live) fail();
  };
  img.src = src;
  return () => {
    live = false;
  };
}

/** The fit to draw a source with. The built-in sphere is always fitted whole; an image follows the prop. */
function fitFor(source: Source, fit: "cover" | "contain"): "cover" | "contain" {
  return source.builtIn ? "contain" : fit;
}

/** Gives a host that has no height of its own the source's proportions. Returns a function that undoes it. */
function fitHostAspect(host: HTMLElement, width: number, height: number): () => void {
  if (host.clientHeight >= 2 || width <= 0 || height <= 0) return () => undefined;
  return styleHost(host, { "aspect-ratio": `${width} / ${height}` });
}

/** A short note centered in the host, in the host's own font and the muted color, such as "image
 *  unavailable". It is hidden from assistive technology, because the host's label already names the image.
 *  Returns a function that removes it. */
function showNote(host: HTMLElement, text: string): () => void {
  const note = document.createElement("span");
  note.setAttribute("data-pica", "");
  note.setAttribute("aria-hidden", "true");
  note.textContent = text;
  note.style.cssText = [
    "position:absolute",
    "inset:0",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "pointer-events:none",
    `color:${cssVar("muted")}`,
  ].join(";");
  const restore = styleHost(host, getComputedStyle(host).position === "static" ? { position: "relative" } : {});
  host.appendChild(note);
  return () => {
    note.remove();
    restore();
  };
}

// registry/ui/annotated-figure/core.ts
export interface FigureAnnotation {
  /** Stable identifier for this note. */
  id: string;
  /** Horizontal coordinate as a fraction of the artwork width. */
  x: number;
  /** Vertical coordinate as a fraction of the artwork height. */
  y: number;
  /** Short label for the pin and its caption. */
  title: string;
  /** The explanation shown when its pin is selected. */
  note: string;
}

export interface AnnotatedFigureProps {
  /** Optional embedded raster image as a PNG, JPEG, WebP, or AVIF data URL. */
  src: string;
  /** Alternative text for the supplied picture. */
  alt: string;
  /** Plain language caption for the figure. */
  caption: string;
  /** Up to six numbered notes in reading order. */
  annotations: readonly FigureAnnotation[];
  /** Where the selected note or full index appears. */
  layout: "rail" | "below" | "index";
  /** Initial note identifier in uncontrolled mode. */
  defaultValue: string;
  /** Selected note identifier, or null for local selection. */
  value: string | null;
}

export interface AnnotatedFigureEvents {
  /** The identifier of the note chosen by the reader. */
  valueChange: string;
}

const FIGURE_IMAGE_ALT = "A roof section with a gutter, a bent downpipe and a storage tank.";
const FIGURE_ART_WIDTH = 800;
const FIGURE_ART_HEIGHT = 500;

export const defaults: AnnotatedFigureProps = {
  src: "",
  alt: FIGURE_IMAGE_ALT,
  caption: "Rainwater collection at the roof edge",
  annotations: [
    { id: "inlet", x: 0.54, y: 0.38, title: "Gutter inlet", note: "The pitched roof drains into a low gutter behind the edge trim." },
    { id: "downpipe", x: 0.71, y: 0.54, title: "Downpipe", note: "An offset in the pipe keeps the route clear of the wall and carries water to the tank." },
    { id: "tank", x: 0.80, y: 0.78, title: "Storage tank", note: "The tank sits on a raised base and stores water before it is used in the garden." },
  ],
  layout: "rail",
  defaultValue: "inlet",
  value: null,
};

function figureElement<K extends keyof HTMLElementTagNameMap>(name: K, part: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(name);
  node.setAttribute("data-pica", "");
  node.setAttribute("data-part", part);
  return node;
}

function figureAnnotations(value: readonly FigureAnnotation[]): FigureAnnotation[] {
  if (!Array.isArray(value)) return [];
  const notes: FigureAnnotation[] = [];
  const ids = new Set<string>();
  for (const entry of value) {
    if (notes.length >= 6) break;
    if (!entry || typeof entry.id !== "string" || !entry.id.trim() || ids.has(entry.id)
      || typeof entry.title !== "string" || !entry.title.trim() || typeof entry.note !== "string"
      || !Number.isFinite(entry.x) || !Number.isFinite(entry.y)) continue;
    notes.push({ ...entry, x: Math.max(0, Math.min(1, entry.x)), y: Math.max(0, Math.min(1, entry.y)) });
    ids.add(entry.id);
  }
  return notes;
}

function figureRules(s: string): string {
  const fg = cssVar("fg");
  const bg = cssVar("bg");
  const accent = cssVar("accent");
  const muted = cssVar("muted");
  const rule = `color-mix(in srgb, ${fg} 34%, transparent)`;
  return [
    `${s}{container-type:inline-size}`,
    `${s} [data-part="figure"]{display:grid;align-items:start;gap:1.1rem;width:min(calc(100% - 24px),64rem);margin:clamp(.75rem,4vw,3rem) auto;color:${fg};background:${bg};font-size:1rem;line-height:1.5}`,
    `${s} [data-part="board"]{position:relative;min-width:0;aspect-ratio:8 / 5;max-block-size:64vh;border:1px solid ${rule}}`,
    `${s} [data-part="plate"]{position:absolute}`,
    `${s} [data-part="art"]{position:absolute;inset:0}`,
    `${s} [data-part="caption"]{min-width:0;overflow-wrap:anywhere;border-top:1px solid ${rule};padding-top:.65rem}`,
    `${s} [data-part="summary"]{display:block;margin:0 0 .8rem;font-size:1.05rem;line-height:1.35}`,
    `${s} [data-part="image-status"]{color:${muted};margin:0 0 .55rem}`,
    `${s} [data-part="notes"]{margin:0;padding:0;list-style:none}`,
    `${s} [data-part="note"]{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.7rem;border-left:2px solid ${rule};padding:.35rem .7rem .55rem}`,
    `${s} [data-part="note"][hidden]{display:none}`,
    `${s} [data-part="note"][data-selected]{border-left-color:${accent}}`,
    `${s} [data-part="note-number"]{grid-row:1 / span 2;color:${muted};font:500 .8rem/1.8 ${GRID_FONT}}`,
    `${s} [data-part="note-title"]{font-weight:650}`,
    `${s} [data-part="note-body"]{grid-column:2;margin:.1rem 0 0;font-size:.92rem}`,
    `${s} [data-part="pin"]{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:transparent;cursor:pointer}`,
    `${s} [data-part="pin"][aria-pressed="true"]{z-index:1}`,
    `${s} [data-part="pin"]:focus-visible{z-index:2;outline:2px solid ${fg};outline-offset:1px}`,
    `${s} [data-part="pin-number"]{display:grid;place-items:center;min-width:24px;height:24px;padding:0 2px;box-sizing:border-box;color:${fg};background:${cssOn("fg")};border:1px solid ${fg};font:600 12px/1 ${GRID_FONT}}`,
    `${s} [data-part="pin"][aria-pressed="true"] [data-part="pin-number"]{outline:2px solid ${accent};outline-offset:2px}`,
    `@container (min-width:720px){${s} [data-layout="rail"]{grid-template-columns:minmax(0,2.3fr) minmax(0,1fr)}${s} [data-layout="rail"] [data-part="caption"]{border-top:0;border-left:1px solid ${rule};padding:.35rem 0 0 .9rem}${s} [data-layout="index"] [data-part="notes"]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}}`,
    `@media print{${s} [data-layout="index"] [data-part="note"]{break-inside:avoid}}`,
  ].join("\n");
}

function figureRoofDrawing(context: CanvasRenderingContext2D, width: number, height: number, fg: string, muted: string): void {
  const path = (points: readonly (readonly [number, number])[], weight: number, tone: string): void => {
    const start = points[0];
    if (!start) return;
    context.beginPath();
    context.moveTo(...start);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.lineWidth = weight;
    context.strokeStyle = tone;
    context.stroke();
  };

  context.save();
  context.scale(width / FIGURE_ART_WIDTH, height / FIGURE_ART_HEIGHT);
  path([[75, 160], [403, 195], [447, 195], [447, 219], [390, 219], [75, 184], [75, 160]], 4, fg);
  path([[94, 184], [335, 210], [93, 268], [94, 184]], 2, muted);
  path([[94, 268], [158, 195], [219, 238], [280, 207]], 2, muted);
  path([[322, 215], [322, 428], [390, 428], [390, 220]], 4, fg);
  for (let y = 230; y < 422; y += 18) path([[323, y + 8], [389, y]], 1, muted);
  path([[434, 221], [434, 258], [560, 258], [560, 341], [622, 341]], 5, fg);
  path([[451, 222], [451, 241], [577, 241], [577, 325], [622, 325]], 3, muted);
  path([[596, 428], [596, 345], [618, 320], [709, 320], [733, 345], [733, 428], [596, 428]], 4, fg);
  path([[597, 347], [732, 347]], 2, muted);
  path([[608, 380], [718, 380]], 2, muted);
  for (let y = 391; y < 420; y += 10) path([[609, y], [718, y]], 1, muted);
  path([[584, 444], [746, 444], [746, 429], [584, 429], [584, 444]], 3, fg);
  path([[61, 444], [755, 444]], 2, muted);
  context.restore();
}

export const mount: Mount<AnnotatedFigureProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  let internal = props.defaultValue;
  let bitmap: Source | null = null;
  let cancelSource: (() => void) | undefined;
  let notes = figureAnnotations(props.annotations);

  const attrs = hostAttributes(host);
  attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
  attrs.set("aria-hidden", null);
  attrs.set("role", null);
  attrs.set("aria-label", null);
  const sheet = scope(host);
  sheet.setRules(figureRules(sheet.selector));
  const emit = emitter<AnnotatedFigureEvents>(host);

  const figure = figureElement("figure", "figure");
  const board = figureElement("div", "board");
  const plate = figureElement("div", "plate");
  const art = figureElement("div", "art");
  const caption = figureElement("figcaption", "caption");
  const summary = figureElement("strong", "summary");
  const status = figureElement("p", "image-status");
  const list = figureElement("ol", "notes");
  list.setAttribute("role", "list");
  list.setAttribute("aria-live", "polite");
  art.setAttribute("role", "img");
  plate.append(art);
  board.append(plate);
  caption.append(summary, status, list);
  figure.append(board, caption);
  host.append(figure);
  fitPlate();

  const pins = new Map<string, HTMLButtonElement>();
  const cards = new Map<string, HTMLLIElement>();
  const frameId = nextId("pica-figure-note");
  const palette = watchPalette(host, () => paint());
  const surface = createCanvas(art, { maxDpr: 1.5, maxPixels: 850000, onResize: () => paint() });
  const context = surface.canvas.getContext("2d");

  function paint(): void {
    if (!live || !context) return;
    const { width, height } = surface;
    context.clearRect(0, 0, width, height);
    if (bitmap) context.drawImage(bitmap.image, 0, 0, width, height);
    else figureRoofDrawing(context, width, height, palette.colors.fg, palette.colors.muted);
  }

  function fitPlate(): void {
    const margin = Math.min(28, board.clientWidth / 10, board.clientHeight / 8);
    const { x, y, w, h } = fitRect(
      bitmap?.width || FIGURE_ART_WIDTH,
      bitmap?.height || FIGURE_ART_HEIGHT,
      Math.max(1, board.clientWidth - 2 * margin),
      Math.max(1, board.clientHeight - 2 * margin),
      "contain",
    );
    plate.style.left = `${x + margin}px`;
    plate.style.top = `${y + margin}px`;
    plate.style.width = `${w}px`;
    plate.style.height = `${h}px`;
  }

  function selected(): string | undefined {
    const requested = props.value ?? internal;
    return notes.some((note) => note.id === requested) ? requested : notes[0]?.id;
  }

  function syncSelection(): void {
    const id = selected();
    for (const [key, button] of pins) button.setAttribute("aria-pressed", String(key === id));
    for (const [key, card] of cards) {
      card.hidden = props.layout !== "index" && key !== id;
      card.toggleAttribute("data-selected", key === id);
    }
  }

  function rebuildNotes(): void {
    const active = document.activeElement;
    const focused = [...pins].find(([, button]) => button === active)?.[0];
    for (const button of pins.values()) button.remove();
    pins.clear();
    cards.clear();
    list.replaceChildren();
    notes.forEach((note, i) => {
      const number = String(i + 1).padStart(2, "0");
      const pin = figureElement("button", "pin");
      pin.type = "button";
      pin.dataset.note = note.id;
      pin.style.left = `${100 * note.x}%`;
      pin.style.top = `${100 * note.y}%`;
      pin.setAttribute("aria-label", `${i + 1}. ${note.title}`);
      const mark = figureElement("span", "pin-number");
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = number;
      pin.append(mark);
      pin.addEventListener("click", () => {
        if (!live || selected() === note.id) return;
        if (props.value === null) internal = note.id;
        syncSelection();
        emit("valueChange", note.id);
      });

      const row = figureElement("li", "note");
      row.id = `${frameId}-${i + 1}`;
      pin.setAttribute("aria-controls", row.id);
      const index = figureElement("span", "note-number");
      index.textContent = number;
      const title = figureElement("strong", "note-title");
      title.textContent = note.title;
      const body = figureElement("p", "note-body");
      body.textContent = note.note;
      row.append(index, title, body);
      list.append(row);
      plate.append(pin);
      pins.set(note.id, pin);
      cards.set(note.id, row);
    });
    if (focused) pins.get(focused)?.focus({ preventScroll: true });
  }

  function labelArt(): void {
    art.setAttribute("aria-label", bitmap ? props.alt.trim() || "Annotated picture" : FIGURE_IMAGE_ALT);
  }

  function refreshSource(): void {
    cancelSource?.();
    bitmap = null;
    status.hidden = true;
    status.textContent = "Image unavailable. Use an embedded raster data URL.";
    labelArt();
    fitPlate();
    paint();
    if (!props.src) return;
    if (!/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(props.src)) {
      status.hidden = false;
      return;
    }
    cancelSource = loadSource(props.src, (ready) => {
      if (!live) return;
      bitmap = ready;
      labelArt();
      fitPlate();
      paint();
    }, () => {
      if (live) status.hidden = false;
    });
  }

  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fitPlate) : null;
  observer?.observe(board);

  function apply(): void {
    figure.dataset.layout = props.layout;
    summary.textContent = props.caption;
    summary.hidden = !props.caption.trim();
    syncSelection();
    fitPlate();
  }
  rebuildNotes();
  apply();
  refreshSource();
  attrs.set("data-pica-ready", "true");

  return {
    update(next) {
      if (!live) return;
      const previous = props;
      props = { ...props, ...next };
      if (!sameJson(previous.annotations, props.annotations)) {
        notes = figureAnnotations(props.annotations);
        rebuildNotes();
      }
      if (props.src !== previous.src) refreshSource();
      else if (props.alt !== previous.alt) labelArt();
      apply();
      palette.refresh();
      paint();
    },
    destroy() {
      if (!live) return;
      live = false;
      cancelSource?.();
      observer?.disconnect();
      surface.destroy();
      palette.destroy();
      figure.remove();
      sheet.destroy();
      attrs.restore();
    },
  };
};

// registry/ui/annotated-figure/index.tsx
export type AnnotatedFigureComponentProps = Partial<AnnotatedFigureProps> & Handlers<AnnotatedFigureEvents> & WrapperProps;

/** A figure with keyboard operable pins and corresponding notes. */
export function AnnotatedFigure({ className, style, palette, ...props }: AnnotatedFigureComponentProps) {
  const ref = usePica<AnnotatedFigureProps>(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Annotated Figure · annotated-figure
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en" data-stage="flow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Annotated Figure · Pica</title>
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
var PicaAnnotatedFigure = (() => {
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

  // registry/ui/annotated-figure/core.ts
  var core_exports = {};
  __export(core_exports, {
    defaults: () => defaults,
    mount: () => mount
  });

  // lib/host.ts
  function nextSerial() {
    const g = globalThis;
    g.__picaSerial = (g.__picaSerial ?? 0) + 1;
    return g.__picaSerial;
  }
  function nextId(prefix) {
    return `${prefix}-${nextSerial()}`;
  }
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
  function scope(host) {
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
      }
    };
  }

  // lib/canvas.ts
  function createCanvas(host, options = {}) {
    const { maxDpr = 2, maxPixels = Number.POSITIVE_INFINITY, autoSize = true, css = "", onResize } = options;
    const restore = styleHost(
      host,
      getComputedStyle(host).position === "static" ? { position: "relative", overflow: "hidden" } : { overflow: "hidden" }
    );
    const canvas = document.createElement("canvas");
    canvas.setAttribute("data-pica", "");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;${css}`;
    host.appendChild(canvas);
    let cssWidth = -1;
    let cssHeight = -1;
    let width = 0;
    let height = 0;
    let dpr = 1;
    function measure() {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w === cssWidth && h === cssHeight) return false;
      cssWidth = w;
      cssHeight = h;
      dpr = Math.min(globalThis.devicePixelRatio || 1, maxDpr, Math.sqrt(maxPixels / (Math.max(1, w) * Math.max(1, h))));
      if (autoSize) {
        width = Math.max(1, Math.round(w * dpr));
        height = Math.max(1, Math.round(h * dpr));
        canvas.width = width;
        canvas.height = height;
      }
      return true;
    }
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      if (measure()) onResize?.(cssWidth, cssHeight);
    }) : null;
    observer?.observe(host);
    return {
      canvas,
      get width() {
        return width;
      },
      get height() {
        return height;
      },
      get dpr() {
        return dpr;
      },
      get cssWidth() {
        return cssWidth;
      },
      get cssHeight() {
        return cssHeight;
      },
      destroy() {
        observer?.disconnect();
        canvas.remove();
        restore();
      }
    };
  }

  // lib/events.ts
  function eventType(name) {
    return `pica:${name.toLowerCase()}`;
  }
  function emitter(host) {
    return (name, detail) => {
      host.dispatchEvent(new CustomEvent(eventType(name), { detail, bubbles: false }));
    };
  }

  // lib/font.ts
  var GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

  // lib/json.ts
  function sameJson(a, b) {
    if (a === b) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!sameJson(a[i], b[i])) return false;
      }
      return true;
    }
    const left = a;
    const right = b;
    const keys = Object.keys(left);
    if (keys.length !== Object.keys(right).length) return false;
    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(right, key) || !sameJson(left[key], right[key])) return false;
    }
    return true;
  }

  // lib/palette.ts
  var TOKENS = ["fg", "bg", "accent", "muted"];
  var TOKEN_FALLBACK = {
    fg: "currentColor",
    bg: "transparent",
    accent: "#13C4A3",
    muted: "color-mix(in srgb, var(--pica-fg, currentColor) 65%, transparent)"
  };
  function cssVar(token) {
    return `var(--pica-${token}, ${TOKEN_FALLBACK[token]})`;
  }
  function cssOn(token) {
    return `oklch(from ${cssVar(token)} clamp(0, (0.62 - l) * 1000, 1) 0 0)`;
  }
  var PROBE_EVENTS = ["transitionrun", "transitionstart", "transitionend", "transitioncancel"];
  function createProbe(host) {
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
      "transition:color 1ms,background-color 1ms,border-top-color 1ms,outline-color 1ms"
    ].join(";");
    host.appendChild(probe);
    return probe;
  }
  function probeColors(probe) {
    const style = getComputedStyle(probe);
    return { fg: style.color, bg: style.backgroundColor, accent: style.borderTopColor, muted: style.outlineColor };
  }
  function watchPalette(host, onChange) {
    const probe = createProbe(host);
    let colors = probeColors(probe);
    function refresh() {
      const next = probeColors(probe);
      const differs = TOKENS.some((token) => next[token] !== colors[token]);
      colors = next;
      return differs;
    }
    const onEvent = (event) => {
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
      }
    };
  }

  // lib/sample.ts
  function fitRect(sourceW, sourceH, boxW, boxH, fit, alignX = 0.5, alignY = 0.5) {
    const scale = fit === "cover" ? Math.max(boxW / sourceW, boxH / sourceH) : Math.min(boxW / sourceW, boxH / sourceH);
    const w = sourceW * scale;
    const h = sourceH * scale;
    return { x: (boxW - w) * alignX, y: (boxH - h) * alignY, w, h };
  }

  // lib/subject.ts
  function litSphere(size = 256, lightX = 0.36, lightY = 0.34) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const light = ctx.createRadialGradient(size * lightX, size * lightY, size * 0.02, size * 0.5, size * 0.5, size * 0.46);
      light.addColorStop(0, "#ffffff");
      light.addColorStop(0.55, "#8a8a8a");
      light.addColorStop(1, "#141414");
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  // lib/source.ts
  function loadSource(src, ready, fail) {
    if (!src) {
      const sphere = litSphere();
      ready({ image: sphere, width: sphere.width, height: sphere.height, builtIn: true });
      return () => void 0;
    }
    let live = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (live) ready({ image: img, width: img.naturalWidth, height: img.naturalHeight, builtIn: false });
    };
    img.onerror = () => {
      if (live) fail();
    };
    img.src = src;
    return () => {
      live = false;
    };
  }

  // registry/ui/annotated-figure/core.ts
  var FIGURE_IMAGE_ALT = "A roof section with a gutter, a bent downpipe and a storage tank.";
  var FIGURE_ART_WIDTH = 800;
  var FIGURE_ART_HEIGHT = 500;
  var defaults = {
    src: "",
    alt: FIGURE_IMAGE_ALT,
    caption: "Rainwater collection at the roof edge",
    annotations: [
      { id: "inlet", x: 0.54, y: 0.38, title: "Gutter inlet", note: "The pitched roof drains into a low gutter behind the edge trim." },
      { id: "downpipe", x: 0.71, y: 0.54, title: "Downpipe", note: "An offset in the pipe keeps the route clear of the wall and carries water to the tank." },
      { id: "tank", x: 0.8, y: 0.78, title: "Storage tank", note: "The tank sits on a raised base and stores water before it is used in the garden." }
    ],
    layout: "rail",
    defaultValue: "inlet",
    value: null
  };
  function figureElement(name, part) {
    const node = document.createElement(name);
    node.setAttribute("data-pica", "");
    node.setAttribute("data-part", part);
    return node;
  }
  function figureAnnotations(value) {
    if (!Array.isArray(value)) return [];
    const notes = [];
    const ids = /* @__PURE__ */ new Set();
    for (const entry of value) {
      if (notes.length >= 6) break;
      if (!entry || typeof entry.id !== "string" || !entry.id.trim() || ids.has(entry.id) || typeof entry.title !== "string" || !entry.title.trim() || typeof entry.note !== "string" || !Number.isFinite(entry.x) || !Number.isFinite(entry.y)) continue;
      notes.push({ ...entry, x: Math.max(0, Math.min(1, entry.x)), y: Math.max(0, Math.min(1, entry.y)) });
      ids.add(entry.id);
    }
    return notes;
  }
  function figureRules(s) {
    const fg = cssVar("fg");
    const bg = cssVar("bg");
    const accent = cssVar("accent");
    const muted = cssVar("muted");
    const rule = `color-mix(in srgb, ${fg} 34%, transparent)`;
    return [
      `${s}{container-type:inline-size}`,
      `${s} [data-part="figure"]{display:grid;align-items:start;gap:1.1rem;width:min(calc(100% - 24px),64rem);margin:clamp(.75rem,4vw,3rem) auto;color:${fg};background:${bg};font-size:1rem;line-height:1.5}`,
      `${s} [data-part="board"]{position:relative;min-width:0;aspect-ratio:8 / 5;max-block-size:64vh;border:1px solid ${rule}}`,
      `${s} [data-part="plate"]{position:absolute}`,
      `${s} [data-part="art"]{position:absolute;inset:0}`,
      `${s} [data-part="caption"]{min-width:0;overflow-wrap:anywhere;border-top:1px solid ${rule};padding-top:.65rem}`,
      `${s} [data-part="summary"]{display:block;margin:0 0 .8rem;font-size:1.05rem;line-height:1.35}`,
      `${s} [data-part="image-status"]{color:${muted};margin:0 0 .55rem}`,
      `${s} [data-part="notes"]{margin:0;padding:0;list-style:none}`,
      `${s} [data-part="note"]{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.7rem;border-left:2px solid ${rule};padding:.35rem .7rem .55rem}`,
      `${s} [data-part="note"][hidden]{display:none}`,
      `${s} [data-part="note"][data-selected]{border-left-color:${accent}}`,
      `${s} [data-part="note-number"]{grid-row:1 / span 2;color:${muted};font:500 .8rem/1.8 ${GRID_FONT}}`,
      `${s} [data-part="note-title"]{font-weight:650}`,
      `${s} [data-part="note-body"]{grid-column:2;margin:.1rem 0 0;font-size:.92rem}`,
      `${s} [data-part="pin"]{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:transparent;cursor:pointer}`,
      `${s} [data-part="pin"][aria-pressed="true"]{z-index:1}`,
      `${s} [data-part="pin"]:focus-visible{z-index:2;outline:2px solid ${fg};outline-offset:1px}`,
      `${s} [data-part="pin-number"]{display:grid;place-items:center;min-width:24px;height:24px;padding:0 2px;box-sizing:border-box;color:${fg};background:${cssOn("fg")};border:1px solid ${fg};font:600 12px/1 ${GRID_FONT}}`,
      `${s} [data-part="pin"][aria-pressed="true"] [data-part="pin-number"]{outline:2px solid ${accent};outline-offset:2px}`,
      `@container (min-width:720px){${s} [data-layout="rail"]{grid-template-columns:minmax(0,2.3fr) minmax(0,1fr)}${s} [data-layout="rail"] [data-part="caption"]{border-top:0;border-left:1px solid ${rule};padding:.35rem 0 0 .9rem}${s} [data-layout="index"] [data-part="notes"]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}}`,
      `@media print{${s} [data-layout="index"] [data-part="note"]{break-inside:avoid}}`
    ].join("\n");
  }
  function figureRoofDrawing(context, width, height, fg, muted) {
    const path = (points, weight, tone) => {
      const start = points[0];
      if (!start) return;
      context.beginPath();
      context.moveTo(...start);
      for (const point of points.slice(1)) context.lineTo(...point);
      context.lineWidth = weight;
      context.strokeStyle = tone;
      context.stroke();
    };
    context.save();
    context.scale(width / FIGURE_ART_WIDTH, height / FIGURE_ART_HEIGHT);
    path([[75, 160], [403, 195], [447, 195], [447, 219], [390, 219], [75, 184], [75, 160]], 4, fg);
    path([[94, 184], [335, 210], [93, 268], [94, 184]], 2, muted);
    path([[94, 268], [158, 195], [219, 238], [280, 207]], 2, muted);
    path([[322, 215], [322, 428], [390, 428], [390, 220]], 4, fg);
    for (let y = 230; y < 422; y += 18) path([[323, y + 8], [389, y]], 1, muted);
    path([[434, 221], [434, 258], [560, 258], [560, 341], [622, 341]], 5, fg);
    path([[451, 222], [451, 241], [577, 241], [577, 325], [622, 325]], 3, muted);
    path([[596, 428], [596, 345], [618, 320], [709, 320], [733, 345], [733, 428], [596, 428]], 4, fg);
    path([[597, 347], [732, 347]], 2, muted);
    path([[608, 380], [718, 380]], 2, muted);
    for (let y = 391; y < 420; y += 10) path([[609, y], [718, y]], 1, muted);
    path([[584, 444], [746, 444], [746, 429], [584, 429], [584, 444]], 3, fg);
    path([[61, 444], [755, 444]], 2, muted);
    context.restore();
  }
  var mount = (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    let live = true;
    let internal = props.defaultValue;
    let bitmap = null;
    let cancelSource;
    let notes = figureAnnotations(props.annotations);
    const attrs = hostAttributes(host);
    attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
    attrs.set("aria-hidden", null);
    attrs.set("role", null);
    attrs.set("aria-label", null);
    const sheet = scope(host);
    sheet.setRules(figureRules(sheet.selector));
    const emit = emitter(host);
    const figure = figureElement("figure", "figure");
    const board = figureElement("div", "board");
    const plate = figureElement("div", "plate");
    const art = figureElement("div", "art");
    const caption = figureElement("figcaption", "caption");
    const summary = figureElement("strong", "summary");
    const status = figureElement("p", "image-status");
    const list = figureElement("ol", "notes");
    list.setAttribute("role", "list");
    list.setAttribute("aria-live", "polite");
    art.setAttribute("role", "img");
    plate.append(art);
    board.append(plate);
    caption.append(summary, status, list);
    figure.append(board, caption);
    host.append(figure);
    fitPlate();
    const pins = /* @__PURE__ */ new Map();
    const cards = /* @__PURE__ */ new Map();
    const frameId = nextId("pica-figure-note");
    const palette = watchPalette(host, () => paint());
    const surface = createCanvas(art, { maxDpr: 1.5, maxPixels: 85e4, onResize: () => paint() });
    const context = surface.canvas.getContext("2d");
    function paint() {
      if (!live || !context) return;
      const { width, height } = surface;
      context.clearRect(0, 0, width, height);
      if (bitmap) context.drawImage(bitmap.image, 0, 0, width, height);
      else figureRoofDrawing(context, width, height, palette.colors.fg, palette.colors.muted);
    }
    function fitPlate() {
      const margin = Math.min(28, board.clientWidth / 10, board.clientHeight / 8);
      const { x, y, w, h } = fitRect(
        bitmap?.width || FIGURE_ART_WIDTH,
        bitmap?.height || FIGURE_ART_HEIGHT,
        Math.max(1, board.clientWidth - 2 * margin),
        Math.max(1, board.clientHeight - 2 * margin),
        "contain"
      );
      plate.style.left = `${x + margin}px`;
      plate.style.top = `${y + margin}px`;
      plate.style.width = `${w}px`;
      plate.style.height = `${h}px`;
    }
    function selected() {
      const requested = props.value ?? internal;
      return notes.some((note) => note.id === requested) ? requested : notes[0]?.id;
    }
    function syncSelection() {
      const id = selected();
      for (const [key, button] of pins) button.setAttribute("aria-pressed", String(key === id));
      for (const [key, card] of cards) {
        card.hidden = props.layout !== "index" && key !== id;
        card.toggleAttribute("data-selected", key === id);
      }
    }
    function rebuildNotes() {
      const active = document.activeElement;
      const focused = [...pins].find(([, button]) => button === active)?.[0];
      for (const button of pins.values()) button.remove();
      pins.clear();
      cards.clear();
      list.replaceChildren();
      notes.forEach((note, i) => {
        const number = String(i + 1).padStart(2, "0");
        const pin = figureElement("button", "pin");
        pin.type = "button";
        pin.dataset.note = note.id;
        pin.style.left = `${100 * note.x}%`;
        pin.style.top = `${100 * note.y}%`;
        pin.setAttribute("aria-label", `${i + 1}. ${note.title}`);
        const mark = figureElement("span", "pin-number");
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = number;
        pin.append(mark);
        pin.addEventListener("click", () => {
          if (!live || selected() === note.id) return;
          if (props.value === null) internal = note.id;
          syncSelection();
          emit("valueChange", note.id);
        });
        const row = figureElement("li", "note");
        row.id = `${frameId}-${i + 1}`;
        pin.setAttribute("aria-controls", row.id);
        const index = figureElement("span", "note-number");
        index.textContent = number;
        const title = figureElement("strong", "note-title");
        title.textContent = note.title;
        const body = figureElement("p", "note-body");
        body.textContent = note.note;
        row.append(index, title, body);
        list.append(row);
        plate.append(pin);
        pins.set(note.id, pin);
        cards.set(note.id, row);
      });
      if (focused) pins.get(focused)?.focus({ preventScroll: true });
    }
    function labelArt() {
      art.setAttribute("aria-label", bitmap ? props.alt.trim() || "Annotated picture" : FIGURE_IMAGE_ALT);
    }
    function refreshSource() {
      cancelSource?.();
      bitmap = null;
      status.hidden = true;
      status.textContent = "Image unavailable. Use an embedded raster data URL.";
      labelArt();
      fitPlate();
      paint();
      if (!props.src) return;
      if (!/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(props.src)) {
        status.hidden = false;
        return;
      }
      cancelSource = loadSource(props.src, (ready) => {
        if (!live) return;
        bitmap = ready;
        labelArt();
        fitPlate();
        paint();
      }, () => {
        if (live) status.hidden = false;
      });
    }
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fitPlate) : null;
    observer?.observe(board);
    function apply() {
      figure.dataset.layout = props.layout;
      summary.textContent = props.caption;
      summary.hidden = !props.caption.trim();
      syncSelection();
      fitPlate();
    }
    rebuildNotes();
    apply();
    refreshSource();
    attrs.set("data-pica-ready", "true");
    return {
      update(next) {
        if (!live) return;
        const previous = props;
        props = { ...props, ...next };
        if (!sameJson(previous.annotations, props.annotations)) {
          notes = figureAnnotations(props.annotations);
          rebuildNotes();
        }
        if (props.src !== previous.src) refreshSource();
        else if (props.alt !== previous.alt) labelArt();
        apply();
        palette.refresh();
        paint();
      },
      destroy() {
        if (!live) return;
        live = false;
        cancelSource?.();
        observer?.disconnect();
        surface.destroy();
        palette.destroy();
        figure.remove();
        sheet.destroy();
        attrs.restore();
      }
    };
  };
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
  var instance = PicaAnnotatedFigure.mount(host, take(initial));
  ["valueChange"].forEach(function (name) {
    host.addEventListener("pica:" + name.toLowerCase(), function (event) {
      if (window.parent !== window) window.parent.postMessage({ type: "pica:event", name: name, detail: event.detail }, "*");
    });
  });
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
