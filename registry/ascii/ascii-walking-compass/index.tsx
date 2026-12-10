"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiWalkingCompassProps } from "./core";

export type AsciiWalkingCompassComponentProps = Partial<AsciiWalkingCompassProps> & WrapperProps;

/** A hinged drafting compass plants one point, swings its other leg, and steps across a ruled sheet. */
export function AsciiWalkingCompass({ className, style, palette, ...props }: AsciiWalkingCompassComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
