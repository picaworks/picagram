"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiProofreadersMarginProps } from "./core";

export type AsciiProofreadersMarginComponentProps = Partial<AsciiProofreadersMarginProps> & WrapperProps;

/** A stationary printed specimen gains proofreading marks in its margins. */
export function AsciiProofreadersMargin({ className, style, palette, ...props }: AsciiProofreadersMarginComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
