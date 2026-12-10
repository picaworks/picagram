"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type CapillaryInkProps } from "./core";

export type CapillaryInkComponentProps = Partial<CapillaryInkProps> & WrapperProps;

/** Pigment wicks from a paper edge, leaving a quiet field for type. */
export function CapillaryInk({ className, style, palette, ...props }: CapillaryInkComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
