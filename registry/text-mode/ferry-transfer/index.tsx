"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type FerryTransferProps } from "./core";

export type FerryTransferComponentProps = Partial<FerryTransferProps> & WrapperProps;

/** A punched paper transfer sets a crossing and departure time on either side of a tear line. */
export function FerryTransfer({ className, style, palette, ...props }: FerryTransferComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
