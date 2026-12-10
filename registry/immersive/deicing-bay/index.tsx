"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type DeicingBayProps } from "./core";

export type DeicingBayComponentProps = Partial<DeicingBayProps> & WrapperProps;

/** An articulated deicing boom sweeps the near wing of a parked plane. */
export function DeicingBay({ className, style, palette, ...props }: DeicingBayComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
