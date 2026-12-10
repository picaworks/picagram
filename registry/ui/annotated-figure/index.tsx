"use client";
import { paletteStyle, usePica, type Handlers, type WrapperProps } from "../../../lib/use-pica";
import { mount, type AnnotatedFigureEvents, type AnnotatedFigureProps } from "./core";

export type AnnotatedFigureComponentProps = Partial<AnnotatedFigureProps> & Handlers<AnnotatedFigureEvents> & WrapperProps;

/** A figure with keyboard operable pins and corresponding notes. */
export function AnnotatedFigure({ className, style, palette, ...props }: AnnotatedFigureComponentProps) {
  const ref = usePica<AnnotatedFigureProps>(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", ...paletteStyle(palette), ...style }} />;
}
