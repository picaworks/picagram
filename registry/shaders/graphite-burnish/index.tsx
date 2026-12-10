"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type GraphiteBurnishProps } from "./core";

export type GraphiteBurnishComponentProps = Partial<GraphiteBurnishProps> & WrapperProps;

/** Grazing light reveals polished graphite where fixed pencil strokes overlap. */
export function GraphiteBurnish({ className, style, palette, ...props }: GraphiteBurnishComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
