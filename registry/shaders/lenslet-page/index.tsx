"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type LensletPageProps } from "./core";

export type LensletPageComponentProps = Partial<LensletPageProps> & WrapperProps;

/** A row of glass lenslets breaks a moving ruled line into bowed magnified segments. */
export function LensletPage({ className, style, palette, ...props }: LensletPageComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
