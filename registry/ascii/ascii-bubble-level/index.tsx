"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiBubbleLevelProps } from "./core";

export type AsciiBubbleLevelComponentProps = Partial<AsciiBubbleLevelProps> & WrapperProps;

/** A bubble shifts between fixed scale marks and settles in a bounded vial. */
export function AsciiBubbleLevel({ className, style, palette, ...props }: AsciiBubbleLevelComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
