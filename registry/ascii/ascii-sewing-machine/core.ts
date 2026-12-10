import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiSewingMachineProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiSewingMachineProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiSewingMachineProps> = mountPrintStudy(defaults, {
  subjectLabel: "A cast iron sewing machine spans a needle plate and a large handwheel.",
  detailLabel: "A second study follows the thread down to the foot.",
  subject: String.raw`                    _|_       .---.
       __..--------'   '---..(  o  )
     .'   _____...---.       |'---'
    /  .-'            \      |
   |  /                |     |
   |__|                |     |
    ||                 |     |
    ||                 /     |
   _||_             .-'      '.
 ____'____________.'___________'._
(_________________________________)`,
  detail: String.raw`         |  ||   /
         |  ||  /
         |  || /
         |  ||/
          \ ||
       ___| || _
     .'  _| ||' )
 ---(__.'---'--'----------
      -  -  -  -  -  -`,
});
