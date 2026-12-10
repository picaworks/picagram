"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiSemaphorePairProps } from "./core";

export type AsciiSemaphorePairComponentProps = Partial<AsciiSemaphorePairProps> & WrapperProps;

/** Two signal blades alternate around fixed bearings. */
export function AsciiSemaphorePair({ className, style, palette, ...props }: AsciiSemaphorePairComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
