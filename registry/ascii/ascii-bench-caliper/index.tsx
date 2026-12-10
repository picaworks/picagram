"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiBenchCaliperProps } from "./core";

export type AsciiBenchCaliperComponentProps = Partial<AsciiBenchCaliperProps> & WrapperProps;

/** An illustrated caliper closes on a specimen and shows the gap. */
export function AsciiBenchCaliper({ className, style, palette, ...props }: AsciiBenchCaliperComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
