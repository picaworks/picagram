import { createCanvas } from "../../../lib/canvas";
import { emitter } from "../../../lib/events";
import { GRID_FONT } from "../../../lib/font";
import { hostAttributes, nextId, scope } from "../../../lib/host";
import { sameJson } from "../../../lib/json";
import { cssOn, cssVar, watchPalette } from "../../../lib/palette";
import { fitRect } from "../../../lib/sample";
import { loadSource, type Source } from "../../../lib/source";
import type { Mount } from "../../../lib/types";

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
