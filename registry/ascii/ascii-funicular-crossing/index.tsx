"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiFunicularCrossingProps } from "./core";

export type AsciiFunicularCrossingComponentProps = Partial<AsciiFunicularCrossingProps> & WrapperProps;

/** Two counterbalanced hillside cars climb and descend past a split in the track. */
export function AsciiFunicularCrossing({ className, style, palette, ...props }: AsciiFunicularCrossingComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
