import { mountPrintStudy } from "../../../lib/print-study";
import type { Mount } from "../../../lib/types";

export interface AsciiKingfisherPerchProps {
  /** Show the whole subject, its enlarged detail, or both studies. */
  view: "subject" | "detail" | "pair";
  /** Optional line to print below the artwork. */
  caption: string;
  /** Optional description to read in place of the drawing. */
  label: string;
}

export const defaults: AsciiKingfisherPerchProps = { view: "subject", caption: "", label: "" };

export const mount: Mount<AsciiKingfisherPerchProps> = mountPrintStudy(defaults, {
  subjectLabel: "A kingfisher tips its long bill over a reed.",
  detailLabel: "A hooked foot clasps the reed in a separate close study.",
  subject: String.raw`                _..---.._
            _.-'  .:::.  '-.
           /  .:::::   (o)  '------____
          (   ::::....  _..---------'''
        .-' .:::::  _.-'
       /  .:::::'  /
     .' .:////:   /
    / .://///   .'
  .' .////:  .-'
 /_/////_.--'  )
    /_/    /_./
         _/  /_
  ______//__//_______..-'
 ~----.___      _.---'
          '--.-'`,
  detail: String.raw`       ||        //
     __||       //
   .' _ '.    _//
  / .' '. | .' _ '.
 / /    | |/ .' '. |
===========-=======-======
 \_|    \_)\_|    \_)`,
});
