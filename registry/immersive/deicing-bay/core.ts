import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface DeicingBayProps extends MotionProps {
  /** Axial bay, diagonal side stand or divided service apron. */
  apron: "nose" | "side" | "split";
  /** Portion of the near wing that the deicing boom covers. */
  sweep: number;
  /** Seconds for the boom to sweep out and back. */
  cycleSeconds: number;
}
export const defaults: DeicingBayProps = {
  apron: "side", sweep: 0.6, cycleSeconds: 11, paused: false, time: null, seed: 1,
};

type DeicingMap = (point: PixelPoint) => PixelPoint;
const deicingView: PixelView = { bounds: [[-34,-28,-2.6],[34,30,18.3]], ground: 0, yaw: 45, elevation: 33 };
const deicingPivot: PixelPoint = [2.8,20.2,4.55];
const deicingDeck = [[-32,-17],[-22,-26],[23,-25],[32,-17],[32,15],[23,27],[-20,27],[-32,17]] as const;

function deicingMapping(apron: DeicingBayProps["apron"]): DeicingMap {
  const theta = apron === "side" ? -1.03 : apron === "split" ? 0.23 : 0;
  const c=Math.cos(theta),s=Math.sin(theta);
  const ox=apron==="side"?-1:apron==="split"?-4:-3.5;
  const oy=apron==="side"?-5:apron==="split"?-6:-5.4;
  return ([x,y,z])=>[ox+x*c-y*s,oy+x*s+y*c,z];
}
function deicingPlane(faces: PixelFace[]): void {
  const sections = [[-18.7,0.48,0.69],[-15.5,1.88,1.62],[-9.6,2.48,2.2],[10.5,2.48,2.2],[14.8,1.9,1.78],[18,0.45,0.55]];
  const hull = sections.map(([x, width, height]) =>
    Array.from({length:8},(_,i):PixelPoint=>{
      const a=(i+0.5)*Math.PI/4;
      return [x!,Math.cos(a)*width!,4.48+Math.sin(a)*height!];
    }),
  );
  faces.push({points:hull[0]!,tone:0.58},{points:hull[hull.length-1]!,tone:0.78});
  for(let i=1;i<hull.length;i++){
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      faces.push({
        points:[hull[i-1]![j]!,hull[i]![j]!,hull[i]![k]!,hull[i-1]![k]!],
        tone:[0.7,0.92,0.86,0.68,0.62,0.48,0.52,0.58][j]!,
      });
    }
  }
  for(const sign of [-1,1]){
    const wing = [[-5.4,1.25],[5.3,1.25],[3.4,5.4],[-5.8,15.2],[-10.5,15.1],[-8.7,8.4]]
      .map(([x,y]):[number,number]=>[x!,y!*sign]);
    pixelPrism(faces,wing,2.77,1.02,{tone:0.89});
    pixelBox(faces,[-9.4,sign*15.0-0.25,3.7],[2.7,0.52,0.67],{tone:0.69});
    const tail = [[-18.1,0.33],[-12.3,0.55],[-15.8,5.6],[-19.7,5.45]]
      .map(([x,y]):[number,number]=>[x!,y!*sign]);
    pixelPrism(faces,tail,4.47,0.61,{tone:0.81});
    pixelRod(faces,[-5.4,sign*5.15,2.07],[0.75,sign*5.15,2.13],1.15,{tone:0.76},8);
    pixelRod(faces,[0.76,sign*5.15,2.13],[0.96,sign*5.15,2.13],0.77,{tone:0.28},8);
    pixelRod(faces,[-1.5,sign*2.1,2.7],[-1.5,sign*2.1,0.68],0.25,{tone:0.68},6);
    pixelRod(faces,[-1.5,sign*2.1-0.42,0.64],[-1.5,sign*2.1+0.42,0.64],0.65,{tone:0.51},8);
    for(let x=-9.1;x<=10.6;x+=2.23){
      faces.push({points:[[x,sign*2.339,4.75],[x+0.83,sign*2.339,4.75],[x+0.83,sign*2.339,5.12],[x,sign*2.339,5.12]],tone:0.33});
    }
    faces.push({points:[[11.2,sign*2.42,5.18],[14.75,sign*1.91,5.17],[14.08,sign*2.06,5.77],[11.8,sign*2.31,5.86]],tone:0.32});
  }
  for(const d of [-0.26,0.26]){
    faces.push({points:[[-17.75,d,5.14],[-10.7,d,6.14],[-15.35,d,10.0],[-18.39,d,10.1]],tone:d<0?0.73:0.79});
  }
  pixelRod(faces,[12.6,0,2.87],[12.6,0,0.67],0.22,{tone:0.67},6);
  pixelRod(faces,[12.6,-0.52,0.64],[12.6,0.52,0.64],0.65,{tone:0.49},8);
}
function deicingTruck(faces: PixelFace[]): void {
  const [x,y,z]=deicingPivot;
  for(const wheel of [-2.65,3.7]) for(const side of [-1,1]){
    pixelRod(faces,[x+wheel,y+side*1.7,0.75],[x+wheel,y+side*2.58,0.75],0.75,{tone:0.54},8);
  }
  pixelBox(faces,[x-4.9,y-2.22,0.68],[11.1,4.44,1.0],{tone:0.56});
  pixelBox(faces,[x-4.45,y-1.95,1.65],[6.5,3.90,1.85],{tone:0.65});
  pixelBox(faces,[x+2.74,y-2.05,1.65],[2.9,4.1,2.2],{tone:0.8});
  pixelBox(faces,[x+5.63,y-1.73,2.5],[0.06,3.46,0.92],{tone:0.31});
  pixelBox(faces,[x+3.15,y+2.08,2.59],[1.46,0.06,0.72],{tone:0.29});
  pixelRod(faces,[x,y-0.25,3.12],[x,y,z],0.94,{ink:"accent",tone:0.68},8);
}

function deicingApron(apron: DeicingBayProps["apron"], transform: DeicingMap): PixelFace[] {
  const faces: PixelFace[]=[];
  pixelPrism(faces,deicingDeck,-2.48,0.62,{tone:0.22});
  pixelPrism(faces,deicingDeck,-1.86,1.86,{tone:0.33});
  const local:PixelFace[]=[];
  const apronOutline = apron==="split"
    ? [[-25,-10],[20,-11],[25,-5],[24,12],[18,13],[-21,12],[-25,7]] as const
    : apron==="side"
      ? [[-21,-12],[13,-12],[20,-6],[21,9],[16,24],[-11,24],[-20,18],[-23,4]] as const
      : [[-22,-15],[20,-15],[24,-9],[24,13],[20,24],[-19,24],[-24,17],[-24,-8]] as const;
  pixelPrism(local,apronOutline,0.01,0.12,{tone:0.42});
  if(apron==="split"){
    pixelPrism(local,[[-12,15],[18,15],[21,21],[17,24],[-14,24],[-15,17]],0.01,0.18,{tone:0.47});
  }
  const mark=(x:number,y:number,w:number,d:number,tone:number):void=>pixelBox(local,[x,y,0.18],[w,d,0.04],{tone});
  mark(-11.4,-0.33,25.8,0.37,0.57);
  mark(14.15,-2.9,0.34,5.8,0.7);
  for(let i=0;i<8;i++){
    mark(-18.5+i*4.9,apron==="split"?14.0:18.3,2.9,0.42,0.61);
  }
  for(const [x,y] of [[-20,-11],[-13,-11],[-6,-11],[1,-11],[8,-11]] as const){
    mark(x,y,3.2,0.33,0.55);
  }
  for(const x of [-1.48,12.43]){
    for(const side of [-1,1]){
      pixelPrism(local,[[x-0.79,side*2.65],[x+0.79,side*2.65],[x+0.43,side*3.05],[x-0.43,side*3.05]],0.14,0.31,{tone:0.65});
    }
  }
  deicingPlane(local);
  deicingTruck(local);
  faces.push(...local.map((face):PixelFace=>({...face,points:face.points.map(transform)})));
  const [sx,sy]=apron==="side"?[-26,-15]:apron==="split"?[17,-21]:[13,-22];
  pixelBox(faces,[sx,sy,0.03],[10.6,5.6,0.28],{tone:0.52});
  pixelBox(faces,[sx+0.7,sy+0.55,0.31],[5.0,4.5,3.53],{tone:0.41});
  pixelBox(faces,[sx+0.5,sy+0.35,3.84],[5.45,4.9,0.56],{tone:0.71});
  for(let i=0;i<2;i++){
    pixelRod(faces,[sx+7.75+i*1.32,sy+2.85,0.33],[sx+7.75+i*1.32,sy+2.85,1.4],0.52,{tone:0.64},6);
  }
  return faces;
}

function deicingBoom(props: DeicingBayProps, time: number, transform: DeicingMap): PixelFace[] {
  const local:PixelFace[]=[];
  const seconds=Math.max(6,Math.min(18,props.cycleSeconds));
  const phase=time*2*Math.PI/(seconds*1000)+(props.seed%37)*0.035+0.52;
  const sweep=Math.max(0.35,Math.min(0.85,props.sweep));
  const span=0.55 + Math.sin(phase)*sweep*0.42;
  const x=0.45-8.45*span, y=2.2+12.9*span;
  const tip:PixelPoint=[x,y,6.65+span*1.28];
  const [px,py,pz]=deicingPivot;
  const dx=tip[0]-px,dy=tip[1]-py,dz=tip[2]-pz;
  const horizontal=Math.hypot(dx,dy),distance=Math.hypot(horizontal,dz);
  const lower=10.6,upper=9.1;
  const along=(lower*lower-upper*upper+distance*distance)/(2*distance);
  const normal=Math.sqrt(Math.max(0,lower*lower-along*along));
  const rise=(along*dz+normal*horizontal)/distance;
  const advance=(along*horizontal-normal*dz)/distance;
  const elbow:PixelPoint=[px+advance*dx/horizontal,py+advance*dy/horizontal,pz+rise];
  pixelRod(local,deicingPivot,elbow,0.51,{ink:"accent",tone:0.91},8);
  pixelRod(local,elbow,tip,0.34,{ink:"accent",tone:0.83},8);
  pixelRod(local,[elbow[0]-0.55,elbow[1],elbow[2]],[elbow[0]+0.55,elbow[1],elbow[2]],0.62,{ink:"accent",tone:0.72},8);
  pixelRod(local,[px-dx*0.013,py-dy*0.013,pz-0.32],
    [px+(elbow[0]-px)*0.72,py+(elbow[1]-py)*0.72,pz+(elbow[2]-pz)*0.72-0.66],
    0.22,{tone:0.62},6);
  pixelBox(local,[tip[0]-0.75,tip[1]-0.54,tip[2]-0.43],[1.50,1.10,0.77],{ink:"accent",tone:0.82});
  // The moving nozzle deliberately stops above the visible wing surface.
  const nozzle:PixelPoint=[tip[0],tip[1],tip[2]-0.41];
  const contact:PixelPoint=[x+0.2,y-0.05,3.83];
  for(const offset of [-0.6,0,0.6]){
    pixelRod(local,nozzle,[contact[0]+offset,contact[1]+offset*0.38,contact[2]],0.071,{tone:offset===0?0.64:0.35,edge:true},6);
  }
  return local.map((face):PixelFace=>({...face,points:face.points.map(transform)}));
}

export const mount: Mount<DeicingBayProps> = (host, initial={}) => {
  let props={...defaults,...initial};
  let transform=deicingMapping(props.apron);
  let apron=deicingApron(props.apron,transform);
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
    const pixel=Math.max(3,Math.ceil(cssWidth/335),Math.ceil(cssHeight/282));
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
      scene.draw(apron,deicingBoom(props,time,transform),palette.colors,deicingView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw=()=>loop.redraw();
  let destroyed=false;
  return {
    update(next){
      const before=props;
      props={...props,...next};
      if(before.apron!==props.apron){
        transform=deicingMapping(props.apron);
        apron=deicingApron(props.apron,transform);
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
