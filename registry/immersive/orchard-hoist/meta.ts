import type { Meta } from "../../../lib/meta";

export const meta:Meta={
  slug:"orchard-hoist",
  title:"Orchard Hoist",
  category:"immersive",
  description:"A turning pulley lifts one fruit crate from an orchard path to a raised loading deck.",
  tags:["pixel","isometric","orchard","fruit","pulley"],
  facets:["animated","canvas"],
  wave:20,
  release:"fieldwork-2026-12-09",
  animated:true,
  decorative:true,
  original:true,
  credits:[],
  palette:["fg","bg","accent"],
  controls:{
    orchard:{type:"select",options:["wall","loft","split"],label:"Orchard layout"},
    rise:{type:"number",min:4.4,max:7.2,step:0.2,label:"Lift height"},
    cycleSeconds:{type:"number",min:7,max:16,step:1,label:"Round trip seconds"},
    paused:{type:"boolean",label:"Pause"},
    time:{type:"number",min:0,max:60000,step:100,label:"Fixed time in milliseconds"},
    seed:{type:"number",min:1,max:99,step:1,label:"Trip phase seed"},
  },
  presets:[
    {name:"Field Wall",description:"An open orchard path meets a broad layered retaining wall and loading ledge.",props:{orchard:"wall",rise:5.8,cycleSeconds:10}},
    {name:"Packing Loft",description:"The upper deck is open underneath and has a covered packing counter.",props:{orchard:"loft",rise:6.6,cycleSeconds:12}},
    {name:"Split Terrace",description:"An intermediate orchard shelf and a stair lead to the upper loading deck.",props:{orchard:"split",rise:5.2,cycleSeconds:9}},
  ],
};
