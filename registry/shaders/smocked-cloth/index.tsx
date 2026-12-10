"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SmockedClothProps } from "./core";

export type SmockedClothComponentProps = Partial<SmockedClothProps> & WrapperProps;

/** A swatch gathers and relaxes around fixed sewn stitches. */
export function SmockedCloth({ className, style, palette, ...props }: SmockedClothComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
