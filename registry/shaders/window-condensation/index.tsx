"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type WindowCondensationProps } from "./core";

export type WindowCondensationComponentProps = Partial<WindowCondensationProps> & WrapperProps;

/** Water beads gather at one edge of a clear pane. */
export function WindowCondensation({ className, style, palette, ...props }: WindowCondensationComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
