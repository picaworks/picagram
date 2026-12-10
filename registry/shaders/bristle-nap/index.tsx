"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type BristleNapProps } from "./core";

export type BristleNapComponentProps = Partial<BristleNapProps> & WrapperProps;

/** Brush passes lay the nap of a finite pile fabric as it slowly recovers. */
export function BristleNap({ className, style, palette, ...props }: BristleNapComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
