"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiPlotterQueueProps } from "./core";

export type AsciiPlotterQueueComponentProps = Partial<AsciiPlotterQueueProps> & WrapperProps;

/** A mechanical plotter traces a drawing and feeds the finished sheet through its rollers. */
export function AsciiPlotterQueue({ className, style, palette, ...props }: AsciiPlotterQueueComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
