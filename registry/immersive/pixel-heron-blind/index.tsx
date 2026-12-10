"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelHeronBlindProps } from "./core";

export type PixelHeronBlindComponentProps = Partial<PixelHeronBlindProps> & WrapperProps;

/** A heron takes a measured step through a cutaway wetland. */
export function PixelHeronBlind({ className, style, palette, ...props }: PixelHeronBlindComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
