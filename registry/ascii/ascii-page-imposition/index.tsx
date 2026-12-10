"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiPageImpositionProps } from "./core";

export type AsciiPageImpositionComponentProps = Partial<AsciiPageImpositionProps> & WrapperProps;

/** A numbered sheet folds in place to show how its printed panels stack. */
export function AsciiPageImposition({ className, style, palette, ...props }: AsciiPageImpositionComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
