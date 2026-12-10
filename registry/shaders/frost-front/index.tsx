"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type FrostFrontProps } from "./core";

export type FrostFrontComponentProps = Partial<FrostFrontProps> & WrapperProps;

/** Connected frost branches grow inward from the edges of a clear pane. */
export function FrostFront({ className, style, palette, ...props }: FrostFrontComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
