"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiKingfisherPerchProps } from "./core";

export type AsciiKingfisherPerchComponentProps = Partial<AsciiKingfisherPerchProps> & WrapperProps;

/** A kingfisher tips its long bill over a reed. */
export function AsciiKingfisherPerch({ className, style, palette, ...props }: AsciiKingfisherPerchComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
