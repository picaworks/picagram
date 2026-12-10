"use client";
import { paletteStyle,usePica,type WrapperProps } from "../../../lib/use-pica";
import { mount,type NightBakeryProps } from "./core";

export type NightBakeryComponentProps=Partial<NightBakeryProps>&WrapperProps;

/** A hinged oven door opens before a loaf tray rolls onto the workbench. */
export function NightBakery({className,style,palette,...props}:NightBakeryComponentProps){
  const ref=usePica(mount,props);
  return <div ref={ref} className={className} style={{width:"100%",height:"100%",...paletteStyle(palette),...style}} />;
}
