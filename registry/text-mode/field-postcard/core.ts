import { mountPrintedPage, printedPart } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface FieldPostcardProps {
  /** Postmark. */
  place: string;
  /** Message. */
  message: string;
  /** Address. */
  address: string;
  /** Arrangement of the printed piece. */
  layout: "airmail" | "letter" | "corner";
}

export const defaults: FieldPostcardProps = {
  place: "South Jetty",
  message: "The wind moved the dunes again. We followed yesterday’s fence until it disappeared under the sand.\n\nBack on the evening boat,\nM.",
  address: "E. Mora\n14 Basin Road\nNorth Reach",
  layout: "airmail",
};

const rules = `
& { border:1px solid currentColor; padding:clamp(1rem,4cqi,2.5rem); display:grid; gap:1.5rem; font-family:Georgia,serif; }
& header { display:flex; justify-content:space-between; align-items:center; gap:1rem; border-bottom:1px solid; padding-bottom:.85rem; }
& h2 { font:italic 500 clamp(2rem,4.8cqi,4rem)/1 Georgia,serif; }
& pre { flex:none; font:600 .83rem/1 var(--print-mono); outline:2px dotted var(--print-mark); outline-offset:4px; }
& section { display:grid; grid-template-columns:1.35fr 1fr; gap:1.3rem; }
& p { white-space:pre-line; font-size:clamp(1.05rem,2.1cqi,1.45rem); }
& address { align-self:center; border-inline-start:1px solid; padding-inline-start:1rem; line-height:1.9; white-space:pre-line; font:500 .95rem/1.9 var(--print-mono); }
&[data-layout=letter] section { grid-template-columns:1fr; }
&[data-layout=letter] address { border:0; border-top:1px solid; padding:.7rem 0 0; }
&[data-layout=corner] header { order:2; border:0; border-top:1px solid; padding:1rem 0 0; }
@container (max-width:460px) { & section { grid-template-columns:1fr; } & address { padding-inline-start:.75rem; } }
`;

export const mount: Mount<FieldPostcardProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const head = printedPart("header", "postmark");
  const stamp = printedPart("pre", "stamp", "  /|  \n /_|  \n~~~~~~");
  stamp.setAttribute("aria-hidden", "true");
  head.append(printedPart("h2", "place", props.place), stamp);
  const sides = printedPart("section", "sides");
  sides.append(printedPart("p", "message", props.message), printedPart("address", "address", props.address));
  page.append(head, sides);
});
