"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiCutPomegranateProps } from "./core";

export type AsciiCutPomegranateComponentProps = Partial<AsciiCutPomegranateProps> & WrapperProps;

/** A crowned pomegranate sits open with five pockets of seeds. */
export function AsciiCutPomegranate({ className, style, palette, ...props }: AsciiCutPomegranateComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
