import { mountPrintedPage, printedPart, printedLines } from "../../../lib/printed-page";
import type { Mount } from "../../../lib/types";

export interface KitchenRecipeSlipProps {
  /** Dish name. */
  dish: string;
  /** Yield. */
  yieldNote: string;
  /** Ingredients. */
  ingredients: string;
  /** Steps. */
  method: string;
  /** Arrangement of the printed piece. */
  layout: "counter" | "book" | "slip";
}

export const defaults: KitchenRecipeSlipProps = {
  dish: "Pear & rye toast",
  yieldNote: "Two slices",
  ingredients: "1 firm pear\n2 slices rye bread\n1 spoon salted butter\nA pinch of cracked pepper",
  method: "Cut the pear into thin fans.\nToast the rye and butter it while warm.\nLay the fruit across the toast and finish with pepper.",
  layout: "counter",
};

const rules = `
& { font-family:Georgia,serif; }
& header { display:grid; border-block:3px double; padding-block:.75rem; gap:.2rem; }
& header span { font:600 .8rem/1.5 var(--print-mono); letter-spacing:.08em; text-transform:uppercase; }
& h2 { font:500 clamp(2.2rem,6.3cqi,5rem)/1.05 Georgia,serif; letter-spacing:-.04em; }
& section { display:grid; grid-template-columns:1fr 1.6fr; gap:clamp(1rem,4cqi,3rem); padding-block:1.3rem; }
& ul,& ol { padding-inline-start:1.4rem; }
& li { padding-block:.22rem; font-size:clamp(1rem,1.9cqi,1.2rem); }
& ul { border-inline-start:4px solid var(--print-mark); list-style:none; padding-inline-start:.8rem; align-self:start; }
& ol li::marker { font-family:var(--print-mono); }
&[data-layout=book] header { border:0; } &[data-layout=book] section { grid-template-columns:1fr; }
&[data-layout=slip] { max-width:26rem; } &[data-layout=slip] section { grid-template-columns:1fr; }
&[data-layout=slip] header { display:flex; align-items:flex-start; justify-content:space-between; gap:.75rem; }
@container (max-width:450px) { & section { grid-template-columns:1fr; } }
`;

export const mount: Mount<KitchenRecipeSlipProps> = mountPrintedPage(defaults, rules, (page, props) => {
  const head = printedPart("header", "heading");
  head.append(printedPart("h2", "dish", props.dish), printedPart("span", "yield", props.yieldNote));
  const lists = printedPart("section", "recipe");
  const supplies = printedPart("ul", "ingredients");
  supplies.setAttribute("aria-label", "Ingredients");
  const steps = printedPart("ol", "method");
  steps.setAttribute("aria-label", "Method");
  for (const line of printedLines(props.ingredients)) supplies.append(printedPart("li", "ingredient", line));
  for (const line of printedLines(props.method)) steps.append(printedPart("li", "step", line));
  lists.append(supplies, steps);
  page.append(head, lists);
});
