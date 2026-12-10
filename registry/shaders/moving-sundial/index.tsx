"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type MovingSundialProps } from "./core";

export type MovingSundialComponentProps = Partial<MovingSundialProps> & WrapperProps;

/** A triangular gnomon casts a turning wedge across a calibrated dial plate. */
export function MovingSundial({ className, style, palette, ...props }: MovingSundialComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
