import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiPineConeProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiPineConeProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiPineConeProps> = mountPrintStudy(defaults, {
  subjectLabel: "A pine cone hangs point down from a short woody stem.",
  detailLabel: "Three overlapping scales reveal their notched tips.",
  subject: String.raw`              _..-'
           .-(_/
         .'\/\/ '.
       .'/\__/\__/'.
      /__\/  \/  \__\
     |  /\__/\__/\  |
     |_/  \/  \/  \_|
     | \__/\__/\__/ |
      \/  \/  \/  \/
       \__/\__/\__/
        \  \/  \ /
         '._\_/.'
            \/`,
  detail: String.raw`     ___        ___
  .-'   '-.  .-'   '-.
 /    /    \/    /    \
 \   / _.-' '\  / _.-'
  '-.-'    __.-.-'
      \   /   /
       '._\_.'`,
});
