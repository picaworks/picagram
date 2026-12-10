"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type PixelFunfairWheelProps } from "./core";

export type PixelFunfairWheelComponentProps = Partial<PixelFunfairWheelProps> & WrapperProps;

/** Hanging gondolas stay upright while an open spoked fairground wheel turns above its boarding platform. */
export function PixelFunfairWheel({ className, style, palette, ...props }: PixelFunfairWheelComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
