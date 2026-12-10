"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type WornEnamelProps } from "./core";

export type WornEnamelComponentProps = Partial<WornEnamelProps> & WrapperProps;

/** Grazing light reveals edge chips in an enamel plate. */
export function WornEnamel({ className, style, palette, ...props }: WornEnamelComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
