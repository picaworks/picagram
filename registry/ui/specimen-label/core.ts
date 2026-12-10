import { GRID_FONT } from "../../../lib/font";
import { hostAttributes, scope } from "../../../lib/host";
import { cssVar } from "../../../lib/palette";
import type { Mount } from "../../../lib/types";

export interface SpecimenLabelProps {
  /** Primary name of the object, image or figure. */
  title: string;
  /** Collection, maker or credit line, if one is available. */
  source: string;
  /** Short notes that appear beneath the label. */
  notes: string;
  /** Optional accession or figure identifier. */
  identifier: string;
  /** Arrangement of the title, identifier and supporting text. */
  layout: "museum" | "credit" | "lab";
}

export const defaults: SpecimenLabelProps = {
  title: "Pressed alder leaf",
  source: "Forest floor collection",
  notes: "Collected after the first autumn rain.",
  identifier: "F.024",
  layout: "museum",
};

function specimenLabelRules(selector: string): string {
  const label = `${selector} > [data-specimen-label]`;
  const fg = cssVar("fg");
  const muted = cssVar("muted");
  const accent = cssVar("accent");
  return [
    `${label}{display:grid;box-sizing:border-box;width:100%;max-width:46ch;grid-template-columns:minmax(0,1fr);gap:0.5em;color:${fg};min-width:0;overflow-wrap:anywhere;line-height:1.4}`,
    `${label}[hidden],${label} [hidden]{display:none}`,
    `${label} [data-specimen-title]{display:block;font:inherit;font-size:1.3em;font-weight:650;line-height:1.18}`,
    `${label} p{margin:0}`,
    `${label} cite{font-style:normal;color:${muted}}`,
    `${label} code{font-family:${GRID_FONT};font-size:0.80em;color:${fg};font-weight:550;letter-spacing:0.045em}`,
    `${label} [data-specimen-notes]{color:${muted};font-size:0.95em}`,
    `${label} [data-specimen-meta]{display:flex;flex-wrap:wrap;align-items:baseline;gap:0.28em 0.85em;font-size:0.87em;min-width:0}`,
    `${label}[data-layout=museum]{border-left:2px solid ${accent};padding:0.15em 0 0.18em 0.72em}`,
    `${label}[data-layout=museum] [data-specimen-meta]{order:-1}`,
    `${label}[data-layout=credit]{border-top:2px solid ${accent};padding-top:0.55em;gap:0.30em}`,
    `${label}[data-layout=credit] [data-specimen-title]{font-size:1.05em}`,
    `${label}[data-layout=credit] [data-specimen-meta]{order:1}`,
    `${label}[data-layout=lab]{padding-top:0.34em;gap:0.42em;border-top:1px solid ${muted};border-bottom:1px solid ${muted};padding-bottom:0.55em}`,
    `${label}[data-layout=lab] [data-specimen-meta]{order:-1;justify-content:space-between;gap:0.35em 0.7em;border-bottom:1px solid ${muted};padding-bottom:0.35em}`,
    `${label}[data-layout=lab] [data-specimen-title]{padding-left:0.57em;border-left:2px solid ${accent}}`,
  ].join("\n");
}

function specimenLabelString(value: string): string {
  return typeof value === "string" ? value.trim() : "";
}

export const mount: Mount<SpecimenLabelProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let live = true;
  const attrs = hostAttributes(host);
  const sheet = scope(host);
  sheet.setRules(specimenLabelRules(sheet.selector));

  function node<K extends keyof HTMLElementTagNameMap>(tag: K, field?: string): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    element.setAttribute("data-pica", "");
    if (field) element.setAttribute(`data-specimen-${field}`, "");
    return element;
  }

  const label = node("article", "label");
  const title = node("strong", "title");
  const line = node("p", "meta");
  const identifier = node("code");
  const source = node("cite");
  const notes = node("p", "notes");
  line.append(identifier, source);
  label.append(title, line, notes);
  host.append(label);

  function render(): void {
    label.dataset.layout = props.layout === "credit" || props.layout === "lab" ? props.layout : "museum";
    title.textContent = specimenLabelString(props.title);
    title.hidden = !title.textContent;
    identifier.textContent = specimenLabelString(props.identifier);
    identifier.hidden = !identifier.textContent;
    source.textContent = specimenLabelString(props.source);
    source.hidden = !source.textContent;
    line.hidden = identifier.hidden && source.hidden;
    notes.textContent = specimenLabelString(props.notes);
    notes.hidden = !notes.textContent;
    label.hidden = title.hidden && line.hidden && notes.hidden;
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
      label.remove();
      sheet.destroy();
      attrs.restore();
    },
  };
};
