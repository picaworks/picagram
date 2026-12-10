# Comparison Plate

> A keyboard-operable reveal compares two aligned images, with original geometric studies for use without image files.

Category: ui. Tags: comparison, before and after, range, figure, reveal. Static. Size: 3.1 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/comparison-plate.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Presets

Use these JSON props in React or as window.PICA_PROPS in HTML. The catalog applies them before copying either format.

### Side Reveal

Slide a vertical divider between aligned states.

```json
{
  "layout": "side",
  "defaultValue": 52
}
```

### Top Reveal

Move a horizontal divider across the paired silhouettes.

```json
{
  "layout": "top",
  "defaultValue": 46
}
```

### Side By Side

See two complete views in adjacent panels and vary their proportions.

```json
{
  "layout": "paired",
  "defaultValue": 50
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `beforeSrc` | string | `""` | Embedded PNG, JPEG, GIF, WebP or AVIF for the first state. |
| `afterSrc` | string | `""` | Embedded PNG, JPEG, GIF, WebP or AVIF for the second state. |
| `beforeAlt` | string | `""` | Alternative text for the embedded image in the first state. |
| `afterAlt` | string | `""` | Alternative text for the embedded image in the second state. |
| `beforeLabel` | string | `"Before"` | Visible label for the first state. |
| `afterLabel` | string | `"After"` | Visible label for the second state. |
| `layout` | "side" \| "top" \| "paired" | `"side"` | The direction of the reveal or a pair of separate plates. |
| `defaultValue` | number | `52` | Amount of the second state to reveal at mount or when this starting value changes, from 0 to 100. |

## Events

Each event is a CustomEvent on the host named `pica:` plus the event name in lower case. It does not bubble. In React, pass the matching `on` prop.

| Event | React prop | Detail | Description |
|---|---|---|---|
| `valueChange` | `onValueChange` | `number` | Percentage of the second image requested by keyboard or pointer input. |

## Colors

Draws with `--pica-fg`, `--pica-bg`, `--pica-accent`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Comparison Plate · comparison-plate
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

// registry/ui/comparison-plate/core.ts
export interface ComparisonPlateProps {
  /** Embedded PNG, JPEG, GIF, WebP or AVIF for the first state. */
  beforeSrc: string;
  /** Embedded PNG, JPEG, GIF, WebP or AVIF for the second state. */
  afterSrc: string;
  /** Alternative text for the embedded image in the first state. */
  beforeAlt: string;
  /** Alternative text for the embedded image in the second state. */
  afterAlt: string;
  /** Visible label for the first state. */
  beforeLabel: string;
  /** Visible label for the second state. */
  afterLabel: string;
  /** The direction of the reveal or a pair of separate plates. */
  layout: "side" | "top" | "paired";
  /** Amount of the second state to reveal at mount or when this starting value changes, from 0 to 100. */
  defaultValue: number;
}

export interface ComparisonPlateEvents {
  /** Percentage of the second image requested by keyboard or pointer input. */
  valueChange: number;
}

export const defaults: ComparisonPlateProps = {
  beforeSrc: "",
  afterSrc: "",
  beforeAlt: "",
  afterAlt: "",
  beforeLabel: "Before",
  afterLabel: "After",
  layout: "side",
  defaultValue: 52,
};

function comparisonRaster(src: string): string {
  const value = src.trim();
  const match = /^data:image\/(png|jpeg|gif|webp|avif);base64,([\w+/]+={0,2})$/i.exec(value);
  const mime = match?.[1]?.toLowerCase();
  const payload = match?.[2];
  if (!mime || !payload || payload.length < 16 || payload.includes("_")) return "";
  const head = atob(payload.slice(0, 16));
  if (mime === "png" && head.startsWith("\x89PNG\r\n\x1a\n")) return value;
  if (mime === "jpeg" && head.startsWith("\xff\xd8\xff")) return value;
  if (mime === "gif" && /^GIF8[79]a/.test(head)) return value;
  if (mime === "webp" && head.startsWith("RIFF") && head.slice(8) === "WEBP") return value;
  if (mime === "avif" && head.slice(4) === "ftypavif") return value;
  return "";
}

function comparisonPart<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  part: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.setAttribute("data-pica", "");
  node.setAttribute("data-part", part);
  return node;
}

function comparisonStart(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : defaults.defaultValue;
}

function comparisonImage(state: "before" | "after") {
  const panel = comparisonPart("div", state + "-panel");
  const drawing = comparisonPart("div", "drawing");
  const image = comparisonPart("img", "image");
  drawing.setAttribute("role", "img");
  drawing.setAttribute("aria-label", state === "before"
    ? "An uncut block with a stepped roof and horizontal ruled lines"
    : "A block with a slanted opening and diagonal ruled lines");
  drawing.append(comparisonPart("span", "disk"), comparisonPart("span", "block"), comparisonPart("span", "plinth"));
  panel.append(drawing, image);
  image.hidden = true;
  let current = "";
  const onLoad = () => {
    image.hidden = !image.naturalWidth;
    drawing.hidden = !image.hidden;
  };
  const onError = () => {
    image.hidden = true;
    drawing.hidden = false;
  };
  image.addEventListener("load", onLoad);
  image.addEventListener("error", onError);
  return {
    panel,
    update(src: string, alt: string, label: string) {
      image.alt = alt.trim() || label;
      const valid = comparisonRaster(src);
      if (valid === current) return;
      current = valid;
      onError();
      if (valid) image.src = valid;
      else image.removeAttribute("src");
    },
    destroy() {
      image.removeEventListener("load", onLoad);
      image.removeEventListener("error", onError);
    },
  };
}

function comparisonRules(s: string): string {
  const fg = cssVar("fg");
  const bg = cssVar("bg");
  const accent = cssVar("accent");
  return `
    ${s} [data-part="comparison"]{box-sizing:border-box;width:min(100%,44rem);margin:0 auto;color:${fg};background:${bg};border:1px solid color-mix(in srgb,${fg} 35%,transparent);padding:clamp(.7rem,3cqw,1.3rem)}
    ${s} [data-part="plate"]{position:relative;aspect-ratio:1.95;min-height:10rem;isolation:isolate;overflow:hidden;outline:1px solid color-mix(in srgb,${fg} 20%,transparent)}
    ${s} :is([data-part="before-panel"],[data-part="after-panel"],[data-part="drawing"],[data-part="image"]){position:absolute;inset:0;box-sizing:border-box}
    ${s} :is([data-part="before-panel"],[data-part="after-panel"]){background:${bg};overflow:hidden}
    ${s} [data-part="image"]{width:100%;height:100%;object-fit:contain}
    ${s} [data-part="drawing"]{background:color-mix(in srgb,${fg} 9%,${bg})}
    ${s} [data-part="disk"]{position:absolute;top:11%;left:48%;width:clamp(2.4rem,27%,8.2rem);aspect-ratio:1;border:1px solid color-mix(in srgb,${fg} 30%,transparent);border-radius:50%}
    ${s} [data-part="block"]{position:absolute;inset:26% 22% 19%;background:repeating-linear-gradient(0deg,transparent 0 9px,color-mix(in srgb,${fg} 30%,transparent) 10px 11px),color-mix(in srgb,${fg} 41%,${bg});clip-path:polygon(0 100%,0 51%,15% 51%,15% 21%,40% 21%,40% 0,88% 0,88% 25%,100% 25%,100% 100%)}
    ${s} [data-part="plinth"]{position:absolute;inset:81% 15% auto;height:2px;background:color-mix(in srgb,${fg} 60%,transparent)}
    ${s} [data-part="after-panel"] [data-part="drawing"]{background:color-mix(in srgb,${accent} 12%,${bg})}
    ${s} [data-part="after-panel"] [data-part="disk"]{background:color-mix(in srgb,${accent} 35%,transparent);border-color:transparent}
    ${s} [data-part="after-panel"] [data-part="block"]{background:repeating-linear-gradient(132deg,transparent 0 8px,color-mix(in srgb,${bg} 56%,transparent) 9px 10px),color-mix(in srgb,${fg} 76%,${bg});clip-path:polygon(0 100%,0 48%,39% 0,90% 0,100% 22%,100% 100%,68% 100%,68% 38%,60% 38%,24% 100%)}
    ${s} [data-layout="side"] [data-part="after-panel"]{clip-path:inset(0 0 0 var(--plate-seam))}
    ${s} [data-layout="top"] [data-part="after-panel"]{clip-path:inset(var(--plate-seam) 0 0)}
    ${s} [data-layout="paired"] [data-part="before-panel"]{right:calc(100% - var(--plate-split) + 3px)}
    ${s} [data-layout="paired"] [data-part="after-panel"]{left:calc(var(--plate-split) + 3px)}
    ${s} [data-part="divider"]{pointer-events:none;position:absolute;inset:0 auto 0 var(--plate-seam);border-inline-start:2px solid ${fg};box-shadow:0 0 0 1px ${bg}}
    ${s} [data-layout="top"] [data-part="divider"]{inset:var(--plate-seam) 0 auto;border-inline-start:0;border-block-start:2px solid ${fg}}
    ${s} [data-layout="paired"] [data-part="divider"]{left:var(--plate-split);border:0;box-shadow:none}
    ${s} [data-part="labels"],${s} [data-part="footer"]{display:flex;align-items:baseline;justify-content:space-between;gap:.7rem;font:500 .75rem/1.4 ${GRID_FONT}}
    ${s} [data-part="labels"]{margin-block:.6rem;font-weight:650}
    ${s} [data-part="labels"] span{min-width:0;overflow-wrap:anywhere}
    ${s} [data-part="labels"] span:last-child{text-align:end}
    ${s} [data-part="reveal-range"]{display:block;width:100%;height:44px;margin:0;cursor:ew-resize;accent-color:${fg};box-sizing:border-box}
    ${s} [data-part="reveal-range"]:focus-visible{outline:2px solid ${fg};outline-offset:-2px}
    ${s} [data-part="footer"]{font-variant-numeric:tabular-nums}
  `;
}

export const mount: Mount<ComparisonPlateProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let value = comparisonStart(props.defaultValue);
  let live = true;
  const emit = emitter<ComparisonPlateEvents>(host);
  const attrs = hostAttributes(host);
  const sheet = scope(host);
  const root = comparisonPart("figure", "comparison");
  const caption = comparisonPart("figcaption", "labels");
  const beforeLabel = comparisonPart("span", "before-label");
  const afterLabel = comparisonPart("span", "after-label");
  const stage = comparisonPart("div", "plate");
  const before = comparisonImage("before");
  const after = comparisonImage("after");
  const divider = comparisonPart("span", "divider");
  const range = comparisonPart("input", "reveal-range");
  const footer = comparisonPart("div", "footer");
  const label = comparisonPart("label", "reveal-label");
  const output = comparisonPart("output", "reveal-value");
  divider.setAttribute("aria-hidden", "true");
  range.type = "range";
  range.min = "0";
  range.max = "100";
  range.step = "1";
  range.id = nextId("pica-comparison-range");
  stage.id = nextId("pica-comparison-plate");
  range.setAttribute("aria-controls", stage.id);
  label.htmlFor = range.id;
  output.setAttribute("for", range.id);
  output.setAttribute("aria-hidden", "true");
  caption.append(beforeLabel, afterLabel);
  stage.append(before.panel, after.panel, divider);
  footer.append(label, output);
  root.append(stage, range, footer);
  root.prepend(caption);
  host.append(root);
  sheet.setRules(comparisonRules(sheet.selector));

  function reveal(): void {
    const split = props.layout === "paired" ? 74 - value * 0.48 : 100 - value;
    range.value = String(value);
    stage.setAttribute("data-reveal", String(value));
    stage.style.setProperty("--plate-seam", `${100 - value}%`);
    stage.style.setProperty("--plate-split", `${split}%`);
    range.setAttribute("aria-valuetext", `${value}% ${afterLabel.textContent}`);
    output.value = `${value}%`;
  }
  function render(): void {
    stage.setAttribute("data-layout", props.layout);
    beforeLabel.textContent = props.beforeLabel.trim() || defaults.beforeLabel;
    afterLabel.textContent = props.afterLabel.trim() || defaults.afterLabel;
    label.textContent = `Reveal ${afterLabel.textContent}`;
    before.update(props.beforeSrc, props.beforeAlt, beforeLabel.textContent);
    after.update(props.afterSrc, props.afterAlt, afterLabel.textContent);
    reveal();
  }
  const onInput = () => {
    value = range.valueAsNumber;
    reveal();
    emit("valueChange", value);
  };
  range.addEventListener("input", onInput);
  render();
  attrs.set("data-pica-ready", "true");
  return {
    update(next) {
      if (!live) return;
      if (next.defaultValue !== undefined && next.defaultValue !== props.defaultValue) {
        value = comparisonStart(next.defaultValue);
      }
      props = { ...props, ...next };
      render();
    },
    destroy() {
      if (!live) return;
      live = false;
      range.removeEventListener("input", onInput);
      before.destroy();
      after.destroy();
      root.remove();
      sheet.destroy();
      attrs.restore();
    },
  };
};

// registry/ui/comparison-plate/index.tsx
export type ComparisonPlateComponentProps = Partial<ComparisonPlateProps> & Handlers<ComparisonPlateEvents> & WrapperProps;

/** A keyboard-operable figure compares two images or two supplied geometric illustrations. */
export function ComparisonPlate({ className, style, palette, ...props }: ComparisonPlateComponentProps) {
  const ref = usePica<ComparisonPlateProps, HTMLDivElement>(mount, props);
  return <div ref={ref} className={className} style={{ ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Comparison Plate · comparison-plate
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en" data-stage="flow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Comparison Plate · Pica</title>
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
var PicaComparisonPlate = (() => {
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

  // registry/ui/comparison-plate/core.ts
  var core_exports = {};
  __export(core_exports, {
    defaults: () => defaults,
    mount: () => mount
  });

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

  // lib/host.ts
  function nextSerial() {
    const g = globalThis;
    g.__picaSerial = (g.__picaSerial ?? 0) + 1;
    return g.__picaSerial;
  }
  function nextId(prefix) {
    return `${prefix}-${nextSerial()}`;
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

  // registry/ui/comparison-plate/core.ts
  var defaults = {
    beforeSrc: "",
    afterSrc: "",
    beforeAlt: "",
    afterAlt: "",
    beforeLabel: "Before",
    afterLabel: "After",
    layout: "side",
    defaultValue: 52
  };
  function comparisonRaster(src) {
    const value = src.trim();
    const match = /^data:image\/(png|jpeg|gif|webp|avif);base64,([\w+/]+={0,2})$/i.exec(value);
    const mime = match?.[1]?.toLowerCase();
    const payload = match?.[2];
    if (!mime || !payload || payload.length < 16 || payload.includes("_")) return "";
    const head = atob(payload.slice(0, 16));
    if (mime === "png" && head.startsWith("PNG\r\n\n")) return value;
    if (mime === "jpeg" && head.startsWith("ÿØÿ")) return value;
    if (mime === "gif" && /^GIF8[79]a/.test(head)) return value;
    if (mime === "webp" && head.startsWith("RIFF") && head.slice(8) === "WEBP") return value;
    if (mime === "avif" && head.slice(4) === "ftypavif") return value;
    return "";
  }
  function comparisonPart(tag, part) {
    const node = document.createElement(tag);
    node.setAttribute("data-pica", "");
    node.setAttribute("data-part", part);
    return node;
  }
  function comparisonStart(value) {
    return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : defaults.defaultValue;
  }
  function comparisonImage(state) {
    const panel = comparisonPart("div", state + "-panel");
    const drawing = comparisonPart("div", "drawing");
    const image = comparisonPart("img", "image");
    drawing.setAttribute("role", "img");
    drawing.setAttribute("aria-label", state === "before" ? "An uncut block with a stepped roof and horizontal ruled lines" : "A block with a slanted opening and diagonal ruled lines");
    drawing.append(comparisonPart("span", "disk"), comparisonPart("span", "block"), comparisonPart("span", "plinth"));
    panel.append(drawing, image);
    image.hidden = true;
    let current = "";
    const onLoad = () => {
      image.hidden = !image.naturalWidth;
      drawing.hidden = !image.hidden;
    };
    const onError = () => {
      image.hidden = true;
      drawing.hidden = false;
    };
    image.addEventListener("load", onLoad);
    image.addEventListener("error", onError);
    return {
      panel,
      update(src, alt, label) {
        image.alt = alt.trim() || label;
        const valid = comparisonRaster(src);
        if (valid === current) return;
        current = valid;
        onError();
        if (valid) image.src = valid;
        else image.removeAttribute("src");
      },
      destroy() {
        image.removeEventListener("load", onLoad);
        image.removeEventListener("error", onError);
      }
    };
  }
  function comparisonRules(s) {
    const fg = cssVar("fg");
    const bg = cssVar("bg");
    const accent = cssVar("accent");
    return `
    ${s} [data-part="comparison"]{box-sizing:border-box;width:min(100%,44rem);margin:0 auto;color:${fg};background:${bg};border:1px solid color-mix(in srgb,${fg} 35%,transparent);padding:clamp(.7rem,3cqw,1.3rem)}
    ${s} [data-part="plate"]{position:relative;aspect-ratio:1.95;min-height:10rem;isolation:isolate;overflow:hidden;outline:1px solid color-mix(in srgb,${fg} 20%,transparent)}
    ${s} :is([data-part="before-panel"],[data-part="after-panel"],[data-part="drawing"],[data-part="image"]){position:absolute;inset:0;box-sizing:border-box}
    ${s} :is([data-part="before-panel"],[data-part="after-panel"]){background:${bg};overflow:hidden}
    ${s} [data-part="image"]{width:100%;height:100%;object-fit:contain}
    ${s} [data-part="drawing"]{background:color-mix(in srgb,${fg} 9%,${bg})}
    ${s} [data-part="disk"]{position:absolute;top:11%;left:48%;width:clamp(2.4rem,27%,8.2rem);aspect-ratio:1;border:1px solid color-mix(in srgb,${fg} 30%,transparent);border-radius:50%}
    ${s} [data-part="block"]{position:absolute;inset:26% 22% 19%;background:repeating-linear-gradient(0deg,transparent 0 9px,color-mix(in srgb,${fg} 30%,transparent) 10px 11px),color-mix(in srgb,${fg} 41%,${bg});clip-path:polygon(0 100%,0 51%,15% 51%,15% 21%,40% 21%,40% 0,88% 0,88% 25%,100% 25%,100% 100%)}
    ${s} [data-part="plinth"]{position:absolute;inset:81% 15% auto;height:2px;background:color-mix(in srgb,${fg} 60%,transparent)}
    ${s} [data-part="after-panel"] [data-part="drawing"]{background:color-mix(in srgb,${accent} 12%,${bg})}
    ${s} [data-part="after-panel"] [data-part="disk"]{background:color-mix(in srgb,${accent} 35%,transparent);border-color:transparent}
    ${s} [data-part="after-panel"] [data-part="block"]{background:repeating-linear-gradient(132deg,transparent 0 8px,color-mix(in srgb,${bg} 56%,transparent) 9px 10px),color-mix(in srgb,${fg} 76%,${bg});clip-path:polygon(0 100%,0 48%,39% 0,90% 0,100% 22%,100% 100%,68% 100%,68% 38%,60% 38%,24% 100%)}
    ${s} [data-layout="side"] [data-part="after-panel"]{clip-path:inset(0 0 0 var(--plate-seam))}
    ${s} [data-layout="top"] [data-part="after-panel"]{clip-path:inset(var(--plate-seam) 0 0)}
    ${s} [data-layout="paired"] [data-part="before-panel"]{right:calc(100% - var(--plate-split) + 3px)}
    ${s} [data-layout="paired"] [data-part="after-panel"]{left:calc(var(--plate-split) + 3px)}
    ${s} [data-part="divider"]{pointer-events:none;position:absolute;inset:0 auto 0 var(--plate-seam);border-inline-start:2px solid ${fg};box-shadow:0 0 0 1px ${bg}}
    ${s} [data-layout="top"] [data-part="divider"]{inset:var(--plate-seam) 0 auto;border-inline-start:0;border-block-start:2px solid ${fg}}
    ${s} [data-layout="paired"] [data-part="divider"]{left:var(--plate-split);border:0;box-shadow:none}
    ${s} [data-part="labels"],${s} [data-part="footer"]{display:flex;align-items:baseline;justify-content:space-between;gap:.7rem;font:500 .75rem/1.4 ${GRID_FONT}}
    ${s} [data-part="labels"]{margin-block:.6rem;font-weight:650}
    ${s} [data-part="labels"] span{min-width:0;overflow-wrap:anywhere}
    ${s} [data-part="labels"] span:last-child{text-align:end}
    ${s} [data-part="reveal-range"]{display:block;width:100%;height:44px;margin:0;cursor:ew-resize;accent-color:${fg};box-sizing:border-box}
    ${s} [data-part="reveal-range"]:focus-visible{outline:2px solid ${fg};outline-offset:-2px}
    ${s} [data-part="footer"]{font-variant-numeric:tabular-nums}
  `;
  }
  var mount = (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    let value = comparisonStart(props.defaultValue);
    let live = true;
    const emit = emitter(host);
    const attrs = hostAttributes(host);
    const sheet = scope(host);
    const root = comparisonPart("figure", "comparison");
    const caption = comparisonPart("figcaption", "labels");
    const beforeLabel = comparisonPart("span", "before-label");
    const afterLabel = comparisonPart("span", "after-label");
    const stage = comparisonPart("div", "plate");
    const before = comparisonImage("before");
    const after = comparisonImage("after");
    const divider = comparisonPart("span", "divider");
    const range = comparisonPart("input", "reveal-range");
    const footer = comparisonPart("div", "footer");
    const label = comparisonPart("label", "reveal-label");
    const output = comparisonPart("output", "reveal-value");
    divider.setAttribute("aria-hidden", "true");
    range.type = "range";
    range.min = "0";
    range.max = "100";
    range.step = "1";
    range.id = nextId("pica-comparison-range");
    stage.id = nextId("pica-comparison-plate");
    range.setAttribute("aria-controls", stage.id);
    label.htmlFor = range.id;
    output.setAttribute("for", range.id);
    output.setAttribute("aria-hidden", "true");
    caption.append(beforeLabel, afterLabel);
    stage.append(before.panel, after.panel, divider);
    footer.append(label, output);
    root.append(stage, range, footer);
    root.prepend(caption);
    host.append(root);
    sheet.setRules(comparisonRules(sheet.selector));
    function reveal() {
      const split = props.layout === "paired" ? 74 - value * 0.48 : 100 - value;
      range.value = String(value);
      stage.setAttribute("data-reveal", String(value));
      stage.style.setProperty("--plate-seam", `${100 - value}%`);
      stage.style.setProperty("--plate-split", `${split}%`);
      range.setAttribute("aria-valuetext", `${value}% ${afterLabel.textContent}`);
      output.value = `${value}%`;
    }
    function render() {
      stage.setAttribute("data-layout", props.layout);
      beforeLabel.textContent = props.beforeLabel.trim() || defaults.beforeLabel;
      afterLabel.textContent = props.afterLabel.trim() || defaults.afterLabel;
      label.textContent = `Reveal ${afterLabel.textContent}`;
      before.update(props.beforeSrc, props.beforeAlt, beforeLabel.textContent);
      after.update(props.afterSrc, props.afterAlt, afterLabel.textContent);
      reveal();
    }
    const onInput = () => {
      value = range.valueAsNumber;
      reveal();
      emit("valueChange", value);
    };
    range.addEventListener("input", onInput);
    render();
    attrs.set("data-pica-ready", "true");
    return {
      update(next) {
        if (!live) return;
        if (next.defaultValue !== void 0 && next.defaultValue !== props.defaultValue) {
          value = comparisonStart(next.defaultValue);
        }
        props = { ...props, ...next };
        render();
      },
      destroy() {
        if (!live) return;
        live = false;
        range.removeEventListener("input", onInput);
        before.destroy();
        after.destroy();
        root.remove();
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
  var instance = PicaComparisonPlate.mount(host, take(initial));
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
