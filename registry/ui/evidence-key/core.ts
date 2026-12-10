import { GRID_FONT } from "../../../lib/font";
import { hostAttributes, scope } from "../../../lib/host";
import { cssVar } from "../../../lib/palette";
import type { Mount } from "../../../lib/types";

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
