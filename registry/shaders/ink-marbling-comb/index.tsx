"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type InkMarblingCombProps } from "./core";

export type InkMarblingCombComponentProps = Partial<InkMarblingCombProps> & WrapperProps;

/** A toothed comb pulls striped ink into feathered curls across a shallow rectangular marbling bath. */
export function InkMarblingComb({ className, style, palette, ...props }: InkMarblingCombComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
