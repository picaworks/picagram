"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiSewingMachineProps } from "./core";

export type AsciiSewingMachineComponentProps = Partial<AsciiSewingMachineProps> & WrapperProps;

/** A cast iron sewing machine spans a needle plate and a large handwheel. */
export function AsciiSewingMachine({ className, style, palette, ...props }: AsciiSewingMachineComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
