"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelLinenYardProps } from "./core";

export type PixelLinenYardComponentProps = Partial<PixelLinenYardProps> & WrapperProps;

/** Hanging sheets catch a traveling fold between timber laundry posts. */
export function PixelLinenYard({ className, style, palette, ...props }: PixelLinenYardComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
