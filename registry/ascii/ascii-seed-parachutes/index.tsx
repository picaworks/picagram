"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiSeedParachutesProps } from "./core";

export type AsciiSeedParachutesComponentProps = Partial<AsciiSeedParachutesProps> & WrapperProps;

/** Feathered seeds drift away from a dandelion head on a bowed stalk. */
export function AsciiSeedParachutes({ className, style, palette, ...props }: AsciiSeedParachutesComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
