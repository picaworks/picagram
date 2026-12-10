"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type MarketTallyProps } from "./core";

export type MarketTallyComponentProps = Partial<MarketTallyProps> & WrapperProps;

/** A market ledger pairs written quantities with legible groups of five tally marks. */
export function MarketTally({ className, style, palette, ...props }: MarketTallyComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
