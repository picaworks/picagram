"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiZoetropeDrumProps } from "./core";

export type AsciiZoetropeDrumComponentProps = Partial<AsciiZoetropeDrumProps> & WrapperProps;

/** Viewing slots travel around a striped drum above a stationary spindle and foot. */
export function AsciiZoetropeDrum({ className, style, palette, ...props }: AsciiZoetropeDrumComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
