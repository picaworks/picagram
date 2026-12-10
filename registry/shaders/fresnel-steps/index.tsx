"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type FresnelStepsProps } from "./core";

export type FresnelStepsComponentProps = Partial<FresnelStepsProps> & WrapperProps;

/** A lighthouse lens catches a traveling beam across stepped glass rings and the small bullseye at its center. */
export function FresnelSteps({ className, style, palette, ...props }: FresnelStepsComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
