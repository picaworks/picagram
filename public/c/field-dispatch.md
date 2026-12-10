# Field Dispatch

> A travel dispatch with an original route diagram, dated telegrams and a field notebook.

Archived from default discovery. Existing files and installation URLs remain available.

Category: sections. Tags: editorial, field-dispatch, publication, page. Static. Size: 3.7 KB gzipped, runtime included. License: MIT + Commons Clause, https://github.com/rishabbalak/picagram/blob/main/LICENSE.md.

## Install

```bash
npx shadcn@latest add https://picagram.dev/r/field-dispatch.json
```

Or paste one of the two files below. The React file imports only `react`. The HTML file needs nothing.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `publication` | string | `"Field Dispatch / No. 024"` | The dispatch masthead. |
| `title` | string | `"A road follows\nthe water"` | The route story headline. |
| `location` | string | `"North Coast / 54° N"` | The journey location. |
| `introduction` | string | `"Four days along a coastal road, collecting the things that a timetable cannot tell you. Filed from the last working harbour before the headland."` | The opening report. |
| `stops` | readonly { place: string; date: string; report: string }[] | `[{"place":"Old ferry landing","date":"08 Oct / 06:40","report":"The ferry leaves before the town wakes. On the quay, crates are arranged by destination rather than weight. We follow the coast east, keeping the water on our left."},{"place":"Salt meadow","date":"09 Oct / 12:15","report":"The road narrows to a track beside the reeds. A retired surveyor shows us where the winter sea reaches. Every fence post carries a different high-water mark."},{"place":"Keeper’s house","date":"10 Oct / 17:20","report":"At the headland, the light comes on while there is still daylight. The keeper describes fog by its sound: first the bell, then the engine, then nothing at all."}]` | The dated journey stops. |
| `packing` | readonly string[] | `["A paper map with the ferry times written in the margin.","Waterproof notebook, pencil, and a spare pair of dry socks.","Ask at the harbour office before entering a working quay."]` | The practical field kit notes. |

## Colors

Draws with `--pica-fg`, `--pica-bg`, `--pica-accent`, `--pica-muted`. Set them on any ancestor, pass `palette` to the React component, or put `palette` in `window.PICA_PROPS` for the HTML file.

## React

```tsx
"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Pica · Field Dispatch · field-dispatch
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

// lib/font.ts
/** The monospace stack glyph components default to. It lives in its own module, so a text component that
 *  never draws a grid does not carry lib/glyph-grid.ts into its single React file just for the font. */
const GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

// registry/sections/field-dispatch/core.ts
export interface FieldDispatchProps {
  /** The dispatch masthead. */
  publication: string;
  /** The route story headline. */
  title: string;
  /** The journey location. */
  location: string;
  /** The opening report. */
  introduction: string;
  /** The dated journey stops. */
  stops: readonly { place: string; date: string; report: string }[];
  /** The practical field kit notes. */
  packing: readonly string[];
}

export const defaults: FieldDispatchProps = {
  "publication": "Field Dispatch / No. 024",
  "title": "A road follows\nthe water",
  "location": "North Coast / 54° N",
  "introduction": "Four days along a coastal road, collecting the things that a timetable cannot tell you. Filed from the last working harbour before the headland.",
  "stops": [
    {
      "place": "Old ferry landing",
      "date": "08 Oct / 06:40",
      "report": "The ferry leaves before the town wakes. On the quay, crates are arranged by destination rather than weight. We follow the coast east, keeping the water on our left."
    },
    {
      "place": "Salt meadow",
      "date": "09 Oct / 12:15",
      "report": "The road narrows to a track beside the reeds. A retired surveyor shows us where the winter sea reaches. Every fence post carries a different high-water mark."
    },
    {
      "place": "Keeper’s house",
      "date": "10 Oct / 17:20",
      "report": "At the headland, the light comes on while there is still daylight. The keeper describes fog by its sound: first the bell, then the engine, then nothing at all."
    }
  ],
  "packing": [
    "A paper map with the ferry times written in the margin.",
    "Waterproof notebook, pencil, and a spare pair of dry socks.",
    "Ask at the harbour office before entering a working quay."
  ]
};

function fieldDispatchNode<T extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: T, text = "", className = ""): HTMLElementTagNameMap[T] {
  const element = document.createElement(tag);
  element.setAttribute("data-pica", "");
  element.className = className;
  if (text) element.textContent = text;
  parent.append(element);
  return element;
}
function fieldDispatchLink(parent: HTMLElement, text: string, id: string): HTMLAnchorElement {
  const a = fieldDispatchNode(parent, "a", text);
  a.href = `#${id}`;
  return a;
}
function fieldDispatchMark(parent: Element, tag: string, attributes: Readonly<Record<string, string>>): SVGElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  node.setAttribute("data-pica", "");
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.append(node);
  return node;
}

function fieldDispatchRules(s: string): string {
  const fg = cssVar("fg");
  const bg = cssVar("bg");
  const accent = cssVar("accent");
  const muted = cssVar("muted");
  return `
${s}{box-sizing:border-box;background:${bg};color:${fg};padding:clamp(1.2rem,4vw,3.6rem);max-width:1440px;margin:auto;line-height:1.65;overflow-wrap:anywhere}
${s} *{box-sizing:border-box;min-width:0}
${s} h1,${s} h2,${s} h3,${s} p,${s} figure,${s} blockquote{margin:0}
${s} h1{font-weight:500;line-height:1.02;letter-spacing:-.045em}
${s} h2{font-weight:500;line-height:1.18;letter-spacing:-.025em;font-size:clamp(1.5rem,2.5vw,2.2rem)}
${s} h3{font-size:1.1rem;font-weight:600;line-height:1.4}
${s} .label{font-family:${GRID_FONT};font-size:.7rem;line-height:1.6;letter-spacing:.08em;text-transform:uppercase}
${s} .muted{color:${muted}}
${s} a{color:inherit;text-decoration:underline;text-underline-offset:.25em}
${s} a:focus-visible,${s} summary:focus-visible{outline:2px solid ${accent};outline-offset:4px}
${s} .mast{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;border-bottom:1px solid ${fg};padding-bottom:1rem}
${s} .nav{display:flex;gap:1.4rem;flex-wrap:wrap}
${s} .nav a{text-decoration:none}
${s} .rule{border-top:1px solid ${muted}}
${s} .colophon{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:3rem;padding-top:1rem;border-top:1px solid ${fg}}
${s} details{padding:1rem 0;border-top:1px solid ${muted}}
${s} summary{cursor:pointer;font-family:${GRID_FONT};font-size:.75rem;line-height:1.5}
${s} details p{padding-top:1rem;max-width:65ch}
${s} svg{display:block;width:100%;height:auto;color:${fg}}
${s} .accent{color:color-mix(in srgb, ${fg} 40%, ${accent})}
@media(max-width:600px){${s}{padding:1.2rem}${s} .nav{gap:.8rem}${s} .colophon{margin-top:2rem}}
${s} .dispatchhead{display:grid;grid-template-columns:1.2fr 1fr;gap:3rem;padding:2.5rem 0}
${s} h1{font-family:var(--pica-font-wide,sans-serif);font-size:clamp(3.5rem,7.5vw,7.2rem);white-space:pre-line;max-width:10ch}
${s} .route{border:1px solid ${fg};padding:1.2rem;align-self:start}${s} .route figcaption{display:flex;justify-content:space-between;border-top:1px solid ${muted};padding-top:1rem}
${s} .route svg{height:250px}${s} .route text{font-family:${GRID_FONT};font-size:12px;fill:currentColor}
${s} .intro{max-width:42rem;font-size:1.18rem;margin:1.5rem 0 2rem}
${s} .dispatchbody{display:grid;grid-template-columns:1fr 18rem;gap:4rem;border-top:1px solid ${fg};padding-top:2rem}
${s} .telegram{display:grid;grid-template-columns:7rem 1fr;gap:1.5rem;padding:1.5rem 0;border-bottom:1px solid ${muted}}
${s} .telegram:first-child{padding-top:0}${s} .telegram p{margin-top:.8rem;max-width:55ch}${s} .telegram .stamp{border:1px solid ${muted};padding:.6rem;align-self:start}
${s} .kit{border-left:1px solid ${fg};padding-left:1.5rem}${s} .kit ol{padding-left:1.2rem}${s} .kit li{padding:.6rem 0;font-size:.9rem}
${s} .route path{stroke:currentColor;fill:none;stroke-width:1.5}${s} .route circle{stroke:currentColor;fill:${bg};stroke-width:2}${s} .route .journey{stroke:${accent};stroke-width:3}
@media(max-width:850px){${s} .dispatchhead{grid-template-columns:1fr 1fr;gap:1.5rem}${s} .dispatchbody{grid-template-columns:1fr;gap:2rem}${s} .kit{border-left:0;padding-left:0}}
@media(max-width:600px){${s} .dispatchhead{grid-template-columns:1fr;padding:2rem 0}${s} .route svg{height:200px}${s} .telegram{grid-template-columns:1fr;gap:.8rem}${s} .stamp{justify-self:start}}
`;
}

function fieldDispatchRender(root: HTMLElement, p: FieldDispatchProps, id: string): void {
  root.replaceChildren();
const mast=fieldDispatchNode(root,"header","","mast");fieldDispatchNode(mast,"span",p.publication,"label");fieldDispatchNode(mast,"span","Correspondence from the road","label muted");
const head=fieldDispatchNode(root,"div","","dispatchhead");const words=fieldDispatchNode(head,"div");fieldDispatchNode(words,"p",p.location,"label accent");const title=fieldDispatchNode(words,"h1",p.title);title.id=`${id}-title`;fieldDispatchNode(words,"p",p.introduction,"intro");
const nav=fieldDispatchNode(words,"nav","","nav label");nav.setAttribute("aria-label","Journey stops");p.stops.forEach((stop,i)=>fieldDispatchLink(nav,`${i+1} / ${stop.place}`,`${id}-stop-${i}`));
const figure=fieldDispatchNode(head,"figure","","route");const svg=fieldDispatchMark(figure,"svg",{viewBox:"0 0 420 250",role:"img","aria-label":"An original schematic coast route from the ferry to the headland"});
fieldDispatchMark(svg,"path",{d:"M0 180 Q75 140 140 163 T250 130 T420 50"});fieldDispatchMark(svg,"path",{d:"M0 192 Q75 152 140 175 T250 142 T420 62","stroke-dasharray":"2 5"});fieldDispatchMark(svg,"path",{d:"M50 155 L146 110 L247 111 L350 62",class:"journey"});
[[50,155],[146,110],[350,62]].forEach(([x,y],i)=>{fieldDispatchMark(svg,"circle",{cx:String(x),cy:String(y),r:"6"});const t=fieldDispatchMark(svg,"text",{x:String((x??0)+10),y:String((y??0)-12)});t.textContent=String(i+1).padStart(2,"0");});
const sea=fieldDispatchMark(svg,"text",{x:"280",y:"208"});sea.textContent="NORTH SEA";const caption=fieldDispatchNode(figure,"figcaption");fieldDispatchNode(caption,"span","Route / 86 km","label");fieldDispatchNode(caption,"span","Schematic, not navigation","label muted");
const body=fieldDispatchNode(root,"div","","dispatchbody");const reports=fieldDispatchNode(body,"section");fieldDispatchNode(reports,"h2","Filed along the way");p.stops.forEach((stop,i)=>{const row=fieldDispatchNode(reports,"article","","telegram");row.id=`${id}-stop-${i}`;fieldDispatchNode(row,"div",stop.date,"label stamp");const copy=fieldDispatchNode(row,"div");fieldDispatchNode(copy,"h3",`${String(i+1).padStart(2,"0")} / ${stop.place}`);fieldDispatchNode(copy,"p",stop.report);});
const kit=fieldDispatchNode(body,"aside","","kit");fieldDispatchNode(kit,"h2","Field notebook");fieldDispatchNode(kit,"p","Notes for following the route","label muted");const list=fieldDispatchNode(kit,"ol");p.packing.forEach(text=>fieldDispatchNode(list,"li",text));const details=fieldDispatchNode(kit,"details");fieldDispatchNode(details,"summary","Weather and access");fieldDispatchNode(details,"p","This is a fictional field dispatch. For a real coastal walk, check the local tide table, ferry schedule and public access notices before setting out.");
const footer=fieldDispatchNode(root,"footer","","colophon");fieldDispatchNode(footer,"span",p.publication,"label");fieldDispatchLink(footer,"Back to the beginning",`${id}-title`).className="label";
}

export const mount: Mount<FieldDispatchProps> = (host, initial = {}) => {
  let props: FieldDispatchProps = { ...defaults, ...initial };
  const attributes = hostAttributes(host);
  const id = nextId("field-dispatch");
  attributes.set("role", "region");
  attributes.set("aria-label", props.publication);
  const style = fieldDispatchNode(host, "style");
  const root = fieldDispatchNode(host, "article");
  root.id = id;
  style.textContent = fieldDispatchRules(`[id="${id}"]`);
  fieldDispatchRender(root, props, id);
  attributes.set("data-pica-ready", "true");
  return {
    update(next) {
      const merged = { ...props, ...next };
      if (sameJson(props, merged)) return;
      props = merged;
      attributes.set("aria-label", props.publication);
      fieldDispatchRender(root, props, id);
    },
    destroy() {
      root.remove();
      style.remove();
      attributes.restore();
    },
  };
};

// registry/sections/field-dispatch/index.tsx
export type FieldDispatchComponentProps = Partial<FieldDispatchProps> & WrapperProps;

/** A travel dispatch with an original route diagram, dated telegrams and a field notebook. */
export function FieldDispatch({ className, style, palette, ...props }: FieldDispatchComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", ...paletteStyle(palette), ...style }} />;
}
```

## HTML, CSS, JS

```html
<!doctype html>
<!--
  Pica · Field Dispatch · field-dispatch
  MIT + Commons Clause · https://github.com/rishabbalak/picagram/blob/main/LICENSE.md
  Docs and credits: https://github.com/rishabbalak/picagram
-->
<html lang="en" data-stage="flow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>Field Dispatch · Pica</title>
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
var PicaFieldDispatch = (() => {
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

  // registry/sections/field-dispatch/core.ts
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

  // lib/font.ts
  var GRID_FONT = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';

  // registry/sections/field-dispatch/core.ts
  var defaults = {
    "publication": "Field Dispatch / No. 024",
    "title": "A road follows\nthe water",
    "location": "North Coast / 54° N",
    "introduction": "Four days along a coastal road, collecting the things that a timetable cannot tell you. Filed from the last working harbour before the headland.",
    "stops": [
      {
        "place": "Old ferry landing",
        "date": "08 Oct / 06:40",
        "report": "The ferry leaves before the town wakes. On the quay, crates are arranged by destination rather than weight. We follow the coast east, keeping the water on our left."
      },
      {
        "place": "Salt meadow",
        "date": "09 Oct / 12:15",
        "report": "The road narrows to a track beside the reeds. A retired surveyor shows us where the winter sea reaches. Every fence post carries a different high-water mark."
      },
      {
        "place": "Keeper’s house",
        "date": "10 Oct / 17:20",
        "report": "At the headland, the light comes on while there is still daylight. The keeper describes fog by its sound: first the bell, then the engine, then nothing at all."
      }
    ],
    "packing": [
      "A paper map with the ferry times written in the margin.",
      "Waterproof notebook, pencil, and a spare pair of dry socks.",
      "Ask at the harbour office before entering a working quay."
    ]
  };
  function fieldDispatchNode(parent, tag, text = "", className = "") {
    const element = document.createElement(tag);
    element.setAttribute("data-pica", "");
    element.className = className;
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  }
  function fieldDispatchLink(parent, text, id) {
    const a = fieldDispatchNode(parent, "a", text);
    a.href = `#${id}`;
    return a;
  }
  function fieldDispatchMark(parent, tag, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    node.setAttribute("data-pica", "");
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }
  function fieldDispatchRules(s) {
    const fg = cssVar("fg");
    const bg = cssVar("bg");
    const accent = cssVar("accent");
    const muted = cssVar("muted");
    return `
${s}{box-sizing:border-box;background:${bg};color:${fg};padding:clamp(1.2rem,4vw,3.6rem);max-width:1440px;margin:auto;line-height:1.65;overflow-wrap:anywhere}
${s} *{box-sizing:border-box;min-width:0}
${s} h1,${s} h2,${s} h3,${s} p,${s} figure,${s} blockquote{margin:0}
${s} h1{font-weight:500;line-height:1.02;letter-spacing:-.045em}
${s} h2{font-weight:500;line-height:1.18;letter-spacing:-.025em;font-size:clamp(1.5rem,2.5vw,2.2rem)}
${s} h3{font-size:1.1rem;font-weight:600;line-height:1.4}
${s} .label{font-family:${GRID_FONT};font-size:.7rem;line-height:1.6;letter-spacing:.08em;text-transform:uppercase}
${s} .muted{color:${muted}}
${s} a{color:inherit;text-decoration:underline;text-underline-offset:.25em}
${s} a:focus-visible,${s} summary:focus-visible{outline:2px solid ${accent};outline-offset:4px}
${s} .mast{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;border-bottom:1px solid ${fg};padding-bottom:1rem}
${s} .nav{display:flex;gap:1.4rem;flex-wrap:wrap}
${s} .nav a{text-decoration:none}
${s} .rule{border-top:1px solid ${muted}}
${s} .colophon{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:3rem;padding-top:1rem;border-top:1px solid ${fg}}
${s} details{padding:1rem 0;border-top:1px solid ${muted}}
${s} summary{cursor:pointer;font-family:${GRID_FONT};font-size:.75rem;line-height:1.5}
${s} details p{padding-top:1rem;max-width:65ch}
${s} svg{display:block;width:100%;height:auto;color:${fg}}
${s} .accent{color:color-mix(in srgb, ${fg} 40%, ${accent})}
@media(max-width:600px){${s}{padding:1.2rem}${s} .nav{gap:.8rem}${s} .colophon{margin-top:2rem}}
${s} .dispatchhead{display:grid;grid-template-columns:1.2fr 1fr;gap:3rem;padding:2.5rem 0}
${s} h1{font-family:var(--pica-font-wide,sans-serif);font-size:clamp(3.5rem,7.5vw,7.2rem);white-space:pre-line;max-width:10ch}
${s} .route{border:1px solid ${fg};padding:1.2rem;align-self:start}${s} .route figcaption{display:flex;justify-content:space-between;border-top:1px solid ${muted};padding-top:1rem}
${s} .route svg{height:250px}${s} .route text{font-family:${GRID_FONT};font-size:12px;fill:currentColor}
${s} .intro{max-width:42rem;font-size:1.18rem;margin:1.5rem 0 2rem}
${s} .dispatchbody{display:grid;grid-template-columns:1fr 18rem;gap:4rem;border-top:1px solid ${fg};padding-top:2rem}
${s} .telegram{display:grid;grid-template-columns:7rem 1fr;gap:1.5rem;padding:1.5rem 0;border-bottom:1px solid ${muted}}
${s} .telegram:first-child{padding-top:0}${s} .telegram p{margin-top:.8rem;max-width:55ch}${s} .telegram .stamp{border:1px solid ${muted};padding:.6rem;align-self:start}
${s} .kit{border-left:1px solid ${fg};padding-left:1.5rem}${s} .kit ol{padding-left:1.2rem}${s} .kit li{padding:.6rem 0;font-size:.9rem}
${s} .route path{stroke:currentColor;fill:none;stroke-width:1.5}${s} .route circle{stroke:currentColor;fill:${bg};stroke-width:2}${s} .route .journey{stroke:${accent};stroke-width:3}
@media(max-width:850px){${s} .dispatchhead{grid-template-columns:1fr 1fr;gap:1.5rem}${s} .dispatchbody{grid-template-columns:1fr;gap:2rem}${s} .kit{border-left:0;padding-left:0}}
@media(max-width:600px){${s} .dispatchhead{grid-template-columns:1fr;padding:2rem 0}${s} .route svg{height:200px}${s} .telegram{grid-template-columns:1fr;gap:.8rem}${s} .stamp{justify-self:start}}
`;
  }
  function fieldDispatchRender(root, p, id) {
    root.replaceChildren();
    const mast = fieldDispatchNode(root, "header", "", "mast");
    fieldDispatchNode(mast, "span", p.publication, "label");
    fieldDispatchNode(mast, "span", "Correspondence from the road", "label muted");
    const head = fieldDispatchNode(root, "div", "", "dispatchhead");
    const words = fieldDispatchNode(head, "div");
    fieldDispatchNode(words, "p", p.location, "label accent");
    const title = fieldDispatchNode(words, "h1", p.title);
    title.id = `${id}-title`;
    fieldDispatchNode(words, "p", p.introduction, "intro");
    const nav = fieldDispatchNode(words, "nav", "", "nav label");
    nav.setAttribute("aria-label", "Journey stops");
    p.stops.forEach((stop, i) => fieldDispatchLink(nav, `${i + 1} / ${stop.place}`, `${id}-stop-${i}`));
    const figure = fieldDispatchNode(head, "figure", "", "route");
    const svg = fieldDispatchMark(figure, "svg", { viewBox: "0 0 420 250", role: "img", "aria-label": "An original schematic coast route from the ferry to the headland" });
    fieldDispatchMark(svg, "path", { d: "M0 180 Q75 140 140 163 T250 130 T420 50" });
    fieldDispatchMark(svg, "path", { d: "M0 192 Q75 152 140 175 T250 142 T420 62", "stroke-dasharray": "2 5" });
    fieldDispatchMark(svg, "path", { d: "M50 155 L146 110 L247 111 L350 62", class: "journey" });
    [[50, 155], [146, 110], [350, 62]].forEach(([x, y], i) => {
      fieldDispatchMark(svg, "circle", { cx: String(x), cy: String(y), r: "6" });
      const t = fieldDispatchMark(svg, "text", { x: String((x ?? 0) + 10), y: String((y ?? 0) - 12) });
      t.textContent = String(i + 1).padStart(2, "0");
    });
    const sea = fieldDispatchMark(svg, "text", { x: "280", y: "208" });
    sea.textContent = "NORTH SEA";
    const caption = fieldDispatchNode(figure, "figcaption");
    fieldDispatchNode(caption, "span", "Route / 86 km", "label");
    fieldDispatchNode(caption, "span", "Schematic, not navigation", "label muted");
    const body = fieldDispatchNode(root, "div", "", "dispatchbody");
    const reports = fieldDispatchNode(body, "section");
    fieldDispatchNode(reports, "h2", "Filed along the way");
    p.stops.forEach((stop, i) => {
      const row = fieldDispatchNode(reports, "article", "", "telegram");
      row.id = `${id}-stop-${i}`;
      fieldDispatchNode(row, "div", stop.date, "label stamp");
      const copy = fieldDispatchNode(row, "div");
      fieldDispatchNode(copy, "h3", `${String(i + 1).padStart(2, "0")} / ${stop.place}`);
      fieldDispatchNode(copy, "p", stop.report);
    });
    const kit = fieldDispatchNode(body, "aside", "", "kit");
    fieldDispatchNode(kit, "h2", "Field notebook");
    fieldDispatchNode(kit, "p", "Notes for following the route", "label muted");
    const list = fieldDispatchNode(kit, "ol");
    p.packing.forEach((text) => fieldDispatchNode(list, "li", text));
    const details = fieldDispatchNode(kit, "details");
    fieldDispatchNode(details, "summary", "Weather and access");
    fieldDispatchNode(details, "p", "This is a fictional field dispatch. For a real coastal walk, check the local tide table, ferry schedule and public access notices before setting out.");
    const footer = fieldDispatchNode(root, "footer", "", "colophon");
    fieldDispatchNode(footer, "span", p.publication, "label");
    fieldDispatchLink(footer, "Back to the beginning", `${id}-title`).className = "label";
  }
  var mount = (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    const attributes = hostAttributes(host);
    const id = nextId("field-dispatch");
    attributes.set("role", "region");
    attributes.set("aria-label", props.publication);
    const style = fieldDispatchNode(host, "style");
    const root = fieldDispatchNode(host, "article");
    root.id = id;
    style.textContent = fieldDispatchRules(`[id="${id}"]`);
    fieldDispatchRender(root, props, id);
    attributes.set("data-pica-ready", "true");
    return {
      update(next) {
        const merged = { ...props, ...next };
        if (sameJson(props, merged)) return;
        props = merged;
        attributes.set("aria-label", props.publication);
        fieldDispatchRender(root, props, id);
      },
      destroy() {
        root.remove();
        style.remove();
        attributes.restore();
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
  var instance = PicaFieldDispatch.mount(host, take(initial));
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
