"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type BikeServiceStandProps } from "./core";

export type BikeServiceStandComponentProps = Partial<BikeServiceStandProps> & WrapperProps;

/** A wheel coasts down while the service stand holds the frame. */
export function BikeServiceStand({ className, style, palette, ...props }: BikeServiceStandComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
