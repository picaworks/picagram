# Swatch Selector

> Labeled pattern swatches with a keyboard-operable choice and a live sample preview.

Category: ui. Tags: swatch, pattern, radio, ink, finish. Static. Size: 3.4 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/swatch-selector.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Presets

Use these JSON props in React or as window.PICA_PROPS in HTML. The catalog applies them before copying either format.

### Line Set

Continuous, dashed, and double rules for technical drawings.

```json
{
  "label": "Line finish",
  "defaultValue": "solid",
  "options": [
    {
      "id": "solid",
      "label": "Solid",
      "kind": "solid",
      "tone": 0.86,
      "value": "One continuous rule"
    },
    {
      "id": "dashed",
      "label": "Dashed",
      "kind": "dashed",
      "tone": 0.74,
      "value": "10 px line · 5 px gap"
    },
    {
      "id": "double",
      "label": "Double",
      "kind": "double",
      "tone": 0.9,
      "value": "Two parallel rules"
    }
  ]
}
```

### Printed Texture

Stipple and two directional hatches for printed fills.

```json
{
  "label": "Printed texture",
  "defaultValue": "stipple",
  "options": [
    {
      "id": "stipple",
      "label": "Stipple",
      "kind": "dots",
      "tone": 0.92,
      "value": "6 px pitch"
    },
    {
      "id": "hatch",
      "label": "Hatch",
      "kind": "hatch",
      "tone": 0.74,
      "value": "135° direction"
    },
    {
      "id": "mesh",
      "label": "Crosshatch",
      "kind": "crosshatch",
      "tone": 0.62,
      "value": "45° and 135° directions"
    }
  ]
}
```

### Material Samples

Four surfaces with fine grain, stepped bands, or directional weave.

```json
{
  "label": "Material sample",
  "defaultValue": "paper",
  "options": [
    {
      "id": "paper",
      "label": "Drawing paper",
      "kind": "grain",
      "tone": 0.38,
      "value": "Fine tooth"
    },
    {
      "id": "laminate",
      "label": "Laminate",
      "kind": "steps",
      "tone": 0.67,
      "value": "Stepped surface"
    },
    {
      "id": "linen",
      "label": "Linen",
      "kind": "weave",
      "tone": 0.48,
      "value": "Plain weave"
    },
    {
      "id": "board",
      "label": "Fiberboard",
      "kind": "hatch",
      "tone": 0.56,
      "value": "Diagonal fiber"
    }
  ]
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | SwatchOption[] | `[{"id":"solid","label":"Solid","kind":"solid","tone":0.86,"value":"One continuous rule"},{"id":"dashed","label":"Dashed","kind":"dashed","tone":0.74,"value":"10 px line · 5 px gap"},{"id":"double","label":"Double","kind":"double","tone":0.9,"value":"Two parallel rules"}]` | Available swatches in display order. |
| `label` | string | `"Line finish"` | Visible legend and accessible name of the radio group. |
| `defaultValue` | string | `"solid"` | Starting option id when the selection is uncontrolled. |
| `value` | string \| null | `null` | Controlled option id, or null for uncontrolled selection. |

## Events

Each event is a CustomEvent on the host named `pica:` plus the event name in lower case. It does not bubble. In React, pass the matching `on` prop.

| Event | React prop | Detail | Description |
|---|---|---|---|
| `valueChange` | `onValueChange` | `string` | The option id requested through a radio's native pointer or keyboard input. |

## Colors

Draws with `--pica-fg`, `--pica-bg`, `--pica-accent`, `--pica-muted`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Swatch Selector · swatch-selector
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

// registry/ui/swatch-selector/core.ts
const SWATCH_KIND_NAMES = {
  solid: "Solid line",
  dashed: "Dashed line",
  double: "Double rule",
  dots: "Stipple",
  hatch: "Diagonal hatch",
  crosshatch: "Crosshatch",
  grain: "Fine grain",
  steps: "Stepped bands",
  weave: "Woven grid",
};
type SwatchKind = keyof typeof SWATCH_KIND_NAMES;

export interface SwatchOption {
  /** Unique value reported when the swatch is chosen. */
  id: string;
  /** Visible name of the swatch. */
  label: string;
  /** Pattern drawn in the sample. */
  kind: SwatchKind;
  /** Share of palette ink used, from 0 to 1. */
  tone: number;
  /** Optional notation shown alongside the pattern and tone. */
  value?: string;
}

export interface SwatchSelectorProps {
  /** Available swatches in display order. */
  options: SwatchOption[];
  /** Visible legend and accessible name of the radio group. */
  label: string;
  /** Starting option id when the selection is uncontrolled. */
  defaultValue: string;
  /** Controlled option id, or null for uncontrolled selection. */
  value: string | null;
}

export interface SwatchSelectorEvents {
  /** The option id requested through a radio's native pointer or keyboard input. */
  valueChange: string;
}

export const defaults: SwatchSelectorProps = {
  options: [
    { id: "solid", label: "Solid", kind: "solid", tone: 0.86, value: "One continuous rule" },
    { id: "dashed", label: "Dashed", kind: "dashed", tone: 0.74, value: "10 px line · 5 px gap" },
    { id: "double", label: "Double", kind: "double", tone: 0.9, value: "Two parallel rules" },
  ],
  label: "Line finish",
  defaultValue: "solid",
  value: null,
};

function swatchElement<K extends keyof HTMLElementTagNameMap>(tag: K, part: string) {
  const element = document.createElement(tag);
  element.setAttribute("data-pica", "");
  element.dataset.part = part;
  return element;
}

function readSwatches(data: unknown): SwatchOption[] {
  if (!Array.isArray(data)) return [];
  const entries: SwatchOption[] = [];
  const ids = new Set<string>();
  for (const item of data as unknown[]) {
    if (!item || typeof item !== "object") continue;
    const candidate = item as Record<string, unknown>;
    const { id, label, kind, tone, value } = candidate;
    if (typeof id !== "string" || !id.trim() || ids.has(id) ||
      typeof label !== "string" || !label.trim() ||
      typeof kind !== "string" || !Object.hasOwn(SWATCH_KIND_NAMES, kind) ||
      typeof tone !== "number" || !Number.isFinite(tone)) continue;
    const entry: SwatchOption = { id, label: label.trim(), kind: kind as SwatchKind, tone: Math.max(0, Math.min(1, tone)) };
    if (typeof value === "string" && value.trim()) entry.value = value;
    entries.push(entry);
    ids.add(id);
  }
  return entries;
}

function drawSwatch(sample: HTMLElement, option: SwatchOption) {
  sample.dataset.kind = option.kind;
  sample.style.setProperty("--swatch-coverage", `${option.tone * 100}%`);
}

export const mount: Mount<SwatchSelectorProps> = (host, initial) => {
  let props = { ...defaults, ...initial };
  let local = props.defaultValue;
  let options: SwatchOption[] = [];
  const inputs = new Map<string, HTMLInputElement>();
  const attrs = hostAttributes(host);
  attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
  attrs.set("aria-hidden", null);
  attrs.set("aria-label", null);
  attrs.set("role", null);
  const styles = scope(host);
  const group = nextId("pica-swatch");
  const emit = emitter<SwatchSelectorEvents>(host);

  styles.setRules(`
    & [data-part="swatches"] {
      box-sizing: border-box;
      min-inline-size: 0;
      width: min(calc(100% - 24px), 47rem);
      margin: 12px auto;
      padding: 10px 13px 13px;
      border: 1px solid ${cssVar("muted")};
      background: ${cssVar("bg")};
      color: ${cssVar("fg")};
      font: 500 .875rem/1.35 system-ui, sans-serif;
    }
    & legend { padding: 0 6px; font-weight: 650; overflow-wrap: anywhere; }
    & [data-part="choices"] {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.25rem), 1fr));
      gap: 8px;
    }
    & [data-part="option"] { position: relative; min-width: 0; cursor: pointer; }
    & [data-part="option"] input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    & [data-part="tile"] {
      display: grid;
      box-sizing: border-box;
      height: 100%;
      align-content: start;
      gap: 6px;
      min-height: 44px;
      padding: 7px;
      border: 1px solid ${cssVar("muted")};
      overflow-wrap: anywhere;
    }
    & [data-part="option"] input:checked + [data-part="tile"] {
      border-color: ${cssVar("accent")};
      outline: 1px solid ${cssVar("fg")};
      outline-offset: -2px;
      font-weight: 750;
    }
    & [data-part="option"] input:focus-visible + [data-part="tile"] { outline: 2px solid ${cssVar("fg")}; outline-offset: 2px; }
    & [data-part="sample"] {
      --swatch-ink: color-mix(in srgb, ${cssVar("fg")} var(--swatch-coverage), transparent);
      display: block;
      min-width: 0;
      min-height: 30px;
      background-repeat: repeat;
      background-position: center;
      border: 1px solid ${cssVar("muted")};
      background-color: ${cssVar("bg")};
    }
    & [data-kind="solid"] { background: linear-gradient(var(--swatch-ink), var(--swatch-ink)) center / 84% 3px no-repeat; }
    & [data-kind="dashed"] { background: repeating-linear-gradient(90deg, var(--swatch-ink) 0 10px, transparent 10px 15px) center / 84% 3px no-repeat; }
    & [data-kind="double"] { background: linear-gradient(var(--swatch-ink), var(--swatch-ink)) center calc(50% - 3px) / 84% 2px no-repeat, linear-gradient(var(--swatch-ink), var(--swatch-ink)) center calc(50% + 3px) / 84% 2px no-repeat; }
    & [data-kind="dots"] { background-image: radial-gradient(circle, var(--swatch-ink) 0 1px, transparent 1.5px); background-size: 6px 6px; }
    & [data-kind="hatch"] { background-image: repeating-linear-gradient(135deg, var(--swatch-ink) 0 1px, transparent 1px 6px); }
    & [data-kind="crosshatch"] { background-image: repeating-linear-gradient(135deg, var(--swatch-ink) 0 1px, transparent 1px 8px), repeating-linear-gradient(45deg, var(--swatch-ink) 0 1px, transparent 1px 8px); }
    & [data-kind="grain"] { background-image: radial-gradient(ellipse, var(--swatch-ink) 0 1px, transparent 1.4px), radial-gradient(ellipse, var(--swatch-ink) 0 .7px, transparent 1.3px); background-size: 5px 9px, 9px 5px; }
    & [data-kind="steps"] { background-image: conic-gradient(from 90deg at 50% 50%, var(--swatch-ink) 0 90deg, transparent 90deg 270deg, var(--swatch-ink) 270deg); background-size: 13px 7px; }
    & [data-kind="weave"] { background-image: repeating-linear-gradient(90deg, var(--swatch-ink) 0 2px, transparent 2px 7px), repeating-linear-gradient(0deg, var(--swatch-ink) 0 1px, transparent 1px 4px); }
    & [data-part="preview"] { display: flex; gap: 12px; align-items: center; border-top: 1px solid ${cssVar("muted")}; padding-top: 10px; margin-top: 11px; }
    & [data-part="preview"][hidden], & [data-part="notation"][hidden] { display: none; }
    & [data-part="preview"] [data-part="sample"] { flex: 0 0 clamp(62px, 23%, 134px); height: 46px; }
    & [data-part="details"] { min-width: 0; overflow-wrap: anywhere; }
    & [data-part="details"] strong { display: block; }
    & [data-part="descriptor"] { display: block; font: 400 .72rem/1.4 ${GRID_FONT}; }
    & [data-part="notation"] { display: block; font-size: .76rem; }
    & [data-part="empty"] { margin: 3px 0; }
  `.replaceAll("&", styles.selector));

  const fieldset = swatchElement("fieldset", "swatches");
  const legend = swatchElement("legend", "legend");
  const choices = swatchElement("div", "choices");
  const preview = swatchElement("div", "preview");
  const sample = swatchElement("span", "sample");
  sample.setAttribute("aria-hidden", "true");
  const details = swatchElement("div", "details");
  details.setAttribute("aria-live", "polite");
  const name = swatchElement("strong", "name");
  const descriptor = swatchElement("span", "descriptor");
  const notation = swatchElement("span", "notation");
  const empty = swatchElement("p", "empty");
  empty.textContent = "No swatches available.";
  details.append(name, descriptor, notation);
  preview.append(sample, details);
  fieldset.append(legend, choices, preview, empty);
  host.appendChild(fieldset);

  const picked = () => {
    const desired = props.value ?? local;
    return options.find((option) => option.id === desired) ?? options[0];
  };

  const syncRadios = (selection: SwatchOption | undefined) => {
    for (const [id, input] of inputs) {
      const checked = id === selection?.id;
      if (input.checked !== checked) input.checked = checked;
    }
  };

  const paintSelection = () => {
    const selection = picked();
    syncRadios(selection);
    empty.hidden = Boolean(selection);
    preview.hidden = !selection;
    if (!selection) {
      delete preview.dataset.value;
      name.textContent = "";
      descriptor.textContent = "";
      notation.textContent = "";
      return;
    }
    drawSwatch(sample, selection);
    preview.dataset.value = selection.id;
    name.textContent = selection.label;
    descriptor.textContent = `${SWATCH_KIND_NAMES[selection.kind]} · ${Number((selection.tone * 100).toFixed(2))}% ink`;
    notation.textContent = selection.value ?? "";
    notation.hidden = selection.value === undefined;
  };

  const paintOptions = () => {
    const focused = [...inputs].find(([, input]) => input === document.activeElement)?.[0];
    options = readSwatches(props.options);
    inputs.clear();
    const fragment = document.createDocumentFragment();
    for (const option of options) {
      const tileLabel = swatchElement("label", "option");
      const input = swatchElement("input", "radio");
      input.type = "radio";
      input.name = group;
      input.value = option.id;
      input.dataset.swatch = option.id;
      inputs.set(option.id, input);
      const tile = swatchElement("span", "tile");
      const tileSample = swatchElement("span", "sample");
      tileSample.setAttribute("aria-hidden", "true");
      drawSwatch(tileSample, option);
      const tileName = swatchElement("span", "label");
      tileName.textContent = option.label;
      tile.append(tileSample, tileName);
      tileLabel.append(input, tile);
      fragment.appendChild(tileLabel);
    }
    choices.replaceChildren(fragment);
    if (focused) (inputs.get(focused) ?? inputs.get(picked()?.id ?? ""))?.focus();
  };

  const change = (event: Event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.checked || inputs.get(input.value) !== input) return;
    const id = input.value;
    if (id === picked()?.id) return;
    if (props.value == null) {
      local = id;
      paintSelection();
      emit("valueChange", id);
      return;
    }
    emit("valueChange", id);
    // The listener can update the controlled value before dispatch returns.
    syncRadios(picked());
  };

  const paint = () => {
    legend.textContent = typeof props.label === "string" && props.label.trim() || defaults.label;
    paintSelection();
  };

  choices.addEventListener("change", change);
  paintOptions();
  paint();
  attrs.set("data-pica-ready", "true");

  return {
    update(next) {
      const previous = props;
      props = { ...defaults, ...next };
      if (props.defaultValue !== previous.defaultValue) local = props.defaultValue;
      if (!sameJson(props.options, previous.options)) paintOptions();
      paint();
    },
    destroy() {
      choices.removeEventListener("change", change);
      fieldset.remove();
      styles.destroy();
      attrs.restore();
    },
  };
};

// registry/ui/swatch-selector/index.tsx
export type SwatchSelectorComponentProps = Partial<SwatchSelectorProps> & Handlers<SwatchSelectorEvents> & WrapperProps;

export function SwatchSelector({ palette, style, className, ...props }: SwatchSelectorComponentProps) {
  const ref = usePica<SwatchSelectorProps>(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Swatch Selector · swatch-selector
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en" data-stage="flow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Swatch Selector · Pica</title>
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
var PicaSwatchSelector = (() => {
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

  // registry/ui/swatch-selector/core.ts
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
  var TOKEN_FALLBACK = {
    fg: "currentColor",
    bg: "transparent",
    accent: "#13C4A3",
    muted: "color-mix(in srgb, var(--pica-fg, currentColor) 65%, transparent)"
  };
  function cssVar(token) {
    return `var(--pica-${token}, ${TOKEN_FALLBACK[token]})`;
  }

  // registry/ui/swatch-selector/core.ts
  var SWATCH_KIND_NAMES = {
    solid: "Solid line",
    dashed: "Dashed line",
    double: "Double rule",
    dots: "Stipple",
    hatch: "Diagonal hatch",
    crosshatch: "Crosshatch",
    grain: "Fine grain",
    steps: "Stepped bands",
    weave: "Woven grid"
  };
  var defaults = {
    options: [
      { id: "solid", label: "Solid", kind: "solid", tone: 0.86, value: "One continuous rule" },
      { id: "dashed", label: "Dashed", kind: "dashed", tone: 0.74, value: "10 px line · 5 px gap" },
      { id: "double", label: "Double", kind: "double", tone: 0.9, value: "Two parallel rules" }
    ],
    label: "Line finish",
    defaultValue: "solid",
    value: null
  };
  function swatchElement(tag, part) {
    const element = document.createElement(tag);
    element.setAttribute("data-pica", "");
    element.dataset.part = part;
    return element;
  }
  function readSwatches(data) {
    if (!Array.isArray(data)) return [];
    const entries = [];
    const ids = /* @__PURE__ */ new Set();
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const candidate = item;
      const { id, label, kind, tone, value } = candidate;
      if (typeof id !== "string" || !id.trim() || ids.has(id) || typeof label !== "string" || !label.trim() || typeof kind !== "string" || !Object.hasOwn(SWATCH_KIND_NAMES, kind) || typeof tone !== "number" || !Number.isFinite(tone)) continue;
      const entry = { id, label: label.trim(), kind, tone: Math.max(0, Math.min(1, tone)) };
      if (typeof value === "string" && value.trim()) entry.value = value;
      entries.push(entry);
      ids.add(id);
    }
    return entries;
  }
  function drawSwatch(sample, option) {
    sample.dataset.kind = option.kind;
    sample.style.setProperty("--swatch-coverage", `${option.tone * 100}%`);
  }
  var mount = (host, initial) => {
    let props = { ...defaults, ...initial };
    let local = props.defaultValue;
    let options = [];
    const inputs = /* @__PURE__ */ new Map();
    const attrs = hostAttributes(host);
    attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
    attrs.set("aria-hidden", null);
    attrs.set("aria-label", null);
    attrs.set("role", null);
    const styles = scope(host);
    const group = nextId("pica-swatch");
    const emit = emitter(host);
    styles.setRules(`
    & [data-part="swatches"] {
      box-sizing: border-box;
      min-inline-size: 0;
      width: min(calc(100% - 24px), 47rem);
      margin: 12px auto;
      padding: 10px 13px 13px;
      border: 1px solid ${cssVar("muted")};
      background: ${cssVar("bg")};
      color: ${cssVar("fg")};
      font: 500 .875rem/1.35 system-ui, sans-serif;
    }
    & legend { padding: 0 6px; font-weight: 650; overflow-wrap: anywhere; }
    & [data-part="choices"] {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.25rem), 1fr));
      gap: 8px;
    }
    & [data-part="option"] { position: relative; min-width: 0; cursor: pointer; }
    & [data-part="option"] input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    & [data-part="tile"] {
      display: grid;
      box-sizing: border-box;
      height: 100%;
      align-content: start;
      gap: 6px;
      min-height: 44px;
      padding: 7px;
      border: 1px solid ${cssVar("muted")};
      overflow-wrap: anywhere;
    }
    & [data-part="option"] input:checked + [data-part="tile"] {
      border-color: ${cssVar("accent")};
      outline: 1px solid ${cssVar("fg")};
      outline-offset: -2px;
      font-weight: 750;
    }
    & [data-part="option"] input:focus-visible + [data-part="tile"] { outline: 2px solid ${cssVar("fg")}; outline-offset: 2px; }
    & [data-part="sample"] {
      --swatch-ink: color-mix(in srgb, ${cssVar("fg")} var(--swatch-coverage), transparent);
      display: block;
      min-width: 0;
      min-height: 30px;
      background-repeat: repeat;
      background-position: center;
      border: 1px solid ${cssVar("muted")};
      background-color: ${cssVar("bg")};
    }
    & [data-kind="solid"] { background: linear-gradient(var(--swatch-ink), var(--swatch-ink)) center / 84% 3px no-repeat; }
    & [data-kind="dashed"] { background: repeating-linear-gradient(90deg, var(--swatch-ink) 0 10px, transparent 10px 15px) center / 84% 3px no-repeat; }
    & [data-kind="double"] { background: linear-gradient(var(--swatch-ink), var(--swatch-ink)) center calc(50% - 3px) / 84% 2px no-repeat, linear-gradient(var(--swatch-ink), var(--swatch-ink)) center calc(50% + 3px) / 84% 2px no-repeat; }
    & [data-kind="dots"] { background-image: radial-gradient(circle, var(--swatch-ink) 0 1px, transparent 1.5px); background-size: 6px 6px; }
    & [data-kind="hatch"] { background-image: repeating-linear-gradient(135deg, var(--swatch-ink) 0 1px, transparent 1px 6px); }
    & [data-kind="crosshatch"] { background-image: repeating-linear-gradient(135deg, var(--swatch-ink) 0 1px, transparent 1px 8px), repeating-linear-gradient(45deg, var(--swatch-ink) 0 1px, transparent 1px 8px); }
    & [data-kind="grain"] { background-image: radial-gradient(ellipse, var(--swatch-ink) 0 1px, transparent 1.4px), radial-gradient(ellipse, var(--swatch-ink) 0 .7px, transparent 1.3px); background-size: 5px 9px, 9px 5px; }
    & [data-kind="steps"] { background-image: conic-gradient(from 90deg at 50% 50%, var(--swatch-ink) 0 90deg, transparent 90deg 270deg, var(--swatch-ink) 270deg); background-size: 13px 7px; }
    & [data-kind="weave"] { background-image: repeating-linear-gradient(90deg, var(--swatch-ink) 0 2px, transparent 2px 7px), repeating-linear-gradient(0deg, var(--swatch-ink) 0 1px, transparent 1px 4px); }
    & [data-part="preview"] { display: flex; gap: 12px; align-items: center; border-top: 1px solid ${cssVar("muted")}; padding-top: 10px; margin-top: 11px; }
    & [data-part="preview"][hidden], & [data-part="notation"][hidden] { display: none; }
    & [data-part="preview"] [data-part="sample"] { flex: 0 0 clamp(62px, 23%, 134px); height: 46px; }
    & [data-part="details"] { min-width: 0; overflow-wrap: anywhere; }
    & [data-part="details"] strong { display: block; }
    & [data-part="descriptor"] { display: block; font: 400 .72rem/1.4 ${GRID_FONT}; }
    & [data-part="notation"] { display: block; font-size: .76rem; }
    & [data-part="empty"] { margin: 3px 0; }
  `.replaceAll("&", styles.selector));
    const fieldset = swatchElement("fieldset", "swatches");
    const legend = swatchElement("legend", "legend");
    const choices = swatchElement("div", "choices");
    const preview = swatchElement("div", "preview");
    const sample = swatchElement("span", "sample");
    sample.setAttribute("aria-hidden", "true");
    const details = swatchElement("div", "details");
    details.setAttribute("aria-live", "polite");
    const name = swatchElement("strong", "name");
    const descriptor = swatchElement("span", "descriptor");
    const notation = swatchElement("span", "notation");
    const empty = swatchElement("p", "empty");
    empty.textContent = "No swatches available.";
    details.append(name, descriptor, notation);
    preview.append(sample, details);
    fieldset.append(legend, choices, preview, empty);
    host.appendChild(fieldset);
    const picked = () => {
      const desired = props.value ?? local;
      return options.find((option) => option.id === desired) ?? options[0];
    };
    const syncRadios = (selection) => {
      for (const [id, input] of inputs) {
        const checked = id === selection?.id;
        if (input.checked !== checked) input.checked = checked;
      }
    };
    const paintSelection = () => {
      const selection = picked();
      syncRadios(selection);
      empty.hidden = Boolean(selection);
      preview.hidden = !selection;
      if (!selection) {
        delete preview.dataset.value;
        name.textContent = "";
        descriptor.textContent = "";
        notation.textContent = "";
        return;
      }
      drawSwatch(sample, selection);
      preview.dataset.value = selection.id;
      name.textContent = selection.label;
      descriptor.textContent = `${SWATCH_KIND_NAMES[selection.kind]} · ${Number((selection.tone * 100).toFixed(2))}% ink`;
      notation.textContent = selection.value ?? "";
      notation.hidden = selection.value === void 0;
    };
    const paintOptions = () => {
      const focused = [...inputs].find(([, input]) => input === document.activeElement)?.[0];
      options = readSwatches(props.options);
      inputs.clear();
      const fragment = document.createDocumentFragment();
      for (const option of options) {
        const tileLabel = swatchElement("label", "option");
        const input = swatchElement("input", "radio");
        input.type = "radio";
        input.name = group;
        input.value = option.id;
        input.dataset.swatch = option.id;
        inputs.set(option.id, input);
        const tile = swatchElement("span", "tile");
        const tileSample = swatchElement("span", "sample");
        tileSample.setAttribute("aria-hidden", "true");
        drawSwatch(tileSample, option);
        const tileName = swatchElement("span", "label");
        tileName.textContent = option.label;
        tile.append(tileSample, tileName);
        tileLabel.append(input, tile);
        fragment.appendChild(tileLabel);
      }
      choices.replaceChildren(fragment);
      if (focused) (inputs.get(focused) ?? inputs.get(picked()?.id ?? ""))?.focus();
    };
    const change = (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !input.checked || inputs.get(input.value) !== input) return;
      const id = input.value;
      if (id === picked()?.id) return;
      if (props.value == null) {
        local = id;
        paintSelection();
        emit("valueChange", id);
        return;
      }
      emit("valueChange", id);
      syncRadios(picked());
    };
    const paint = () => {
      legend.textContent = typeof props.label === "string" && props.label.trim() || defaults.label;
      paintSelection();
    };
    choices.addEventListener("change", change);
    paintOptions();
    paint();
    attrs.set("data-pica-ready", "true");
    return {
      update(next) {
        const previous = props;
        props = { ...defaults, ...next };
        if (props.defaultValue !== previous.defaultValue) local = props.defaultValue;
        if (!sameJson(props.options, previous.options)) paintOptions();
        paint();
      },
      destroy() {
        choices.removeEventListener("change", change);
        fieldset.remove();
        styles.destroy();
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
  var instance = PicaSwatchSelector.mount(host, take(initial));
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
