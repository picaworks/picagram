"use client";
import { paletteStyle,usePica,type WrapperProps } from "../../../lib/use-pica";
import { mount,type ParcelSwitchyardProps } from "./core";

export type ParcelSwitchyardComponentProps=Partial<ParcelSwitchyardProps>&WrapperProps;

/** A hinged guide sends a moving parcel down one of two connected roller beds. */
export function ParcelSwitchyard({className,style,palette,...props}:ParcelSwitchyardComponentProps){
  const ref=usePica(mount,props);
  return <div ref={ref} className={className} style={{width:"100%",height:"100%",...paletteStyle(palette),...style}} />;
}
