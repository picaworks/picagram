"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type ScreenPrintPullProps } from "./core";

export type ScreenPrintPullComponentProps = Partial<ScreenPrintPullProps> & WrapperProps;

/** A moving squeegee deposits ink through a stencil. */
export function ScreenPrintPull({ className, style, palette, ...props }: ScreenPrintPullComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
