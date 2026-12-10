"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiRiverGaugeProps } from "./core";

export type AsciiRiverGaugeComponentProps = Partial<AsciiRiverGaugeProps> & WrapperProps;

/** A ruled gauge post stands in moving water while a float follows the changing level. */
export function AsciiRiverGauge({ className, style, palette, ...props }: AsciiRiverGaugeComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
