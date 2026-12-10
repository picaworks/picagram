"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiUmbrellaDripProps } from "./core";

export type AsciiUmbrellaDripComponentProps = Partial<AsciiUmbrellaDripProps> & WrapperProps;

/** Water slips from the tips of a sheltering umbrella and rings spread on the pavement. */
export function AsciiUmbrellaDrip({ className, style, palette, ...props }: AsciiUmbrellaDripComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
