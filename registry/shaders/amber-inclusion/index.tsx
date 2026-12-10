"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AmberInclusionProps } from "./core";

export type AmberInclusionComponentProps = Partial<AmberInclusionProps> & WrapperProps;

/** A winged insect, fern tip or air pocket hangs inside a polished piece of resin that turns under the light. */
export function AmberInclusion({ className, style, palette, ...props }: AmberInclusionComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
