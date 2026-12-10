"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelSnowlineTraverseProps } from "./core";

export type PixelSnowlineTraverseComponentProps = Partial<PixelSnowlineTraverseProps> & WrapperProps;

/** A skier traces a pair of narrow tracks down a layered snowfield. */
export function PixelSnowlineTraverse({ className, style, palette, ...props }: PixelSnowlineTraverseComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
