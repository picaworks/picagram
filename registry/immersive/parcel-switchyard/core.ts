import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface ParcelSwitchyardProps extends MotionProps {
  /** Symmetric fork, staggered dogleg, or close twin receivers. */
  conveyor: "fork" | "dogleg" | "parallel";
  /** Length of the parcel in scene units. */
  parcelSize: number;
  /** Seconds between parcels reaching the switch. */
  cycleSeconds: number;
}
export const defaults: ParcelSwitchyardProps = {
  conveyor: "fork", parcelSize: 5.3, cycleSeconds: 8, paused: false, time: null, seed: 1,
};
const parcelYardView: PixelView = { bounds: [[-30,-19,-2.2],[30,19,11.6]], ground: 0, yaw: 43, elevation: 34 };
const parcelYardTop = 3.5;
const parcelYardHalf = 3.52;
const parcelYardStart = -25;
const parcelYardEnd = 25;
type ParcelLayout = ParcelSwitchyardProps["conveyor"];

function parcelYardEase(x: number): number {
  const t=Math.max(0,Math.min(1,x));
  return t*t*(3-2*t);
}
function parcelYardPath(layout: ParcelLayout, lane: number, x: number): number {
  const delay=layout==="dogleg"&&lane>0 ? -6 : -9;
  const run=layout==="parallel"?15:layout==="dogleg"?17:20;
  const offset=layout==="parallel"?6.2:layout==="dogleg"?(lane>0?10.9:-7.35):lane*9.15;
  return offset*parcelYardEase((x-delay)/run);
}
function parcelYardFrame(layout: ParcelLayout, lane: number, x: number): { y:number; slope:number; normal:number } {
  const tangent=(parcelYardPath(layout,lane,x+0.01)-parcelYardPath(layout,lane,x-0.01))/0.02;
  const scale=Math.hypot(1,tangent);
  return { y:parcelYardPath(layout,lane,x),slope:tangent/scale,normal:1/scale };
}
function parcelYardPoint(layout: ParcelLayout, lane: number, x: number, offset: number, z: number): PixelPoint {
  const {y,slope,normal}=parcelYardFrame(layout,lane,x);
  return [x-slope*offset,y+normal*offset,z];
}
function parcelYardReceiver(faces:PixelFace[],x:number,y:number,tone:number):void{
  const width=8.5,depth=8.1;
  pixelBox(faces,[x,y-depth/2,0],[width,0.74,8.7],{tone});
  pixelBox(faces,[x,y+depth/2-0.74,0],[width,0.74,8.7],{tone});
  pixelBox(faces,[x+width-0.72,y-depth/2,0],[0.72,depth,8.7],{tone:tone*0.9});
  pixelBox(faces,[x-0.2,y-depth/2-0.2,8.7],[width+0.22,depth+0.4,0.9],{tone:tone+0.15});
  pixelBox(faces,[x+1.1,y-depth/2-0.03,5.25],[5.8,0.075,1.06],{tone:tone*0.68});
  pixelBox(faces,[x+1.1,y+depth/2-0.03,5.25],[5.8,0.075,1.06],{tone:tone*0.68});
}
function parcelYardBuild(layout: ParcelLayout): PixelFace[] {
  const faces:PixelFace[]=[];
  const edge=layout==="dogleg"?[[-28,-13],[-20,-18],[19,-18],[28,-10],[28,15.7],[22,17],[-21,17],[-28,9]] as const:
    layout==="parallel"?[[-28,-12],[-24,-16],[25,-16],[28,-13],[28,13],[24,16],[-24,16],[-28,12]] as const:
    [[-28,-10],[-20,-17],[19,-17],[28,-14],[28,14],[19,17],[-20,17],[-28,10]] as const;
  pixelPrism(faces,edge,-2.1,2.1,{tone:0.24});
  const segment=(lane:number,x:number,end:number):void=>{
    const at=(t:number,n:number,z:number):PixelPoint=>parcelYardPoint(layout,lane,t,n,z);
    const half=parcelYardHalf;
    faces.push(
      {points:[at(x,-half,3.12),at(end,-half,3.12),at(end,half,3.12),at(x,half,3.12)],tone:0.33},
      {points:[at(x,-half,2.53),at(end,-half,2.53),at(end,-half,3.12),at(x,-half,3.12)],tone:0.52},
      {points:[at(x,half,2.53),at(end,half,2.53),at(end,half,3.12),at(x,half,3.12)],tone:0.52},
    );
    for (const side of [-1,1]) {
      const spacing=parcelYardPath(layout,1,x)-parcelYardPath(layout,-1,x);
      if (x>=-9 && side!==lane && spacing<8.15) continue;
      const n=side*half;
      faces.push({
        points:[at(x,n,3.0),at(end,n,3.0),at(end,n,4.13),at(x,n,4.13)],
        tone:side>0?0.60:0.48,
      });
      faces.push({points:[at(x,n,4.13),at(end,n,4.13),at(end,n-side*0.21,4.13),at(x,n-side*0.21,4.13)],tone:0.77});
    }
  };
  for(let x=parcelYardStart;x<-9;x+=2.5) segment(0,x,Math.min(x+2.5,-9));
  for (const lane of [-1,1]){
    for(let x=-9;x<parcelYardEnd;x+=2.5) segment(lane,x,Math.min(x+2.5,parcelYardEnd));
  }
  const roller=(lane:number,x:number):void=>{
    const near=parcelYardPoint(layout,lane,x,-parcelYardHalf+0.2,parcelYardTop);
    const far=parcelYardPoint(layout,lane,x,parcelYardHalf-0.2,parcelYardTop);
    const [a,b]=[near,far];
    const shift=(p:PixelPoint,d:number,z=0):PixelPoint=>[p[0]+d,p[1],p[2]+z];
    faces.push(
      {points:[shift(a,-0.38),shift(a,0.38),shift(b,0.38),shift(b,-0.38)],tone:0.65},
      {points:[shift(a,0.38),shift(b,0.38),shift(b,0.55,-0.30),shift(a,0.55,-0.30)],tone:0.50},
    );
  };
  for(let x=-24.1;x<=-9.8;x+=1.8) roller(0,x);
  for(const lane of [-1,1]){
    for(let x=-8.3;x<parcelYardEnd;x+=1.83) {
      if(lane<0 && Math.abs(parcelYardPath(layout,1,x)-parcelYardPath(layout,-1,x))<0.36) continue;
      roller(lane,x);
    }
  }
  const support=(lane:number,x:number):void=>{
    const y=parcelYardPath(layout,lane,x);
    pixelBox(faces,[x-0.53,y-3.18,0],[1.06,0.78,2.72],{tone:0.59});
    pixelBox(faces,[x-0.53,y+2.40,0],[1.06,0.78,2.72],{tone:0.59});
    pixelBox(faces,[x-0.54,y-3.18,1.05],[1.08,6.35,0.47],{tone:0.48});
  };
  for(const x of [-15.4,-7.65]) support(0,x);
  for(const lane of [-1,1]) for(const x of [7.8,17.7]) support(lane,x);

  pixelBox(faces,[-26.9,-4.15,0],[7.3,0.86,8.45],{tone:0.57});
  pixelBox(faces,[-26.9,3.29,0],[7.3,0.86,8.45],{tone:0.57});
  pixelBox(faces,[-27.04,-4.35,8.45],[7.66,8.7,0.87],{tone:0.73});
  pixelBox(faces,[-27.3,-3.8,0],[0.58,7.6,8.5],{tone:0.48});
  for(const lane of [-1,1]){
    const y=parcelYardPath(layout,lane,parcelYardEnd);
    parcelYardReceiver(faces,19.25,y,layout==="parallel"?0.56:0.52);
  }
  if(layout==="parallel"){
    pixelBox(faces,[19,-10.8,9.61],[9.0,21.6,0.61],{tone:0.41});
  }else if(layout==="dogleg"){
    pixelBox(faces,[4.5,-15.3,0],[11.3,3.2,0.32],{tone:0.45});
    pixelBox(faces,[6.0,-14.7,0.32],[7.3,2,3.1],{tone:0.54});
    pixelBox(faces,[7.0,-14.73,1.25],[4.5,0.07,1.35],{tone:0.31});
  }
  pixelBox(faces,[-16.8,8.4,0],[8.2,4.2,1.2],{tone:0.49});
  pixelBox(faces,[-16.1,8.9,1.2],[3.1,2.92,2.6],{tone:0.59});
  pixelBox(faces,[-12.4,9.23,1.2],[2.7,2.4,1.5],{tone:0.51});
  return faces;
}
function parcelYardMotion(props:ParcelSwitchyardProps,time:number):PixelFace[]{
  const faces:PixelFace[]=[];
  const seconds=Math.max(6,Math.min(14,props.cycleSeconds));
  const clock=time/(seconds*1000)+0.16;
  const phase=clock-Math.floor(clock);
  const lane=(Math.floor(clock)+Math.round(props.seed))%2===0?-1:1;
  const switchPhase=parcelYardEase(phase/0.18);
  const guide=(2*switchPhase-1)*lane;
  const pivot: PixelPoint=[4.32,0,4.31];
  const reach=10.8;
  const gateAngle=guide*0.397;
  const tip: PixelPoint=[pivot[0]-Math.cos(gateAngle)*reach,-Math.sin(gateAngle)*reach,pivot[2]];
  pixelRod(faces,[pivot[0],pivot[1],3.05],[pivot[0],pivot[1],4.79],0.44,{tone:0.76},8);
  pixelRod(faces,pivot,tip,0.26,{tone:0.84,edge:true},6);
  pixelRod(faces,[pivot[0],pivot[1],3.82],[tip[0],tip[1],3.82],0.15,{tone:0.66},6);

  const entry=parcelYardStart+1.25;
  const exit=parcelYardEnd-0.95;
  const x=entry+(exit-entry)*phase;
  const {y,slope,normal}=parcelYardFrame(props.conveyor,lane,x);
  const parcel=Math.max(4.3,Math.min(5.8,props.parcelSize));
  // The parcel begins and ends inside the solid receiving covers.
  const load:PixelFace[]=[];
  pixelBox(load,[-parcel/2,-parcel*0.35,parcelYardTop],[parcel,parcel*0.7,parcel*0.66],{ink:"accent",tone:0.87});
  pixelBox(load,[-0.36,-parcel*0.35,parcelYardTop+parcel*0.66],[0.72,parcel*0.7,0.045],{ink:"accent",tone:0.46});
  pixelBox(load,[-0.36,parcel*0.35,parcelYardTop+0.07],[0.72,0.043,parcel*0.64],{ink:"accent",tone:0.54});
  faces.push(...load.map((face):PixelFace=>({
    ...face,points:face.points.map(([a,b,z]):PixelPoint=>[x+a*normal-b*slope,y+a*slope+b*normal,z]),
  })));
  return faces;
}
export const mount: Mount<ParcelSwitchyardProps> = (host, initial = {}) => {
  let props={...defaults,...initial};
  let stationary=parcelYardBuild(props.conveyor);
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
    const pixel=Math.max(3,Math.ceil(cssWidth/335),Math.ceil(cssHeight/280));
    canvas.width=Math.max(1,Math.floor(cssWidth/pixel));
    canvas.height=Math.max(1,Math.floor(cssHeight/pixel));
    Object.assign(canvas.style,{
      width:`${canvas.width*pixel}px`,height:`${canvas.height*pixel}px`,
      left:`${Math.floor((cssWidth-canvas.width*pixel)/2)}px`,top:`${Math.floor((cssHeight-canvas.height*pixel)/2)}px`,right:"auto",bottom:"auto",
    });
  }
  resize();
  const loop=createLoop({
    el:host,fps:12,paused:props.paused,time:props.time,still:2050,
    frame(time){
      scene.draw(stationary,parcelYardMotion(props,time),palette.colors,parcelYardView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw=()=>loop.redraw();
  let destroyed=false;
  return {
    update(next){
      const before=props;
      props={...props,...next};
      if(before.conveyor!==props.conveyor)stationary=parcelYardBuild(props.conveyor);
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
