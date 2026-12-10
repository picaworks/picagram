"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PrintersColophonProps } from "./core";

export type PrintersColophonComponentProps = Partial<PrintersColophonProps> & WrapperProps;

/** A compact imprint closes a publication with a printer’s mark, edition and production credits. */
export function PrintersColophon({ className, style, palette, ...props }: PrintersColophonComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
