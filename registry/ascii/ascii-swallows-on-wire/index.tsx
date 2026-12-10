"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiSwallowsOnWireProps } from "./core";

export type AsciiSwallowsOnWireComponentProps = Partial<AsciiSwallowsOnWireProps> & WrapperProps;

/** A swallow banks above perched birds on a sagging telephone wire. */
export function AsciiSwallowsOnWire({ className, style, palette, ...props }: AsciiSwallowsOnWireComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
