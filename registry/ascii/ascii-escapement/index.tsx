"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiEscapementProps } from "./core";

export type AsciiEscapementComponentProps = Partial<AsciiEscapementProps> & WrapperProps;

/** A pair of pallets meters the movement of one escape wheel. */
export function AsciiEscapement({ className, style, palette, ...props }: AsciiEscapementComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
