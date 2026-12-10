"use client";
import { paletteStyle, usePica, type Handlers, type WrapperProps } from "../../../lib/use-pica";
import { mount, type ComparisonPlateEvents, type ComparisonPlateProps } from "./core";

export type ComparisonPlateComponentProps = Partial<ComparisonPlateProps> & Handlers<ComparisonPlateEvents> & WrapperProps;

/** A keyboard-operable figure compares two images or two supplied geometric illustrations. */
export function ComparisonPlate({ className, style, palette, ...props }: ComparisonPlateComponentProps) {
  const ref = usePica<ComparisonPlateProps, HTMLDivElement>(mount, props);
  return <div ref={ref} className={className} style={{ ...paletteStyle(palette), ...style }} />;
}
