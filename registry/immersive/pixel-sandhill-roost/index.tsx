"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelSandhillRoostProps } from "./core";

export type PixelSandhillRoostComponentProps = Partial<PixelSandhillRoostProps> & WrapperProps;

/** Long-necked cranes rise and dip their heads among narrow reed islands. */
export function PixelSandhillRoost({ className, style, palette, ...props }: PixelSandhillRoostComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
