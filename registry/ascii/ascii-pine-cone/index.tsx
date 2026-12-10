"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiPineConeProps } from "./core";

export type AsciiPineConeComponentProps = Partial<AsciiPineConeProps> & WrapperProps;

/** A pine cone hangs point down from a short woody stem. */
export function AsciiPineCone({ className, style, palette, ...props }: AsciiPineConeComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
