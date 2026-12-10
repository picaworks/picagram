"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type SoapBubbleNeckProps } from "./core";

export type SoapBubbleNeckComponentProps = Partial<SoapBubbleNeckProps> & WrapperProps;

/** Two hollow soap membranes draw together around a narrow neck while interference fringes slip along their skin. */
export function SoapBubbleNeck({ className, style, palette, ...props }: SoapBubbleNeckComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
