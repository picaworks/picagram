"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type WeatherWireProps } from "./core";

export type WeatherWireComponentProps = Partial<WeatherWireProps> & WrapperProps;

/** An editable station bulletin sets a large observation above a row of measured conditions. */
export function WeatherWire({ className, style, palette, ...props }: WeatherWireComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
