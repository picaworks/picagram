"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type GasWorksKiteHillProps } from "./core";

export type GasWorksKiteHillComponentProps = Partial<GasWorksKiteHillProps> & WrapperProps;

/** A kite leans into a breeze above a park and its preserved gasworks. */
export function GasWorksKiteHill({ className, style, palette, ...props }: GasWorksKiteHillComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
