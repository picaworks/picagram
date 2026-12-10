"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type WetPavementProps } from "./core";

export type WetPavementComponentProps = Partial<WetPavementProps> & WrapperProps;

/** An elongated passing reflection picks out wet pavement. */
export function WetPavement({ className, style, palette, ...props }: WetPavementComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
