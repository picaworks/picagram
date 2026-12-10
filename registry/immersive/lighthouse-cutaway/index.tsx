"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type LighthouseCutawayProps } from "./core";

export type LighthouseCutawayComponentProps = Partial<LighthouseCutawayProps> & WrapperProps;

/** A small lighthouse sweeps its beam across visible water. */
export function LighthouseCutaway({ className, style, palette, ...props }: LighthouseCutawayComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
