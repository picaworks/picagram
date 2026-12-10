"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AsciiBellowsCameraProps } from "./core";

export type AsciiBellowsCameraComponentProps = Partial<AsciiBellowsCameraProps> & WrapperProps;

/** A folding field camera stands on a tripod with its bellows extended. */
export function AsciiBellowsCamera({ className, style, palette, ...props }: AsciiBellowsCameraComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
