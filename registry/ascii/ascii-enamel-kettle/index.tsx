"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiEnamelKettleProps } from "./core";

export type AsciiEnamelKettleComponentProps = Partial<AsciiEnamelKettleProps> & WrapperProps;

/** A wide enamel kettle has a bowed handle and a rising spout. */
export function AsciiEnamelKettle({ className, style, palette, ...props }: AsciiEnamelKettleComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
