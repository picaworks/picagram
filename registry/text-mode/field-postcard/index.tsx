"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type FieldPostcardProps } from "./core";

export type FieldPostcardComponentProps = Partial<FieldPostcardProps> & WrapperProps;

/** A handwritten-length dispatch shares a postcard with its address and a small ASCII postage stamp. */
export function FieldPostcard({ className, style, palette, ...props }: FieldPostcardComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
