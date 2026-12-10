"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PumiceSectionProps } from "./core";

export type PumiceSectionComponentProps = Partial<PumiceSectionProps> & WrapperProps;

/** Raking light reveals deep connected pores in a finite volcanic rock section. */
export function PumiceSection({ className, style, palette, ...props }: PumiceSectionComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
