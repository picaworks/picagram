import { mountPrintedPage, printedPart, printedLines } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface MarketTallyProps {
  /** Ledger title. */
  heading: string;
  /** Item and count per line. */
  items: string;
  /** Ledger note. */
  unit: string;
  /** Arrangement of the printed piece. */
  layout: "book" | "receipt" | "board";
}

export const defaults: MarketTallyProps = {
  heading: "Saturday landing",
  items: "Crab pots / 12\nSalmon crates / 7\nIce sacks / 15\nCoiled lines / 4",
  unit: "Counts at the fish pier",
  layout: "book",
};

const rules = `
& { font-family:var(--print-mono); width:min(90%,39rem); }
& h2 { font:650 clamp(1.9rem,5.6cqi,3.8rem)/1.05 var(--print-mono); letter-spacing:-.065em; margin:0 0 .3rem; }
& header { border-bottom:3px solid; padding-bottom:1rem; }
& header p { font-size:.9rem; }
& dl div { padding:.65rem 0; border-bottom:1px solid; display:grid; grid-template-columns:minmax(6rem,1.2fr) minmax(5rem,1fr) minmax(3ch,auto); gap:.65rem; align-items:center; }
& dt { font-size:clamp(1rem,2cqi,1.27rem); }
& [data-part=marks] { display:flex; flex-wrap:wrap; align-items:center; gap:.25em; }
& i { display:inline-block; font:600 .9rem/1 var(--print-mono); letter-spacing:-.15em; border-block-end:2px solid var(--print-mark); padding:.12rem .22rem; }
& [data-part=count] { text-align:right; font-variant-numeric:tabular-nums; }
&[data-layout=receipt] { max-width:23rem; } &[data-layout=receipt] dl div { grid-template-columns:1fr auto; }
&[data-layout=receipt] [data-part=marks] { grid-row:2; }
&[data-layout=receipt] [data-part=count] { grid-column:2; grid-row:1 / 3; }
&[data-layout=board] { border-top:.55rem solid var(--print-mark); padding-top:1rem; }
&[data-layout=board] dt { font-weight:bold; }
`;

export const mount: Mount<MarketTallyProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const head = printedPart("header", "heading");
  head.append(printedPart("h2", "title", props.heading), printedPart("p", "note", props.unit));
  const list = printedPart("dl", "ledger");
  for (const line of printedLines(props.items)) {
    const split = line.lastIndexOf("/");
    const label = split < 0 ? line : line.slice(0, split).trim();
    const value = split < 0 ? "" : line.slice(split + 1).trim();
    const count = /^\d+$/.test(value) ? Math.min(50, Number(value)) : 0;
    const row = printedPart("div", "row");
    const marks = printedPart("dd", "marks");
    marks.setAttribute("aria-hidden", "true");
    for (let i = 0; i < count; i += 5) {
      const group = Math.min(5, count - i);
      marks.append(printedPart("i", "group", group === 5 ? "||||/" : "|".repeat(group)));
    }
    if (Number(value) > 50) marks.append("+");
    row.append(printedPart("dt", "item", label), marks, printedPart("dd", "count", value));
    list.append(row);
  }
  page.append(head, list);
});
