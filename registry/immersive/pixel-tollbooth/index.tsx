"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelTollboothProps } from "./core";

export type PixelTollboothComponentProps = Partial<PixelTollboothProps> & WrapperProps;

/** A striped barrier rises as a small car passes a glazed toll kiosk. */
export function PixelTollbooth({ className, style, palette, ...props }: PixelTollboothComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
