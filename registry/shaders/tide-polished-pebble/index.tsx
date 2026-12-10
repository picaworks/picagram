"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type TidePolishedPebbleProps } from "./core";

export type TidePolishedPebbleComponentProps = Partial<TidePolishedPebbleProps> & WrapperProps;

/** Light rolls over a waterworn stone, tracing its mineral seam above a few low ripples. */
export function TidePolishedPebble({ className, style, palette, ...props }: TidePolishedPebbleComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
