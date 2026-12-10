"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelCourierKioskProps } from "./core";

export type PixelCourierKioskComponentProps = Partial<PixelCourierKioskProps> & WrapperProps;

/** A cargo bicycle travels past the awning and sorted parcel bins of a neighborhood courier kiosk. */
export function PixelCourierKiosk({ className, style, palette, ...props }: PixelCourierKioskComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
