"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiVacuumFormerProps } from "./core";

export type AsciiVacuumFormerComponentProps = Partial<AsciiVacuumFormerProps> & WrapperProps;

/** A continuous clamped sheet descends over a rigid forming die. */
export function AsciiVacuumFormer({ className, style, palette, ...props }: AsciiVacuumFormerComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
