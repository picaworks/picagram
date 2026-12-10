"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type RooftopLaundryProps } from "./core";

export type RooftopLaundryComponentProps = Partial<RooftopLaundryProps> & WrapperProps;

/** Sheets lift in a breeze while their pins stay attached to the line. */
export function RooftopLaundry({ className, style, palette, ...props }: RooftopLaundryComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
