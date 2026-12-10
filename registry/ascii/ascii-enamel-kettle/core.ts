import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiEnamelKettleProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiEnamelKettleProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiEnamelKettleProps> = mountPrintStudy(defaults, {
  subjectLabel: "A wide enamel kettle has a bowed handle and a rising spout.",
  detailLabel: "A fitted lid and its knob sit in profile.",
  subject: String.raw`             _.------._
           .'   ____   '.
          /   .'    '.   \
          |  |        |  |
       _  |  |   __   |  |
      / \ |__|.-(__)-.|__|
      \  \  .'------'.  \
       \  \/          \  \
        \                |
         |               |
          \             /
           '._       _.'
              '-----'`,
  detail: String.raw`             .----.
            (      )
             '.__.'
               ||
        _..----''----.._
    _.-'                '-._
 --(________________________)--`,
});
