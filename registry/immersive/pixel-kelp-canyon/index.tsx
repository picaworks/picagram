"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelKelpCanyonProps } from "./core";

export type PixelKelpCanyonComponentProps = Partial<PixelKelpCanyonProps> & WrapperProps;

/** A current sweeps the blades of a kelp bed rooted to exposed stone ledges. */
export function PixelKelpCanyon({ className, style, palette, ...props }: PixelKelpCanyonComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
