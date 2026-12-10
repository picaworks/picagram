"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelAppleCiderMillProps } from "./core";

export type PixelAppleCiderMillComponentProps = Partial<PixelAppleCiderMillProps> & WrapperProps;

/** A paddled waterwheel turns beside a gabled cider house and a slatted apple crate. */
export function PixelAppleCiderMill({ className, style, palette, ...props }: PixelAppleCiderMillComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
