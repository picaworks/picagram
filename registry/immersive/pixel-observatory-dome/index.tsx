"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelObservatoryDomeProps } from "./core";

export type PixelObservatoryDomeComponentProps = Partial<PixelObservatoryDomeProps> & WrapperProps;

/** A faceted observatory dome turns its open slit and telescope above a squat masonry drum. */
export function PixelObservatoryDome({ className, style, palette, ...props }: PixelObservatoryDomeComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
