"use client";
import type { ReactNode } from "react";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type CopySafeBackdropProps } from "./core";

export type CopySafeBackdropComponentProps = Partial<CopySafeBackdropProps> & WrapperProps & { children?: ReactNode };

/** A moving print band frames page content with a reserved copy area. */
export function CopySafeBackdrop({ className, style, palette, children, ...props }: CopySafeBackdropComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }}>{children}</div>;
}
