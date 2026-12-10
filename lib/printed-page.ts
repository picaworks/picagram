import { GRID_FONT } from "./font";
import { hostAttributes, scope } from "./host";
import { cssVar } from "./palette";
import type { Mount } from "./types";

/** A semantic part in a small piece of printed matter. All user copy enters through textContent. */
export function printedPart<K extends keyof HTMLElementTagNameMap>(tag: K, name: string, copy?: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.setAttribute("data-pica", "");
  element.dataset.part = name;
  if (copy !== undefined) element.textContent = copy;
  return element;
}

export function printedLines(value: string): string[] {
  return value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}

/** Provides a local page, type palette and scoped rules shared by the printed matter pieces. */
export function mountPrintedPage<P extends { layout: string }>(
  defaults: P,
  rules: string,
  compose: (page: HTMLElement, props: P) => void,
): Mount<P> {
  return (host, initial = {}) => {
    let props = { ...defaults, ...initial };
    const attrs = hostAttributes(host);
    attrs.set("data-pica-id", host.getAttribute("data-pica-id"));
    const sheet = scope(host);
    const root = sheet.selector;
    const own = root + " > article[data-part=page]";
    const page = printedPart("article", "page");
    host.append(page);
    sheet.setRules(`
      :where(${root}) { display:grid; align-content:safe center; container-type:inline-size; min-width:0; }
      ${own} { box-sizing:border-box; width:min(90%,46rem); min-width:0; margin:clamp(1.4rem,5cqi,4rem) auto;
        color:${cssVar("fg")}; --print-mark:${cssVar("accent")}; --print-mono:${GRID_FONT};
        line-height:1.4; overflow-wrap:anywhere; font-family:inherit; }
      ${own} :is(h2,h3,p,pre,dl,dt,dd,ul,ol,address) { margin:0; }
      ${rules.replaceAll("&", own)}
    `);
    function render(): void {
      page.dataset.layout = props.layout;
      page.replaceChildren();
      compose(page, props);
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
        page.remove();
        sheet.destroy();
        attrs.restore();
      },
    };
  };
}
