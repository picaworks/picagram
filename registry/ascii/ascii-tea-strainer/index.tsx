"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiTeaStrainerProps } from "./core";

export type AsciiTeaStrainerComponentProps = Partial<AsciiTeaStrainerProps> & WrapperProps;

/** Tea falls from a suspended mesh basket into the open mouth of a cup. */
export function AsciiTeaStrainer({ className, style, palette, ...props }: AsciiTeaStrainerComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
