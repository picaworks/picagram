"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type FoldedFanlightProps } from "./core";

export type FoldedFanlightComponentProps = Partial<FoldedFanlightProps> & WrapperProps;

/** A traveling band of daylight crosses radial pleats inside an arched fanlight window. */
export function FoldedFanlight({ className, style, palette, ...props }: FoldedFanlightComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
