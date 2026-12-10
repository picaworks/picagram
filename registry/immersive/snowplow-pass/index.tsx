"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SnowplowPassProps } from "./core";

export type SnowplowPassComponentProps = Partial<SnowplowPassProps> & WrapperProps;

/** A compact truck opens a clear strip through snow on a service lane. */
export function SnowplowPass({ className, style, palette, ...props }: SnowplowPassComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
