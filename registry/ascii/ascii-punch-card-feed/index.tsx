"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiPunchCardFeedProps } from "./core";

export type AsciiPunchCardFeedComponentProps = Partial<AsciiPunchCardFeedProps> & WrapperProps;

/** A guided card takes one row of punches at a time. */
export function AsciiPunchCardFeed({ className, style, palette, ...props }: AsciiPunchCardFeedComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
