"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiHeadwayStripProps } from "./core";

export type AsciiHeadwayStripComponentProps = Partial<AsciiHeadwayStripProps> & WrapperProps;

/** Two vehicles follow a fixed route, revealing how station stops change their gap. */
export function AsciiHeadwayStrip({ className, style, palette, ...props }: AsciiHeadwayStripComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
