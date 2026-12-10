"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiWindSockProps } from "./core";

export type AsciiWindSockComponentProps = Partial<AsciiWindSockProps> & WrapperProps;

/** A striped fabric wind sock lifts and folds around its mast. */
export function AsciiWindSock({ className, style, palette, ...props }: AsciiWindSockComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
