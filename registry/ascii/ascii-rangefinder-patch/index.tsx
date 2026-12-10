"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiRangefinderPatchProps } from "./core";

export type AsciiRangefinderPatchComponentProps = Partial<AsciiRangefinderPatchProps> & WrapperProps;

/** A split optical view draws two images into alignment. */
export function AsciiRangefinderPatch({ className, style, palette, ...props }: AsciiRangefinderPatchComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
