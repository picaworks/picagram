"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type GreenhouseVentProps } from "./core";

export type GreenhouseVentComponentProps = Partial<GreenhouseVentProps> & WrapperProps;

/** A quiet greenhouse lifts one roof vent over its seed trays. */
export function GreenhouseVent({ className, style, palette, ...props }: GreenhouseVentComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
