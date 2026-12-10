import type { Meta } from "../../../lib/meta";

export const meta:Meta={
  slug:"parcel-switchyard",
  title:"Parcel Switchyard",
  category:"immersive",
  description:"A hinged guide routes one parcel at a time from a roller bed into two covered receivers.",
  tags:["pixel","isometric","conveyor","parcel","factory"],
  facets:["animated","canvas"],
  wave:20,
  release:"fieldwork-2026-12-09",
  animated:true,
  decorative:true,
  original:true,
  credits:[],
  palette:["fg","bg","accent"],
  capture:2050,
  controls:{
    conveyor:{type:"select",options:["fork","dogleg","parallel"],label:"Conveyor layout"},
    parcelSize:{type:"number",min:4.3,max:5.8,step:0.1,label:"Parcel size"},
    cycleSeconds:{type:"number",min:6,max:14,step:1,label:"Seconds per parcel"},
    paused:{type:"boolean",label:"Pause"},
    time:{type:"number",min:0,max:60000,step:100,label:"Fixed time in milliseconds"},
    seed:{type:"number",min:1,max:99,step:1,label:"First receiver seed"},
  },
  presets:[
    {name:"Y Split",description:"Two balanced branches end at separated receivers.",props:{conveyor:"fork",parcelSize:5.3,cycleSeconds:8}},
    {name:"Dogleg",description:"The near branch bends later and leaves a working bench in the far corner.",props:{conveyor:"dogleg",parcelSize:5.5,cycleSeconds:10}},
    {name:"Parallel Bins",description:"Short bends feed twin lanes beneath a common receiver enclosure.",props:{conveyor:"parallel",parcelSize:5.0,cycleSeconds:7}},
  ],
};
