import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiChamberedNautilusProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiChamberedNautilusProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiChamberedNautilusProps> = mountPrintStudy(defaults, {
  subjectLabel: "A nautilus shell opens into a broad, fluted lip.",
  detailLabel: "Radial walls divide a cross section into three chambers.",
  subject: String.raw`             __..------..__
         _.-'  /  |   \    '-.
       .'  /  /  _|_   \  \   '.
      /  /  .-''     ''-.  \    \
     /  / .'    __.._    '.  |   |
    |  | /    .'  _  '.    | |    \
    |  ||    (   (_).-'    | |     |
     \  \\    '.__     _.-' /     /
      '. '._      ''--'   .'     /
        '-._'--..____..--'    _.'
            '--._________.---'`,
  detail: String.raw`       _.---.--------.._
    .-'      \          '.
  .'    \     \        _.-'
 /       \     \  _..-'
|         |  _.-''
 \        .-'
  '.___.-'`,
});
