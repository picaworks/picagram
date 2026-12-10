"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelSalmonLadderProps } from "./core";

export type PixelSalmonLadderComponentProps = Partial<PixelSalmonLadderProps> & WrapperProps;

/** A salmon jumps through the slots in a stepped channel. */
export function PixelSalmonLadder({ className, style, palette, ...props }: PixelSalmonLadderComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
