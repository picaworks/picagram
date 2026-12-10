"use client";
import { paletteStyle,usePica,type WrapperProps } from "../../../lib/use-pica";
import { mount,type OrchardHoistProps } from "./core";

export type OrchardHoistComponentProps=Partial<OrchardHoistProps>&WrapperProps;

/** A taut pulley lifts a slatted fruit crate from a path to a loading deck. */
export function OrchardHoist({className,style,palette,...props}:OrchardHoistComponentProps){
  const ref=usePica(mount,props);
  return <div ref={ref} className={className} style={{width:"100%",height:"100%",...paletteStyle(palette),...style}} />;
}
