"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SaltTerracesProps } from "./core";

export type SaltTerracesComponentProps = Partial<SaltTerracesProps> & WrapperProps;

/** Thin mineral ledges descend into brine pools where a moving waterline picks out the lowest step. */
export function SaltTerraces({ className, style, palette, ...props }: SaltTerracesComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
