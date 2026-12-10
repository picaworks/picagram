"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type BubbleWrapCompressionProps } from "./core";

export type BubbleWrapCompressionComponentProps = Partial<BubbleWrapCompressionProps> & WrapperProps;

/** A moving load flattens the molded cavities in a sheet of bubble wrap. */
export function BubbleWrapCompression({ className, style, palette, ...props }: BubbleWrapCompressionComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
