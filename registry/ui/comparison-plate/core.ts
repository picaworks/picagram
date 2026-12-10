import { emitter } from "../../../lib/events";
import { GRID_FONT } from "../../../lib/font";
import { hostAttributes, nextId, scope } from "../../../lib/host";
import { cssVar } from "../../../lib/palette";
import type { Mount } from "../../../lib/types";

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
