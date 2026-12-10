import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface NightBakeryProps extends MotionProps {
  /** Corner shop, vaulted oven room or a pair of workbenches. */
  bakery: "corner" | "deep" | "double";
  /** How far the bread tray travels from the oven. */
  reach: number;
  /** Seconds for one opening, delivery and return. */
  cycleSeconds: number;
}
export const defaults: NightBakeryProps = {
  bakery:"corner",reach:0.85,cycleSeconds:9,paused:false,time:null,seed:1,
};
const bakeryView: PixelView={bounds:[[-14.8,-11.4,-1.7],[14.8,11.7,11.35]],ground:0,yaw:45,elevation:34};
const bakeryHinge=2.71;
const bakeryRail=3.05;
type BakeryMap=(point:PixelPoint)=>PixelPoint;

function bakeryMapping(kind:NightBakeryProps["bakery"]): BakeryMap {
  if(kind==="double") return ([x,y,z])=>[-3.25+y,1.0-x,z];
  const ox=kind==="deep"?-0.8:-3.3,oy=kind==="deep"?-2.55:-2.25;
  return ([x,y,z])=>[x+ox,y+oy,z];
}
function bakeryEase(x:number):number{
  const t=Math.max(0,Math.min(1,x));
  return t*t*(3-2*t);
}
function bakeryCounter(faces:PixelFace[],x:number,y:number,w:number,d:number,z:number,tone:number):void{
  for(const a of [0,w-0.38])for(const b of [0,d-0.36]){
    pixelBox(faces,[x+a,y+b,0],[0.38,0.36,z-0.36],{tone:0.62});
  }
  pixelBox(faces,[x-0.15,y-0.15,z-0.35],[w+0.3,d+0.3,0.35],{tone});
  pixelBox(faces,[x,y+d-0.3,z-0.79],[w,0.24,0.44],{tone:tone*0.76});
}
function bakeryLoaf(out:PixelFace[],x:number,y:number,z:number,width:number,depth:number):void{
  const profile=[
    [-0.50,-0.19],[-0.37,-0.48],[0.34,-0.48],[0.50,-0.22],
    [0.50,0.22],[0.34,0.48],[-0.37,0.48],[-0.50,0.19],
  ] as const;
  const ring=(sx:number,sy:number,h:number):PixelPoint[]=>profile.map(([a,b])=>[x+a*width*sx,y+b*depth*sy,z+h]);
  const base=ring(0.87,0.82,0);
  const shoulder=ring(1,1,0.29);
  const crown=ring(0.78,0.69,0.70);
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length;
    out.push(
      {points:[base[i]!,base[j]!,shoulder[j]!,shoulder[i]!],tone:0.59},
      {points:[shoulder[i]!,shoulder[j]!,crown[j]!,crown[i]!],tone:0.85},
    );
  }
  out.push({points:crown,tone:0.93});
  // Two broad scoring cuts cross the top face at a bias.
  for(const offset of [-0.16,0.14]){
    const a=x+width*(offset-0.10);
    const b=x+width*(offset+0.12);
    const h=z+0.712;
    out.push({points:[
      [a-0.12,y-depth*0.23,h],[a+0.16,y-depth*0.24,h],[b+0.17,y+depth*0.22,h],[b-0.14,y+depth*0.24,h],
    ],tone:0.28});
  }
}
function bakeryFlue(out:PixelFace[],x:number,y:number,z:number,width:number,depth:number,height:number):void{
  pixelBox(out,[x,y,z],[width,depth,height],{tone:0.52});
  pixelBox(out,[x+0.20,y+0.20,z+height],[width-0.4,depth-0.4,0.24],{tone:0.32});
  pixelBox(out,[x-0.23,y-0.23,z+height+0.24],[width+0.46,depth+0.46,0.43],{tone:0.76});
}
function bakeryStation(kind:NightBakeryProps["bakery"],transform:BakeryMap):PixelFace[]{
  const faces:PixelFace[]=[];
  const deep=kind==="deep",twin=kind==="double";
  const tile=twin?[[-13,-7.1],[-10.6,-10.5],[9.8,-10.5],[14,-7],[14,6.5],[9.3,10.2],[-10.7,10.2],[-13.5,6.75]] as const:
    deep?[[-12.7,-8.7],[-8.8,-10.8],[11.5,-10.8],[13.6,-6.8],[13.6,7.1],[9.1,10.1],[-10,10.1],[-13.5,6.6]] as const:
      [[-13.2,-7.5],[-10.2,-10.4],[10.1,-10.4],[14,-6.65],[14,7.4],[9.7,10.65],[-10.6,10.65],[-13.5,6.3]] as const;
  pixelPrism(faces,tile,-1.6,0.5,{tone:0.23});
  pixelPrism(faces,tile,-1.1,1.1,{tone:0.39});
  const wall=deep?7.4:twin?5.8:6.25;
  pixelBox(faces,[-10.8,-9.6,0],[19,0.72,wall],{tone:0.44});
  if(!twin)pixelBox(faces,[-11.6,-9.51,0],[0.78,8.5,wall-0.85],{tone:0.38});
  else pixelBox(faces,[-10.85,-9.6,0],[0.55,4.2,wall-1.3],{tone:0.40});
  pixelBox(faces,[-11.05,-9.72,wall],[19.5,1.0,0.34],{tone:0.60});
  for(let i=0;i<8;i++){
    const x=-10.05+i*2.64;
    pixelBox(faces,[x,-8.35,0.014],[0.065,17.7,0.025],{tone:0.43});
  }
  for(let i=0;i<6;i++){
    pixelBox(faces,[-10.4,-8.5+3*i,0.015],[20.2,0.063,0.025],{tone:0.44});
  }

  const local:PixelFace[]=[];
  const depth=deep?7.2:4.65;
  // The masonry oven has a true interior with a visible back and no filled opening decal.
  pixelBox(local,[-4.45,-depth,0],[8.9,depth,2.64],{tone:0.53});
  pixelBox(local,[-4.45,-depth,2.64],[1.06,depth,4.18],{tone:0.57});
  pixelBox(local,[3.39,-depth,2.64],[1.06,depth,4.18],{tone:0.59});
  pixelBox(local,[-4.21,-depth,2.64],[8.43,0.34,4.18],{tone:0.6});
  pixelBox(local,[-3.37,-depth+0.35,2.82],[6.74,0.08,3.71],{ink:"accent",tone:0.59});
  pixelBox(local,[-3.37,-depth+0.34,2.77],[6.74,depth-0.41,0.08],{ink:"accent",tone:0.51});
  pixelBox(local,[-3.39,-depth+0.34,2.86],[0.052,depth-0.72,3.46],{ink:"accent",tone:0.69});
  pixelBox(local,[3.339,-depth+0.34,2.86],[0.052,depth-0.72,3.46],{ink:"accent",tone:0.69});
  pixelBox(local,[-4.62,-depth-0.08,6.57],[9.24,depth+0.23,0.92],{tone:0.68});
  pixelBox(local,[-4.36,-0.08,6.42],[8.72,0.29,0.24],{tone:0.68});
  if(deep){
    pixelPrism(local,[[-4.2,-6.82],[4.2,-6.82],[4.2,-0.61],[-4.2,-0.61]],7.49,0.44,{tone:0.61});
    pixelBox(local,[-2.75,-5.4,7.93],[5.4,4.05,0.56],{tone:0.63});
    bakeryFlue(local,-1.54,-4.58,8.48,2.78,2.59,1.88);
  }else{
    pixelBox(local,[-3.75,-depth+0.68,7.5],[7.5,depth-1.32,0.57],{tone:0.63});
    bakeryFlue(local,-3.24,-depth+0.84,8.07,2.29,2.12,1.70);
  }
  // The door carries bridge sections that align with these fixed rails when open.
  for(const x of [-2.81,2.58]){
    pixelBox(local,[x,-4.25,2.89],[0.23,4.22,0.16],{tone:0.77});
    pixelBox(local,[x,3.8,2.89],[0.23,4.65,0.16],{tone:0.77});
    pixelBox(local,[x-0.04,3.75,0],[0.31,0.3,2.89],{tone:0.63});
  }
  bakeryCounter(local,-3.45,3.71,6.9,5.03,2.91,0.66);
  if(twin) {
    bakeryCounter(local,4.14,0.95,3.7,5.3,2.91,0.65);
  }
  pixelRod(local,[-3.39,0.21,bakeryHinge],[3.39,0.21,bakeryHinge],0.14,{tone:0.70},6);
  faces.push(...local.map((face):PixelFace=>({...face,points:face.points.map(transform)})));
  const [sx,sy]=deep?[6.4,-7.8]:twin?[4.65,-8.14]:[3.6,-5.9];
  bakeryCounter(faces,sx,sy,5.8,2.5,2.47,0.63);
  bakeryLoaf(faces,sx+2.9,sy+1.24,2.47,4.9,2.15);
  return faces;
}

function bakeryAction(props:NightBakeryProps,time:number,transform:BakeryMap):PixelFace[]{
  const faces:PixelFace[]=[];
  const seconds=Math.max(7,Math.min(15,props.cycleSeconds));
  const p=(time/(seconds*1000)+0.147+(props.seed%23)*0.002)%1;
  const swing=Math.min(bakeryEase((p-0.042)/0.17),bakeryEase((0.974-p)/0.17));
  const roll=Math.min(bakeryEase((p-0.239)/0.275),bakeryEase((0.783-p)/0.196));
  const reach=Math.max(0.65,Math.min(1,props.reach));
  const angle=swing*Math.PI/2;
  const door:PixelFace[]=[];
  pixelBox(door,[-3.26,-0.13,0],[6.52,0.25,1.03],{tone:0.59});
  pixelBox(door,[-3.26,-0.13,2.38],[6.52,0.25,1.21],{tone:0.69});
  pixelBox(door,[-3.26,-0.13,1.03],[1.25,0.25,1.35],{tone:0.61});
  pixelBox(door,[2.01,-0.13,1.03],[1.25,0.25,1.35],{tone:0.61});
  pixelBox(door,[-2.01,-0.13,1.03],[4.03,0.25,0.13],{tone:0.74});
  pixelBox(door,[-2.01,-0.13,2.24],[4.03,0.25,0.14],{tone:0.75});
  pixelRod(door,[-1.49,0.28,2.93],[1.49,0.28,2.93],0.15,{tone:0.82},8);
  for(const x of [-2.81,2.58])pixelBox(door,[x,-0.34,0],[0.23,0.21,3.59],{tone:0.76});
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const face of door){
    faces.push({...face,points:face.points.map(([x,y,z])=>transform([x,0.21+y*c+z*s,bakeryHinge+z*c-y*s]))});
  }
  const tray:PixelFace[]=[];
  const y=-2.63+roll*(8.35*reach);
  const bottom=bakeryRail+0.015;
  pixelBox(tray,[-2.89,y-1.33,bottom],[5.78,2.66,0.24],{tone:0.82});
  for(const x of [-2.88,2.73])pixelBox(tray,[x,y-1.33,bottom+0.22],[0.15,2.66,0.23],{tone:0.66});
  bakeryLoaf(tray,0,y,bottom+0.24,4.86,2.14);
  faces.push(...tray.map((face):PixelFace=>({...face,points:face.points.map(transform)})));
  return faces;
}

export const mount: Mount<NightBakeryProps> = (host, initial = {}) => {
  let props={...defaults,...initial};
  let transform=bakeryMapping(props.bakery);
  let room=bakeryStation(props.bakery,transform);
  const attrs=hostAttributes(host);
  attrs.set("role",null);
  attrs.set("aria-label",null);
  attrs.set("aria-hidden","true");
  let redraw=():void=>{};
  const surface=createCanvas(host,{autoSize:false,css:"image-rendering:pixelated",onResize:()=>{resize();redraw();}});
  const scene=createPixelScene(surface.canvas);
  const palette=watchPalette(host,()=>redraw());
  function resize():void{
    const {cssWidth,cssHeight,canvas}=surface;
    const pixel=Math.max(3,Math.ceil(cssWidth/337),Math.ceil(cssHeight/281));
    canvas.width=Math.max(1,Math.floor(cssWidth/pixel));
    canvas.height=Math.max(1,Math.floor(cssHeight/pixel));
    Object.assign(canvas.style,{
      width:`${canvas.width*pixel}px`,height:`${canvas.height*pixel}px`,
      left:`${Math.floor((cssWidth-canvas.width*pixel)/2)}px`,top:`${Math.floor((cssHeight-canvas.height*pixel)/2)}px`,
      right:"auto",bottom:"auto",
    });
  }
  resize();
  const loop=createLoop({
    el:host,fps:12,paused:props.paused,time:props.time,still:2200,
    frame(time){
      scene.draw(room,bakeryAction(props,time,transform),palette.colors,bakeryView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw=()=>loop.redraw();
  let destroyed=false;
  return {
    update(next){
      const before=props;
      props={...props,...next};
      if(before.bakery!==props.bakery){
        transform=bakeryMapping(props.bakery);
        room=bakeryStation(props.bakery,transform);
      }
      palette.refresh();
      loop.update({paused:props.paused,time:props.time});
      loop.redraw();
    },
    destroy(){
      if(destroyed)return;
      destroyed=true;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
