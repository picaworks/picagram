"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SpecimenLabelProps } from "./core";

export type SpecimenLabelComponentProps = Partial<SpecimenLabelProps> & WrapperProps;

/** A compact title, source and note for a figure or object. */
export function SpecimenLabel({ className, style, palette, ...props }: SpecimenLabelComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ ...paletteStyle(palette), ...style }} />;
}
