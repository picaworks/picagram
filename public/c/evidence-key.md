# Evidence Key

> An accessible legend labels line weights, patterns and symbols that remain distinct in monochrome.

Category: ui. Tags: legend, key, line, map, drawing. Static. Size: 2.3 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/evidence-key.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Presets

Use these JSON props in React or as window.PICA_PROPS in HTML. The catalog applies them before copying either format.

### Map

Route strokes, stops and terrain marks form a short column.

```json
{
  "title": "Map key",
  "arrangement": "rows",
  "entries": [
    {
      "mark": "solid",
      "label": "Signed route"
    },
    {
      "mark": "dashed",
      "label": "Seasonal route"
    },
    {
      "mark": "point",
      "label": "Field stop"
    },
    {
      "mark": "hatch",
      "label": "Wet ground"
    }
  ]
}
```

### Drawing

Heavy and hidden edges join material and datum symbols in a wrapping rail.

```json
{
  "title": "Drawing notes",
  "arrangement": "rail",
  "entries": [
    {
      "mark": "heavy",
      "label": "Cut edge"
    },
    {
      "mark": "dashed",
      "label": "Hidden edge"
    },
    {
      "mark": "hatch",
      "label": "Section fill"
    },
    {
      "mark": "cross",
      "label": "Datum"
    }
  ]
}
```

### Data

Forecasts and observations occupy two short columns when space allows.

```json
{
  "title": "Data key",
  "arrangement": "grid",
  "entries": [
    {
      "mark": "solid",
      "label": "Observed"
    },
    {
      "mark": "dotted",
      "label": "Forecast"
    },
    {
      "mark": "point",
      "label": "Sample"
    },
    {
      "mark": "square",
      "label": "Reference"
    }
  ]
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | string | `"Map key"` | Optional visible title for the legend. |
| `entries` | readonly EvidenceKeyEntry[] | `[{"mark":"solid","label":"Signed route"},{"mark":"dashed","label":"Seasonal route"},{"mark":"point","label":"Field stop"},{"mark":"hatch","label":"Wet ground"}]` | Labels and their corresponding line, symbol or pattern samples. |
| `arrangement` | "rows" \| "rail" \| "grid" | `"rows"` | A column, wrapping rail or paired columns. |

## Colors

Draws with `--pica-fg`, `--pica-accent`, `--pica-muted`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Evidence Key · evidence-key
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

// registry/ui/evidence-key/core.ts
export type EvidenceMark = "solid" | "heavy" | "dashed" | "dotted" | "hatch" | "cross" | "point" | "square";

export interface EvidenceKeyEntry {
  /** Text naming the mark's meaning in the accompanying figure. */
  label: string;
  /** Shape or printed line sample shown next to the label. */
  mark: EvidenceMark;
}

export interface EvidenceKeyProps {
  /** Optional visible title for the legend. */
  title: string;
  /** Labels and their corresponding line, symbol or pattern samples. */
  entries: readonly EvidenceKeyEntry[];
  /** A column, wrapping rail or paired columns. */
  arrangement: "rows" | "rail" | "grid";
}

export const defaults: EvidenceKeyProps = {
  title: "Map key",
  entries: [
    { mark: "solid", label: "Signed route" },
    { mark: "dashed", label: "Seasonal route" },
    { mark: "point", label: "Field stop" },
    { mark: "hatch", label: "Wet ground" },
  ],
  arrangement: "rows",
};

const evidenceMarkNames: Record<EvidenceMark, string> = {
  solid: "Solid line",
  heavy: "Heavy line",
  dashed: "Dashed line",
  dotted: "Dotted line",
  hatch: "Hatching",
  cross: "Cross",
  point: "Point",
  square: "Square",
};

function evidenceKeyRules(selector: string): string {
  const key = `${selector} > [data-evidence-key]`;
  const fg = cssVar("fg");
  const accent = cssVar("accent");
  const muted = cssVar("muted");
  return [
    `${key}{box-sizing:border-box;max-width:54ch;min-width:0;color:${fg};line-height:1.33;overflow-wrap:anywhere}`,
    `${key}[hidden],${key} [hidden]{display:none}`,
    `${key} [data-evidence-title]{display:block;width:fit-content;margin:0 0 0.47em;padding-bottom:0.24em;border-bottom:2px solid ${accent};font:inherit;font-size:1.04em;font-weight:630}`,
    `${key} ul{display:grid;grid-template-columns:minmax(0,1fr);gap:0.30em 1.15em;list-style:none;margin:0;padding:0}`,
    `${key} li{display:grid;grid-template-columns:2.35em minmax(0,1fr);align-items:baseline;gap:0.53em;min-width:0}`,
    `${key} [data-evidence-mark]{display:grid;place-items:center;position:relative;align-self:center;box-sizing:border-box;width:2.15em;height:0.84em;color:${fg};font-family:${GRID_FONT};font-size:0.95em;line-height:1}`,
    `${key} [data-evidence-mark=solid]::before,${key} [data-evidence-mark=heavy]::before,${key} [data-evidence-mark=dashed]::before,${key} [data-evidence-mark=dotted]::before{content:"";box-sizing:border-box;width:100%;border-top:1px solid currentColor}`,
    `${key} [data-evidence-mark=heavy]::before{border-top-width:3px}`,
    `${key} [data-evidence-mark=dashed]::before{border-top:2px dashed currentColor}`,
    `${key} [data-evidence-mark=dotted]::before{border-top:2px dotted currentColor}`,
    `${key} [data-evidence-mark=hatch]{border:1px solid currentColor;background:repeating-linear-gradient(135deg,transparent 0 3px,currentColor 3px 4px,transparent 4px 6px)}`,
    `${key} [data-evidence-mark=point]{font-size:0.78em}`,
    `${key} [data-evidence-help]{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}`,
    `${key}[data-arrangement=rows] ul{border-left:1px solid ${muted};padding-left:0.52em}`,
    `${key}[data-arrangement=rail] ul{display:flex;flex-wrap:wrap;column-gap:1.18em;row-gap:0.44em;padding-top:0.3em;border-top:1px solid ${muted}}`,
    `${key}[data-arrangement=rail] li{flex:0 1 auto;max-width:100%}`,
    `${key}[data-arrangement=grid] ul{grid-template-columns:repeat(auto-fit,minmax(min(100%,14ch),1fr));gap:0.46em 1.3em;max-width:39ch}`,
    `${key}[data-arrangement=grid] li{padding-bottom:0.24em;border-bottom:1px solid ${muted}}`,
  ].join("\n");
}

interface EvidenceRow {
  item: HTMLLIElement;
  mark: HTMLSpanElement;
  description: HTMLSpanElement;
  label: HTMLSpanElement;
}

export const mount: Mount<EvidenceKeyProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  const attrs = hostAttributes(host);
  const sheet = scope(host);
  sheet.setRules(evidenceKeyRules(sheet.selector));
  function node<K extends keyof HTMLElementTagNameMap>(tag: K, field?: string): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    element.setAttribute("data-pica", "");
    if (field) element.setAttribute(`data-evidence-${field}`, "");
    return element;
  }
  const key = node("section", "key");
  const title = node("strong", "title");
  const list = node("ul");
  list.setAttribute("role", "list");
  key.append(title, list);
  host.append(key);
  const rows: EvidenceRow[] = [];

  function render(): void {
    key.dataset.arrangement = props.arrangement === "rail" || props.arrangement === "grid" ? props.arrangement : "rows";
    title.textContent = typeof props.title === "string" ? props.title.trim() : "";
    title.hidden = !title.textContent;
    if (title.textContent) list.setAttribute("aria-label", title.textContent);
    else list.removeAttribute("aria-label");

    const supplied = Array.isArray(props.entries) ? props.entries.slice(0, 12) as readonly EvidenceKeyEntry[] : [];
    const entries = supplied.filter((entry) => entry && typeof entry.label === "string" && entry.label.trim()
      && typeof entry.mark === "string" && Object.hasOwn(evidenceMarkNames, entry.mark));
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]!;
      let row = rows[i];
      if (!row) {
        const item = node("li");
        const mark = node("span", "mark");
        mark.setAttribute("aria-hidden", "true");
        const description = node("span", "help");
        const label = node("span");
        item.append(mark, description, label);
        list.append(item);
        row = { item, mark, description, label };
        rows.push(row);
      }
      row.mark.dataset.evidenceMark = entry.mark;
      row.mark.textContent = entry.mark === "cross" ? "+" : entry.mark === "point" ? "●" : entry.mark === "square" ? "■" : "";
      row.description.textContent = evidenceMarkNames[entry.mark] + ": ";
      row.label.textContent = entry.label.trim();
    }
    while (rows.length > entries.length) rows.pop()?.item.remove();
    list.hidden = entries.length === 0;
    key.hidden = title.hidden && list.hidden;
    attrs.set("data-pica-ready", "true");
  }

  render();
  return {
    update(next) {
      if (!live) return;
      props = { ...props, ...next };
      render();
    },
    destroy() {
      if (!live) return;
      live = false;
      key.remove();
      sheet.destroy();
      attrs.restore();
    },
  };
};

// registry/ui/evidence-key/index.tsx
export type EvidenceKeyComponentProps = Partial<EvidenceKeyProps> & WrapperProps;

/** An accessible printed key for figures, drawings and maps. */
export function EvidenceKey({ className, style, palette, ...props }: EvidenceKeyComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Evidence Key · evidence-key
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Evidence Key · Pica</title>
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
<div class="pica-stage"><div id="pica"></div></div>
<script>
"use strict";
var PicaEvidenceKey = (() => {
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

  // registry/ui/evidence-key/core.ts
  var core_exports = {};
  __export(core_exports, {
    defaults: () => defaults,
    mount: () => mount
  });

  // lib/font.ts
  var GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

  // lib/host.ts
  function nextSerial() {
    const g = globalThis;
    g.__picaSerial = (g.__picaSerial ?? 0) + 1;
    return g.__picaSerial;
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

  // registry/ui/evidence-key/core.ts
  var defaults = {
    title: "Map key",
    entries: [
      { mark: "solid", label: "Signed route" },
      { mark: "dashed", label: "Seasonal route" },
      { mark: "point", label: "Field stop" },
      { mark: "hatch", label: "Wet ground" }
    ],
    arrangement: "rows"
  };
  var evidenceMarkNames = {
    solid: "Solid line",
    heavy: "Heavy line",
    dashed: "Dashed line",
    dotted: "Dotted line",
    hatch: "Hatching",
    cross: "Cross",
    point: "Point",
    square: "Square"
  };
  function evidenceKeyRules(selector) {
    const key = `${selector} > [data-evidence-key]`;
    const fg = cssVar("fg");
    const accent = cssVar("accent");
    const muted = cssVar("muted");
    return [
      `${key}{box-sizing:border-box;max-width:54ch;min-width:0;color:${fg};line-height:1.33;overflow-wrap:anywhere}`,
      `${key}[hidden],${key} [hidden]{display:none}`,
      `${key} [data-evidence-title]{display:block;width:fit-content;margin:0 0 0.47em;padding-bottom:0.24em;border-bottom:2px solid ${accent};font:inherit;font-size:1.04em;font-weight:630}`,
      `${key} ul{display:grid;grid-template-columns:minmax(0,1fr);gap:0.30em 1.15em;list-style:none;margin:0;padding:0}`,
      `${key} li{display:grid;grid-template-columns:2.35em minmax(0,1fr);align-items:baseline;gap:0.53em;min-width:0}`,
      `${key} [data-evidence-mark]{display:grid;place-items:center;position:relative;align-self:center;box-sizing:border-box;width:2.15em;height:0.84em;color:${fg};font-family:${GRID_FONT};font-size:0.95em;line-height:1}`,
      `${key} [data-evidence-mark=solid]::before,${key} [data-evidence-mark=heavy]::before,${key} [data-evidence-mark=dashed]::before,${key} [data-evidence-mark=dotted]::before{content:"";box-sizing:border-box;width:100%;border-top:1px solid currentColor}`,
      `${key} [data-evidence-mark=heavy]::before{border-top-width:3px}`,
      `${key} [data-evidence-mark=dashed]::before{border-top:2px dashed currentColor}`,
      `${key} [data-evidence-mark=dotted]::before{border-top:2px dotted currentColor}`,
      `${key} [data-evidence-mark=hatch]{border:1px solid currentColor;background:repeating-linear-gradient(135deg,transparent 0 3px,currentColor 3px 4px,transparent 4px 6px)}`,
      `${key} [data-evidence-mark=point]{font-size:0.78em}`,
      `${key} [data-evidence-help]{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}`,
      `${key}[data-arrangement=rows] ul{border-left:1px solid ${muted};padding-left:0.52em}`,
      `${key}[data-arrangement=rail] ul{display:flex;flex-wrap:wrap;column-gap:1.18em;row-gap:0.44em;padding-top:0.3em;border-top:1px solid ${muted}}`,
      `${key}[data-arrangement=rail] li{flex:0 1 auto;max-width:100%}`,
      `${key}[data-arrangement=grid] ul{grid-template-columns:repeat(auto-fit,minmax(min(100%,14ch),1fr));gap:0.46em 1.3em;max-width:39ch}`,
      `${key}[data-arrangement=grid] li{padding-bottom:0.24em;border-bottom:1px solid ${muted}}`
    ].join("\n");
  }
  var mount = (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    let live = true;
    const attrs = hostAttributes(host);
    const sheet = scope(host);
    sheet.setRules(evidenceKeyRules(sheet.selector));
    function node(tag, field) {
      const element = document.createElement(tag);
      element.setAttribute("data-pica", "");
      if (field) element.setAttribute(`data-evidence-${field}`, "");
      return element;
    }
    const key = node("section", "key");
    const title = node("strong", "title");
    const list = node("ul");
    list.setAttribute("role", "list");
    key.append(title, list);
    host.append(key);
    const rows = [];
    function render() {
      key.dataset.arrangement = props.arrangement === "rail" || props.arrangement === "grid" ? props.arrangement : "rows";
      title.textContent = typeof props.title === "string" ? props.title.trim() : "";
      title.hidden = !title.textContent;
      if (title.textContent) list.setAttribute("aria-label", title.textContent);
      else list.removeAttribute("aria-label");
      const supplied = Array.isArray(props.entries) ? props.entries.slice(0, 12) : [];
      const entries = supplied.filter((entry) => entry && typeof entry.label === "string" && entry.label.trim() && typeof entry.mark === "string" && Object.hasOwn(evidenceMarkNames, entry.mark));
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        let row = rows[i];
        if (!row) {
          const item = node("li");
          const mark = node("span", "mark");
          mark.setAttribute("aria-hidden", "true");
          const description = node("span", "help");
          const label = node("span");
          item.append(mark, description, label);
          list.append(item);
          row = { item, mark, description, label };
          rows.push(row);
        }
        row.mark.dataset.evidenceMark = entry.mark;
        row.mark.textContent = entry.mark === "cross" ? "+" : entry.mark === "point" ? "●" : entry.mark === "square" ? "■" : "";
        row.description.textContent = evidenceMarkNames[entry.mark] + ": ";
        row.label.textContent = entry.label.trim();
      }
      while (rows.length > entries.length) rows.pop()?.item.remove();
      list.hidden = entries.length === 0;
      key.hidden = title.hidden && list.hidden;
      attrs.set("data-pica-ready", "true");
    }
    render();
    return {
      update(next) {
        if (!live) return;
        props = { ...props, ...next };
        render();
      },
      destroy() {
        if (!live) return;
        live = false;
        key.remove();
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
  var instance = PicaEvidenceKey.mount(host, take(initial));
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
