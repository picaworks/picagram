import { mountPrintedPage, printedPart } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface PrintersColophonProps {
  /** Press name. */
  imprint: string;
  /** Edition. */
  edition: string;
  /** Production notes. */
  credits: string;
  /** Printer’s mark. */
  mark: string;
  /** Arrangement of the printed piece. */
  layout: "seal" | "margin" | "foot";
}

export const defaults: PrintersColophonProps = {
  imprint: "Low Water Press",
  edition: "First impression",
  credits: "Set beside the turning basin.\nPrinted on the last clear day of October.",
  mark: " >< \n/  \\\n\\  /\n >< ",
  layout: "seal",
};

const rules = `
& { max-width:34rem; text-align:center; }
& pre { color:currentColor; display:inline-block; box-sizing:border-box; min-width:0; border-block:2px solid var(--print-mark); padding:.35em .55em; font:700 1.15rem/.94 var(--print-mono); max-width:100%; overflow:auto; }
& h2 { font:500 clamp(2rem,5.2cqi,3.75rem)/1.09 Georgia,serif; margin:.6rem 0 .25rem; letter-spacing:-.035em; }
& [data-part=edition] { font:500 .83rem/1.3 var(--print-mono); text-transform:uppercase; letter-spacing:.08em; }
& [data-part=credits] { margin:.8rem 0 0; font:italic 1.1rem/1.5 Georgia,serif; white-space:pre-line; }
&[data-layout=margin] { display:grid; grid-template-columns:fit-content(32%) minmax(0,1fr); align-items:center; gap:1.4rem; text-align:left; }
&[data-layout=foot] { text-align:left; border-top:1px solid; padding-top:1rem; display:flex; flex-direction:column; align-items:flex-start; }
&[data-layout=foot] pre { order:2; margin:1rem 0 0; }
`;

export const mount: Mount<PrintersColophonProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const mark = printedPart("pre", "mark", props.mark);
  mark.setAttribute("aria-hidden", "true");
  const credit = printedPart("div", "imprint");
  credit.append(printedPart("h2", "press", props.imprint), printedPart("p", "edition", props.edition), printedPart("p", "credits", props.credits));
  page.append(mark, credit);
});
