"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelTugAndBargeProps } from "./core";

export type PixelTugAndBargeComponentProps = Partial<PixelTugAndBargeProps> & WrapperProps;

/** A short tug holds a loaded barge on its towline between channel markers. */
export function PixelTugAndBarge({ className, style, palette, ...props }: PixelTugAndBargeComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
