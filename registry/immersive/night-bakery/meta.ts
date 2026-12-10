import type { Meta } from "../../../lib/meta";

export const meta:Meta={
  slug:"night-bakery",
  title:"Night Bakery",
  category:"immersive",
  description:"An oven door opens onto a lit chamber and loaves roll out along a rail onto a low workbench.",
  tags:["pixel","isometric","bakery","bread","oven"],
  facets:["animated","canvas"],
  wave:20,
  release:"fieldwork-2026-12-09",
  animated:true,
  decorative:true,
  original:true,
  credits:[],
  palette:["fg","bg","accent"],
  capture:2200,
  controls:{
    bakery:{type:"select",options:["corner","deep","double"],label:"Bakery layout"},
    reach:{type:"number",min:0.65,max:1,step:0.05,label:"Tray travel"},
    cycleSeconds:{type:"number",min:7,max:15,step:1,label:"Delivery seconds"},
    paused:{type:"boolean",label:"Pause"},
    time:{type:"number",min:0,max:60000,step:100,label:"Fixed time in milliseconds"},
    seed:{type:"number",min:1,max:99,step:1,label:"Delivery phase seed"},
  },
  presets:[
    {name:"Corner Shop",description:"An open shop corner leaves the oven and delivery bench in clear view.",props:{bakery:"corner",reach:0.85,cycleSeconds:9}},
    {name:"Deep Oven",description:"A taller chimney and deep oven chamber rise behind a separate preparation bench.",props:{bakery:"deep",reach:0.95,cycleSeconds:12}},
    {name:"Double Bench",description:"A turned oven feeds a side landing with a second parallel workbench.",props:{bakery:"double",reach:0.9,cycleSeconds:10}},
  ],
};
