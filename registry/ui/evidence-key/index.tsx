"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type EvidenceKeyProps } from "./core";

export type EvidenceKeyComponentProps = Partial<EvidenceKeyProps> & WrapperProps;

/** An accessible printed key for figures, drawings and maps. */
export function EvidenceKey({ className, style, palette, ...props }: EvidenceKeyComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ ...paletteStyle(palette), ...style }} />;
}
