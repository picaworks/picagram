import { mountPrintedPage, printedPart, printedLines } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface WeatherWireProps {
  /** Station name. */
  station: string;
  /** Headline observation. */
  reading: string;
  /** Readings with units. */
  conditions: string;
  /** Observation time. */
  issued: string;
  /** Arrangement of the printed piece. */
  layout: "wire" | "mast" | "dispatch";
}

export const defaults: WeatherWireProps = {
  station: "West Point",
  reading: "Fog lifting",
  conditions: "Wind / SW 08 kt\nVisibility / 2.5 nm\nPressure / 1017 hPa",
  issued: "07:15 PST",
  layout: "wire",
};

const rules = `
& { border-top:6px solid var(--print-mark); padding-top:.75rem; }
& header { display:flex; justify-content:space-between; gap:.6rem; font:600 .87rem/1.3 var(--print-mono); text-transform:uppercase; letter-spacing:.08em; }
& h2 { font-size:clamp(2.8rem,8.4cqi,7rem); font-weight:600; letter-spacing:-.075em; line-height:1.04; margin:1.2rem 0 1.4rem; }
& dl { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr)); gap:.8rem; }
& dl div { border-top:1px solid; padding-top:.6rem; }
& dt { font:500 .83rem/1.4 var(--print-mono); }
& dd { font:650 clamp(1rem,2.3cqi,1.6rem)/1.3 var(--print-mono); }
&[data-layout=mast] { max-width:28rem; border:0; border-inline-start:.5rem solid var(--print-mark); padding:0 0 0 1.25rem; }
&[data-layout=mast] dl { grid-template-columns:1fr; }
&[data-layout=mast] dl div { display:flex; justify-content:space-between; gap:1rem; }
@container (min-width:500px) { &[data-layout=dispatch] section { display:grid; grid-template-columns:1.6fr 1fr; align-items:center; gap:1.5rem; } &[data-layout=dispatch] dl { grid-template-columns:1fr; padding-top:1rem; } }
@container (max-width:499px) {
  &[data-layout=dispatch] h2 { font:italic 500 clamp(2.6rem,11cqi,3.5rem)/1.05 Georgia,serif; letter-spacing:-.045em; }
  &[data-layout=dispatch] dl { grid-template-columns:1fr; gap:.4rem; }
  &[data-layout=dispatch] dl div { display:grid; grid-template-columns:1fr 1fr; align-items:baseline; gap:.6rem; }
  &[data-layout=dispatch] dd { text-align:right; }
}
`;

export const mount: Mount<WeatherWireProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const head = printedPart("header", "station");
  head.append(printedPart("span", "name", props.station), printedPart("span", "issued", props.issued));
  const list = printedPart("dl", "conditions");
  for (const line of printedLines(props.conditions)) {
    const [term, ...values] = line.split("/");
    const row = printedPart("div", "reading");
    row.append(printedPart("dt", "term", term?.trim()), printedPart("dd", "value", values.join("/").trim()));
    list.append(row);
  }
  const report = printedPart("section", "report");
  report.append(printedPart("h2", "headline", props.reading), list);
  page.append(head, report);
});
