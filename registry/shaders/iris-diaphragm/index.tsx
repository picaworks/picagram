"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type IrisDiaphragmProps } from "./core";

export type IrisDiaphragmComponentProps = Partial<IrisDiaphragmProps> & WrapperProps;

/** Overlapping steel leaves open and close around the polygonal eye of a lens diaphragm. */
export function IrisDiaphragm({ className, style, palette, ...props }: IrisDiaphragmComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
