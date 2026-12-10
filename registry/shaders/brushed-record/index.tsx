"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type BrushedRecordProps } from "./core";

export type BrushedRecordComponentProps = Partial<BrushedRecordProps> & WrapperProps;

/** A pickup rides the bands of a turning record as a wedge of light crosses its concentric grooves. */
export function BrushedRecord({ className, style, palette, ...props }: BrushedRecordComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
