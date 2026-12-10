"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelFireLookoutProps } from "./core";

export type PixelFireLookoutComponentProps = Partial<PixelFireLookoutProps> & WrapperProps;

/** A signal flag ripples above the glazed cabin of a timber fire lookout. */
export function PixelFireLookout({ className, style, palette, ...props }: PixelFireLookoutComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
