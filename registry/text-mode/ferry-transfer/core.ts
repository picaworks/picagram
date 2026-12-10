import { mountPrintedPage, printedPart } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface FerryTransferProps {
  /** Service name. */
  line: string;
  /** Crossing. */
  route: string;
  /** Departure time. */
  sailing: string;
  /** Validity note. */
  valid: string;
  /** Arrangement of the printed piece. */
  layout: "stub" | "stack" | "strip";
}

export const defaults: FerryTransferProps = {
  line: "Sound Passage",
  route: "Pier 52\nWinslow",
  sailing: "08:40",
  valid: "Foot passenger / one crossing",
  layout: "stub",
};

const rules = `
& { font-family:var(--print-mono); border-block:3px solid currentColor; }
& header { display:flex; align-items:center; gap:.9rem; padding:.8rem .25rem; border-bottom:1px solid currentColor; letter-spacing:.12em; text-transform:uppercase; font-size:.85rem; }
& header::before { content:""; display:block; height:.72rem; width:2.1rem; background:var(--print-mark); }
& [data-part=body] { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(0,1fr); }
& h2 { white-space:pre-line; font-family:inherit; font-weight:650; font-size:clamp(1.65rem,5cqi,4.2rem); line-height:1.03; padding:1.15rem .55rem 1.2rem 0; letter-spacing:-.055em; }
& [data-part=stub] { border-inline-start:2px dashed currentColor; display:grid; align-content:center; gap:.5rem; padding:1rem max(4%,.5rem); }
& strong { font-size:clamp(1.35rem,4.2cqi,3.35rem); letter-spacing:-.08em; }
& small { font-size:.85rem; }
&[data-layout=stack] { max-width:26rem; }
&[data-layout=stack] [data-part=body] { grid-template-columns:1fr; }
&[data-layout=stack] [data-part=stub] { border:0; border-top:2px dashed; padding-inline:0; }
&[data-layout=strip] { border-block:6px double; }
&[data-layout=strip] [data-part=stub] { border-inline-start:0; text-align:right; }
`;

export const mount: Mount<FerryTransferProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const body = printedPart("div", "body");
  const stub = printedPart("div", "stub");
  stub.append(printedPart("strong", "sailing", props.sailing), printedPart("small", "valid", props.valid));
  body.append(printedPart("h2", "route", props.route), stub);
  page.append(printedPart("header", "line", props.line), body);
});
