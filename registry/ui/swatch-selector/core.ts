import { emitter } from "../../../lib/events";
import { GRID_FONT } from "../../../lib/font";
import { hostAttributes, nextId, scope } from "../../../lib/host";
import { sameJson } from "../../../lib/json";
import { cssVar } from "../../../lib/palette";
import type { Mount } from "../../../lib/types";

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
