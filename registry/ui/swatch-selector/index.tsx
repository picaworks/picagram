"use client";

import { paletteStyle, usePica, type Handlers, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SwatchSelectorEvents, type SwatchSelectorProps } from "./core";

export type SwatchSelectorComponentProps = Partial<SwatchSelectorProps> & Handlers<SwatchSelectorEvents> & WrapperProps;

export function SwatchSelector({ palette, style, className, ...props }: SwatchSelectorComponentProps) {
  const ref = usePica<SwatchSelectorProps>(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", ...paletteStyle(palette), ...style }} />;
}
