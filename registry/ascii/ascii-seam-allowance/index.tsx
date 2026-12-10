"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiSeamAllowanceProps } from "./core";

export type AsciiSeamAllowanceComponentProps = Partial<AsciiSeamAllowanceProps> & WrapperProps;

/** A stitching point traces an inset seam inside one of three paper patterns. */
export function AsciiSeamAllowance({ className, style, palette, ...props }: AsciiSeamAllowanceComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
