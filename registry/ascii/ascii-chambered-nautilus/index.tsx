"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiChamberedNautilusProps } from "./core";

export type AsciiChamberedNautilusComponentProps = Partial<AsciiChamberedNautilusProps> & WrapperProps;

/** A nautilus shell opens into a broad, fluted lip. */
export function AsciiChamberedNautilus({ className, style, palette, ...props }: AsciiChamberedNautilusComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
