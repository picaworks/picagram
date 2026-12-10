import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiFoldingRulerProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiFoldingRulerProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiFoldingRulerProps> = mountPrintStudy(defaults, {
  subjectLabel: "Three wooden ruler leaves open into a zigzag around two brass pivots.",
  detailLabel: "A hinge stud joins two scales marked in opposing directions.",
  subject: String.raw`                  ____________________
                 /o|:|:|:|:|:|:|:|:|o/
                /--'---------------'/
              .'  .'
            .'  .'
          .'  .'
        .'  .'
      .'  .'
    .'  .'
   /o__/_________________________
  /o |:|:|:|:|:|:|:|:|:|:|:|:| o/
 /_____________________________/`,
  detail: String.raw`   .----------------------.
   | | . | . | . |   _    |
   |                (o)   |
   '--------.         .---'
       _..-'   ___..-'
   _.-'  .  .-'
  /   |  .-'
  '---.-'`,
});
