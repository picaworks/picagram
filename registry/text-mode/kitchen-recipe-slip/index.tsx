"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type KitchenRecipeSlipProps } from "./core";

export type KitchenRecipeSlipComponentProps = Partial<KitchenRecipeSlipProps> & WrapperProps;

/** A kitchen slip pairs a short ingredient list with numbered instructions in three print layouts. */
export function KitchenRecipeSlip({ className, style, palette, ...props }: KitchenRecipeSlipComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
