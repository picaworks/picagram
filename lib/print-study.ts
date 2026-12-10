import { GRID_FONT } from "./font";
import { hostAttributes, scope } from "./host";
import { cssVar } from "./palette";
import type { Mount } from "./types";

/** An original whole-object drawing with a separately drawn study of one detail. */
export interface PrintStudyDrawing {
  subject: string;
  subjectLabel: string;
  detail: string;
  detailLabel: string;
}

interface PrintStudyOptions {
  view: "subject" | "detail" | "pair";
  caption: string;
  label: string;
}

export function mountPrintStudy<P extends PrintStudyOptions>(defaults: P, art: PrintStudyDrawing): Mount<P> {
  return (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    const attrs = hostAttributes(host);
    attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
    const sheet = scope(host);
    const root = sheet.selector;
    const own = root + " > figure[data-pica-print]";
    sheet.setRules(`
      :where(${root}) { container-type:inline-size; display:grid; align-content:safe center; }
      ${own} { width:min(94%,66rem); margin:1rem auto; color:${cssVar("fg")}; }
      ${own} [data-prints] { display:grid; justify-items:center; align-items:center; gap:1rem; }
      ${own} pre { margin:0; font:600 var(--study-size)/1.01 ${GRID_FONT}; white-space:pre; letter-spacing:0; word-spacing:0; text-transform:none; text-align:left; text-indent:0; direction:ltr; font-variant-ligatures:none; }
      ${own} figcaption { margin-block-start:1rem; text-align:center; overflow-wrap:anywhere; font:500 .85rem/1.45 ${GRID_FONT}; }
      @container (min-width:540px) {
        ${own} [data-prints="pair"] { grid-template-columns:1.15fr 1fr; }
        ${own} [data-prints="pair"] pre { font-size:min(var(--study-size),var(--pair-size)); }
      }
    `);
    const figure = document.createElement("figure");
    const prints = document.createElement("div");
    const caption = document.createElement("figcaption");
    for (const node of [figure, prints, caption]) node.setAttribute("data-pica", "");
    figure.setAttribute("aria-hidden", "true");
    figure.setAttribute("data-pica-print", "");
    function print(drawing: string): HTMLPreElement {
      const pre = document.createElement("pre");
      pre.setAttribute("data-pica", "");
      pre.textContent = drawing;
      const width = Math.max(...drawing.split("\n").map(line => line.length));
      pre.style.setProperty("--study-size", `min(2.15rem, ${142 / width}cqi)`);
      pre.style.setProperty("--pair-size", `${61 / width}cqi`);
      return pre;
    }
    const subject = print(art.subject);
    const detail = print(art.detail);
    figure.append(prints, caption);
    host.append(figure);
    attrs.set("role", "img");
    attrs.set("aria-hidden", null);
    function render(): void {
      const view = props.view;
      prints.dataset.prints = view;
      const pair = view === "pair";
      const close = view === "detail";
      prints.replaceChildren(...(pair ? [subject, detail] : [close ? detail : subject]));
      const line = typeof props.caption === "string" ? props.caption.trim() : "";
      caption.textContent = line;
      caption.hidden = !line;
      const description = pair ? `${art.subjectLabel} ${art.detailLabel}` : close ? art.detailLabel : art.subjectLabel;
      const label = (typeof props.label === "string" && props.label.trim()) || description;
      attrs.set("aria-label", [label, line].filter(Boolean).join(" "));
      attrs.set("data-pica-ready", "true");
    }
    let mounted = true;
    render();
    return {
      update(next) {
        if (!mounted) return;
        props = { ...props, ...next };
        render();
      },
      destroy() {
        if (!mounted) return;
        mounted = false;
        figure.remove();
        sheet.destroy();
        attrs.restore();
      },
    };
  };
}
