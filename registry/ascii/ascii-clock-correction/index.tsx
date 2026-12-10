"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiClockCorrectionProps } from "./core";

export type AsciiClockCorrectionComponentProps = Partial<AsciiClockCorrectionProps> & WrapperProps;

/** A correction scale drifts away from a reference and then aligns with it. */
export function AsciiClockCorrection({ className, style, palette, ...props }: AsciiClockCorrectionComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
