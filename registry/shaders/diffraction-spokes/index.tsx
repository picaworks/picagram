"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type DiffractionSpokesProps } from "./core";

export type DiffractionSpokesComponentProps = Partial<DiffractionSpokesProps> & WrapperProps;

/** A collimated ray meets a ruled grating and opens into a fan of fine changing diffraction orders. */
export function DiffractionSpokes({ className, style, palette, ...props }: DiffractionSpokesComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
