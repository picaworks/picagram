"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type LaminateEdgeProps } from "./core";

export type LaminateEdgeComponentProps = Partial<LaminateEdgeProps> & WrapperProps;

/** Grazing light brings out the bonded layers along a cut edge. */
export function LaminateEdge({ className, style, palette, ...props }: LaminateEdgeComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
