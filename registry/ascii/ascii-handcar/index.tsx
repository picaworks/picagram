"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiHandcarProps } from "./core";

export type AsciiHandcarComponentProps = Partial<AsciiHandcarProps> & WrapperProps;

/** A pump trolley travels along a straight rail while its walking beam rocks over the axle. */
export function AsciiHandcar({ className, style, palette, ...props }: AsciiHandcarComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
