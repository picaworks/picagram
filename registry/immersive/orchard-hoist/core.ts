import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface OrchardHoistProps extends MotionProps {
  /** Retaining wall, supported packing loft or stepped orchard. */
  orchard: "wall" | "loft" | "split";
  /** Height of the upper loading deck above the orchard path. */
  rise: number;
  /** Seconds for one rise and return. */
  cycleSeconds: number;
}
export const defaults: OrchardHoistProps = {
  orchard:"wall",rise:5.8,cycleSeconds:10,paused:false,time:null,seed:1,
};
const orchardHoistView:PixelView={bounds:[[-16.3,-11.3,-1.8],[16.3,11,16.35]],ground:0,yaw:45,elevation:32};
const orchardHoistX=2.65;
const orchardHoistY=2.45;
const orchardHoistRadius=1.05;
const orchardHoistPulley=13.25;
const orchardCrateZ=0.4;

function orchardHoistRise(value:number):number{
  return Math.max(4.4,Math.min(7.2,value));
}
function orchardHoistTree(out:PixelFace[],x:number,y:number,z:number,size:number):void{
  const fork:PixelPoint=[x-size*0.12,y+size*0.08,z+size*0.65];
  pixelRod(out,[x,y,z],fork,0.095*size,{tone:0.58},6);
  const canopy=(cx:number,cy:number,cz:number,span:number,h:number):void=>{
    const ridge:PixelPoint=[cx+span*0.13,cy,cz+h];
    const low:PixelPoint=[cx,cy,cz-h*0.65];
    const ring:PixelPoint[]=Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7;
      return [cx+Math.cos(a)*span*(0.86+i%2*0.14),cy+Math.sin(a)*span*0.83,cz+(i%3-1)*h*0.21];
    });
    for(let i=0;i<ring.length;i++){
      const a=ring[i]!,b=ring[(i+1)%ring.length]!;
      out.push({points:[a,b,ridge],tone:0.48+(i%3)*0.062},{points:[b,a,low],tone:0.39+(i%2)*0.046});
    }
  };
  for(const [dx,dy,dz,span] of [[-0.44,0.08,0.87,0.43],[0.44,-0.02,0.94,0.48],[-0.03,-0.1,1.21,0.53]] as const){
    const branch:PixelPoint=[x+dx*size,y+dy*size,z+dz*size];
    pixelRod(out,fork,branch,0.055*size,{tone:0.53},6);
    canopy(branch[0],branch[1],branch[2],span*size,size*0.31);
  }
}
function orchardHoistBuild(props:OrchardHoistProps):PixelFace[]{
  const out:PixelFace[]=[];
  const rise=orchardHoistRise(props.rise);
  const loft=props.orchard==="loft",split=props.orchard==="split";
  const slab=loft?[[-15.2,-7.4],[-11.5,-10.5],[9,-10.5],[15.4,-6.45],[15.4,6.25],[10.5,10.15],[-10.7,10.15],[-15.3,6.35]] as const:
    split?[[-15.3,-7.2],[-9,-10.4],[11.7,-10.2],[15.5,-5.9],[15.4,7.3],[10.5,10.15],[-11.1,10.15],[-15.5,6.6]] as const:
      [[-15.0,-6.95],[-10.4,-10.45],[9.3,-10.4],[15.4,-6.1],[15.4,6.35],[10.4,10.08],[-11.2,10.1],[-15.3,6.2]] as const;
  pixelPrism(out,slab,-1.6,0.57,{tone:0.26});
  pixelPrism(out,slab,-1.03,1.03,{tone:0.35});
  const lane=loft?[[-9.8,3.0],[-7.2,1.15],[8.85,1.18],[10.4,4.8],[7.6,6.18],[-10.0,6.18]] as const:
    [[-11.6,5.6],[-9.0,2.35],[-2.0,1.31],[8.35,1.25],[11.6,4.45],[9.8,7.1],[-8.3,8.37]] as const;
  pixelPrism(out,lane,0.02,0.12,{tone:0.44});
  pixelBox(out,[orchardHoistX-2.35,orchardHoistY-1.70,0.13],[4.7,3.55,0.25],{tone:0.58});
  const deck:readonly (readonly [number,number])[]=split?[[-6.7,-9],[6.5,-9.2],[11.4,-6.2],[10.5,-1.4],[5.7,0.34],[-6.7,0.34]]:
    [[-8.6,-8.9],[8.65,-8.9],[9.45,-7.5],[9.45,0.34],[-8.6,0.34]];
  if(loft){
    for(const [x,y] of [[-8.15,-8.45],[8.3,-8.45],[-8.15,-0.44],[8.3,-0.44]] as const){
      pixelBox(out,[x,y,0],[0.75,0.68,rise-0.54],{tone:0.57});
      pixelBox(out,[x-0.23,y-0.19,0],[1.2,1.03,0.31],{tone:0.49});
    }
    pixelBox(out,[-8.4,-0.31,rise-0.86],[17.65,0.32,0.37],{tone:0.62});
    pixelPrism(out,deck,rise-0.54,0.54,{tone:0.62});
    for(let i=0;i<7;i++)pixelBox(out,[-7.95+i*2.43,-4.6,rise+0.008],[2.25,4.62,0.025],{tone:i%2===0?0.49:0.56});
  }else{
    pixelPrism(out,deck,0,rise-0.46,{tone:split?0.43:0.46});
    pixelPrism(out,deck,rise-0.46,0.46,{tone:0.55});
    for(const f of [0.28,0.58]){
      const z=rise*f;
      out.push({points:[[-6.7,0.346,z],[5.7,0.346,z],[5.7,0.346,z+0.21],[-6.7,0.346,z+0.21]],tone:0.61});
    }
  }
  if(split){
    pixelPrism(out,[[-13.8,-4.45],[-7,-7.5],[-6.69,-2.12],[-7.69,4.81],[-11.45,5.55],[-14.15,3.8]],0,2.15,{tone:0.40});
    for(let i=0;i<8;i++)pixelBox(out,[-7.22,0.35+i*0.87,0],[2.26,0.9,rise*(8-i)/8],{tone:0.55-(i%2)*0.035});
    orchardHoistTree(out,-10.15,-1.35,2.15,3.15);
    orchardHoistTree(out,12.2,-3.75,0,3.2);
  }else if(loft){
    for(const x of [-6.78,6.19])pixelBox(out,[x,-8.64,rise],[0.57,4.04,3.0],{tone:0.57});
    pixelBox(out,[-6.8,-8.64,rise],[13.55,0.38,3.05],{tone:0.42});
    pixelBox(out,[-7.08,-8.69,rise+3.05],[14.1,4.32,0.46],{tone:0.69});
    orchardHoistTree(out,-11.65,2.35,0,3.45);
    orchardHoistTree(out,11.3,-3.8,0,3.2);
  }else{
    orchardHoistTree(out,-10.65,1.95,0,3.65);
    orchardHoistTree(out,-5.6,-4.8,rise,3.35);
    orchardHoistTree(out,10.4,-3.95,0,3.30);
  }
  for(const [x,y] of [[-3.74,-4.65],[-1.28,-5.12],[5.52,-4.0]] as const){
    pixelBox(out,[x,y,rise],[1.65,1.34,0.93],{tone:0.47});
    pixelBox(out,[x,y-0.04,rise+0.73],[1.66,0.07,0.12],{tone:0.65});
  }
  const x=orchardHoistX;
  pixelBox(out,[x-1.12,-2.35,rise],[2.24,1.85,0.35],{tone:0.57});
  pixelBox(out,[x-0.53,-1.97,rise+0.35],[1.06,1.08,14.36-rise-0.35],{tone:0.5});
  pixelBox(out,[x-0.57,-2.21,14.17],[1.14,5.27,0.77],{tone:0.67});
  pixelRod(out,[x,-1.48,11.28],[x,0.95,14.28],0.275,{tone:0.59},6);
  for(const side of [-1,1]){
    pixelBox(out,[x+side*0.44-0.12,1.23,orchardHoistPulley-0.2],[0.24,0.41,1.24],{tone:0.61});
  }
  pixelRod(out,[x-0.73,orchardHoistY-orchardHoistRadius,orchardHoistPulley],
    [x+0.73,orchardHoistY-orchardHoistRadius,orchardHoistPulley],0.30,{tone:0.63},8);
  pixelRod(out,[x,orchardHoistY-2*orchardHoistRadius,orchardHoistPulley],
    [x,orchardHoistY-2*orchardHoistRadius,rise+0.92],0.101,{tone:0.65,edge:true},6);
  pixelRod(out,[x-0.65,orchardHoistY-2*orchardHoistRadius,rise+0.88],
    [x+0.65,orchardHoistY-2*orchardHoistRadius,rise+0.88],0.37,{tone:0.50},8);
  pixelBox(out,[x-0.83,-1.01,rise+0.44],[1.66,1.29,0.35],{tone:0.58});
  return out;
}

function orchardHoistLoad():PixelFace[]{
  const faces:PixelFace[]=[];
  const box=(x:number,y:number,z:number,w:number,d:number,h:number,tone:number):void=>
    pixelBox(faces,[x,y,z],[w,d,h],{ink:"accent",tone});
  for(const x of [-1.73,1.28])box(x,-1.57,0,0.45,3.14,0.29,0.64);
  box(-2.08,-1.61,0.29,4.16,3.22,0.27,0.73);
  for(const x of [-2.08,1.78])for(const y of [-1.61,1.31])box(x,y,0.56,0.30,0.30,1.71,0.84);
  for(const z of [0.63,1.19,1.75]){
    for(const y of [-1.59,1.35])box(-2.0,y,z,4.0,0.23,0.38,z===1.19?0.68:0.86);
    for(const x of [-2.02,1.79])box(x,-1.44,z,0.23,2.88,0.38,z===1.19?0.68:0.83);
  }
  for(const [x,y,size] of [[-1.19,-0.47,0.55],[-0.07,-0.61,0.59],[1.06,-0.52,0.61],[-0.6,0.58,0.60],[0.63,0.62,0.59]] as const){
    const mid=1.96;
    const rim:PixelPoint[]=Array.from({length:6},(_,i)=>[x+Math.cos(i*Math.PI/3)*size,y+Math.sin(i*Math.PI/3)*size,mid]);
    const tip:PixelPoint=[x-0.1,y,mid+size*0.72];
    for(let i=0;i<6;i++){
      faces.push({points:[rim[i]!,rim[(i+1)%6]!,tip],ink:"accent",tone:0.75+(i%3)*0.08});
    }
  }
  for(const side of [-1,1]){
    pixelRod(faces,[side*1.91,side*1.15,2.23],[0,0,3.72],0.103,{tone:0.77,edge:true},6);
  }
  pixelRod(faces,[0,0,3.61],[0,0,3.94],0.18,{tone:0.76},6);
  return faces;
}

function orchardHoistMotion(props:OrchardHoistProps,time:number,load:PixelFace[]):PixelFace[]{
  const seconds=Math.max(7,Math.min(16,props.cycleSeconds));
  const phase=(time/(seconds*1000)+0.112+(props.seed%29)*0.0024)%1;
  const q=phase<0.5?phase*2:(1-phase)*2;
  const t=Math.max(0,Math.min(1,(q-0.045)/0.91));
  const travel=t*t*(3-2*t)*orchardHoistRise(props.rise);
  const x=orchardHoistX,y=orchardHoistY,z=orchardHoistPulley;
  const faces=load.map((face):PixelFace=>({...face,points:face.points.map(([a,b,c]):PixelPoint=>[x+a,y+b,orchardCrateZ+travel+c])}));
  pixelRod(faces,[x,y,orchardCrateZ+travel+3.87],[x,y,z],0.12,{tone:0.73,edge:true},6);
  const rotate=-travel/orchardHoistRadius;
  const pulleyPoint=(angle:number,r:number):PixelPoint=>[x+0.38,y-orchardHoistRadius+Math.cos(angle)*r,z+Math.sin(angle)*r];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    const r=orchardHoistRadius;
    faces.push({points:[pulleyPoint(a,r),pulleyPoint(b,r),pulleyPoint(b,r-0.23),pulleyPoint(a,r-0.23)],tone:0.70});
  }
  for(let i=0;i<3;i++){
    const angle=rotate+i*Math.PI*2/3;
    pixelRod(faces,pulleyPoint(angle,0.12),pulleyPoint(angle,orchardHoistRadius-0.15),0.107,{tone:0.77,edge:true},6);
  }
  return faces;
}

export const mount: Mount<OrchardHoistProps> = (host, initial = {}) => {
  let props={...defaults,...initial};
  let field=orchardHoistBuild(props);
  const crate=orchardHoistLoad();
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
    const pixel=Math.max(3,Math.ceil(cssWidth/335),Math.ceil(cssHeight/285));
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
    el:host,fps:12,paused:props.paused,time:props.time,still:1200,
    frame(time){
      scene.draw(field,orchardHoistMotion(props,time,crate),palette.colors,orchardHoistView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw=()=>loop.redraw();
  let destroyed=false;
  return {
    update(next){
      const before=props;
      props={...props,...next};
      if(before.orchard!==props.orchard||before.rise!==props.rise)field=orchardHoistBuild(props);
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
