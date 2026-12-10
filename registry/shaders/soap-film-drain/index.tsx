"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SoapFilmDrainProps } from "./core";

export type SoapFilmDrainComponentProps = Partial<SoapFilmDrainProps> & WrapperProps;

/** Thin film bands drain through a fixed wire frame. */
export function SoapFilmDrain({ className, style, palette, ...props }: SoapFilmDrainComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
