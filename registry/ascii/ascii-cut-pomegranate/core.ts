import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiCutPomegranateProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiCutPomegranateProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiCutPomegranateProps> = mountPrintStudy(defaults, {
  subjectLabel: "A crowned pomegranate sits open with five pockets of seeds.",
  detailLabel: "Thin membranes divide the seeds in one cut wedge.",
  subject: String.raw`              \  |  /
           _..-\_|_/-.._
        .-'     ___     '-.
      .'   .--./   \_.-.   '.
     /   .'o oo\ o o/ oo'.   \
    |   ( oo oo |o /o o o )   |
    |    '._o_./.-.\_oo_.'    |
    |    .--. (   ) .---.     |
     \  (o ooo 'Y' oo  oo)   /
      '. \ oo /   \ o o /  .'
        '-.__'-----'__..-'
             '-----'`,
  detail: String.raw`  __..-------------.._
 /    __    ___    __ \
|   .'o '. / o \ .'o '.|
|  (o  o )|o  o|( o o )|
 \  '---'  '---' '---' /
  '._       |       _.'
     '----._|_.----'`,
});
