import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiBellowsCameraProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiBellowsCameraProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiBellowsCameraProps> = mountPrintStudy(defaults, {
  subjectLabel: "A folding field camera stands on a tripod with its bellows extended.",
  detailLabel: "An aperture ring sits inside the front standard.",
  subject: String.raw`  .---.       ______________
  |   |\     /\/\/\/\/\/\/\| __
  |   | \___/ / / / / / / /||  |
  |   | /   \ \ \ \ \ \ \ \|| ( )
  |___|/     \/\/\/\/\/\/\/||__|
  '---'=======.==.=========|__|
              |__|
               ||
              /||\
             / || \
            /  ||  \
          _/   ||   \_`,
  detail: String.raw`     +----------------+
     |    .------.    |
     |  .'  _/\_  '.  |
     | /  _/    \_  \ |
     | |  \      /  | |
     | \   \/__\/   / |
     |  '.        .'  |
     |    '------'    |
     +----------------+`,
});
