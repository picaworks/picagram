import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface PixelSnowlineTraverseProps extends MotionProps {
  /** Open incline, a bowl or a pass between unequal shoulders. */
  terrain: "ridge" | "bowl" | "saddle";
  /** Sideward reach of the skier's turns in scene units. */
  turnSweep: number;
  /** Seconds for one descent. */
  cycleSeconds: number;
}
export const defaults: PixelSnowlineTraverseProps = {
  terrain: "ridge", turnSweep: 4, cycleSeconds: 9, paused: false, time: null, seed: 1,
};

type SnowHeight = (x: number, y: number) => number;
type SnowXY = readonly [x: number, y: number];
const snowlineX = [-13.4, -9, -4.5, 0, 4.5, 9, 13.4];
const snowlineY = [-10, -7, -2, 3, 7.4, 10.4];
const snowlineView: PixelView = { bounds: [[-13.5,-10.1,-2.3],[13.5,10.5,12.3]], ground: -2.2, yaw: 45, elevation: 34 };
const snowlineRibs = {
  ridge: [5.8, 8.4, 8.8, 8.2, 7.3, 6.9, 5.8],
  bowl: [8.3, 9.35, 7.35, 6.4, 7.15, 8.95, 7.6],
  saddle: [6.7, 9.9, 8.9, 6.8, 7.2, 8.5, 6.4],
} as const;

function snowlineTerrain(layout: PixelSnowlineTraverseProps["terrain"]): { faces: PixelFace[]; height: SnowHeight } {
  const faces: PixelFace[] = [];
  const columns = snowlineX.length - 1;
  const rows = snowlineY.length - 1;
  const grid = snowlineY.map((y, j) => snowlineX.map((x, i): PixelPoint => {
    const lower = [1.0,0.72,0.51,0.30,0.13,0][j]!;
    const side = Math.abs(x) / 13.4;
    const variation = layout === "bowl" ? 1.1 * side * Math.sin(j * 0.55) :
      layout === "saddle" ? 0.63 * Math.cos(i * 1.05 - j * 0.42) * (1 - lower) : 0.32 * (x / 13.4) * j;
    return [x, y, 0.9 + lower * snowlineRibs[layout][i]! + variation];
  }));
  const height: SnowHeight = (x, y) => {
    let i = 0;
    let j = 0;
    while (i < columns - 1 && x > snowlineX[i+1]!) i++;
    while (j < rows - 1 && y > snowlineY[j+1]!) j++;
    const a = grid[j]![i]!, b = grid[j]![i+1]!, c = grid[j+1]![i+1]!, d = grid[j+1]![i]!;
    const u = Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
    const v = Math.max(0,Math.min(1,(y-a[1])/(d[1]-a[1])));
    return v <= u ? a[2]*(1-u)+b[2]*(u-v)+c[2]*v : a[2]*(1-v)+c[2]*u+d[2]*(v-u);
  };
  for (let j=0;j<rows;j++) {
    for (let i=0;i<columns;i++) {
      const a=grid[j]![i]!,b=grid[j]![i+1]!,c=grid[j+1]![i+1]!,d=grid[j+1]![i]!;
      const outcrop=(j===0 && (i<2||i>3)) || ((i===0||i===columns-1)&&j%3===1);
      const tone=outcrop?0.40:0.7;
      const delta=layout==="ridge"?0.017:0.029;
      faces.push({points:[a,b,c],tone:tone+(i%3)*delta},{points:[a,c,d],tone:tone-(j%3)*delta});
    }
  }
  const perimeter=[
    ...grid[0]!,
    ...grid.slice(1).map(row=>row[columns]!),
    ...[...grid[rows]!].reverse().slice(1),
    ...grid.slice(1,rows).reverse().map(row=>row[0]!),
  ];
  for(let i=0;i<perimeter.length;i++){
    const a=perimeter[i]!,b=perimeter[(i+1)%perimeter.length]!;
    const rim=(p:PixelPoint,z:number):PixelPoint=>[p[0],p[1],z];
    faces.push(
      {points:[a,b,rim(b,-0.58),rim(a,-0.58)],tone:0.32 + (i%3)*0.028},
      {points:[rim(a,-0.58),rim(b,-0.58),rim(b,-1.15),rim(a,-1.15)],tone:0.47},
      {points:[rim(a,-1.15),rim(b,-1.15),rim(b,-2.2),rim(a,-2.2)],tone:0.21},
    );
  }
  const banks = layout==="bowl" ? [[-9.8,2,2.6],[8.5,-1.7,2.3],[-6,-8.9,1.45],[6,8.9,1.3]] :
    layout==="saddle" ? [[-9,-6.6,2.2],[8.7,-5,2.5],[-5.4,-9,1.38],[6.2,9.3,1.1]] :
      [[-8.7,-6.3,2],[8.6,1.4,1.5],[-6,-8.8,1.45],[6.65,9.1,1.2]];
  for(const [ax,by,scale] of banks){
    const x=ax!,y=by!,w=scale!;
    const rim: SnowXY[]=[[x-w,y-0.55*w],[x-0.27*w,y-0.82*w],[x+0.72*w,y-0.39*w],[x+w,y+0.3*w],[x-0.46*w,y+0.72*w]];
    const stone: PixelPoint=[x-w*0.25,y+w*0.12,height(x,y)+w*0.85];
    for(let i=0;i<rim.length;i++){
      const a=rim[i]!,b=rim[(i+1)%rim.length]!;
      faces.push({points:[[...a,height(...a)],[...b,height(...b)],stone],tone:i<2?0.72:0.43+(i%2)*0.13});
    }
  }
  const outcrops: SnowXY[] = layout==="ridge" ? [[-11,4], [10,6.25]] : [[-11.2,5.15], [10.1,4.85]];
  for(const [x,y] of outcrops) {
    const footprint: SnowXY[] = [[x-0.58,y-0.32],[x+0.15,y-0.52],[x+0.73,y-0.16],[x+0.53,y+0.48],[x-0.41,y+0.39]];
    const z=Math.min(...footprint.map(([a,b])=>height(a,b)));
    pixelPrism(faces,footprint,z-0.25,0.86,{tone:0.50});
  }
  return { faces,height };
}

function snowlineRoute(u: number, props: PixelSnowlineTraverseProps): SnowXY {
  const amplitude=Math.max(2.5,Math.min(4.5,props.turnSweep));
  const offset=(props.seed%23-5)*0.022;
  const swing = Math.sin(u*Math.PI*3.45+offset)*Math.sin(u*Math.PI);
  return [-3.5+7.1*u+amplitude*swing,-9.85+20.08*u];
}
function snowlineTrace(out: PixelFace[], phase: number, props: PixelSnowlineTraverseProps, height: SnowHeight): void {
  const count=72;
  for(let i=0;i<count;i++){
    const p=i/count;
    const boundary=p<phase?phase:1;
    const q=Math.min((i+1)/count,boundary);
    const age=(phase-p+1)%1;
    if(q<=p||age>0.43) continue;
    const [x,y]=snowlineRoute(p,props);
    const [u,v]=snowlineRoute(q,props);
    const d=Math.hypot(u-x,v-y)||1;
    const dx=-(v-y)/d,dy=(u-x)/d;
    const pin=(a:number,b:number):PixelPoint=>[a,b,height(a,b)+0.035];
    const strength=0.45+0.10*age/0.43;
    // A narrow impression follows exactly the route behind both skis.
    for(const side of [-0.29,0.29]){
      const lo=side-0.105,hi=side+0.105;
      out.push({points:[pin(x+lo*dx,y+lo*dy),pin(u+lo*dx,v+lo*dy),pin(u+hi*dx,v+hi*dy),pin(x+hi*dx,y+hi*dy)],tone:strength});
    }
  }
}
function snowlineSkier(out: PixelFace[], phase: number, props: PixelSnowlineTraverseProps, height: SnowHeight): void {
  // The entry and exit are shortened by the edge banks.
  const opacity=Math.max(0,Math.min(1,phase/0.075,(1-phase)/0.075));
  if(opacity<=0.035) return;
  const [x,y]=snowlineRoute(phase,props);
  const [a,b]=snowlineRoute(phase+0.001,props);
  const len=Math.hypot(a-x,b-y)||1;
  const fx=(a-x)/len,fy=(b-y)/len;
  const lay=(s:number,d:number):SnowXY=>[x+s*fx-d*fy,y+s*fy+d*fx];
  const snow=(s:number,d:number,dz:number):PixelPoint=>{
    const [px,py]=lay(s,d);
    return [px,py,height(px,py)+dz];
  };
  const pin=(s:number,d:number,z:number):PixelPoint=>[...lay(s,d),z];
  const lean=Math.sin(phase*Math.PI*3.45+0.055)*0.52;
  const base=height(x,y);
  for(const side of [-0.29,0.29]){
    const front=snow(1.55,side,0.2),back=snow(-1.24,side,0.065);
    const heel=snow(-0.15,side,0.095),toe=snow(0.64,side,0.093);
    pixelRod(out,back,heel,0.116,{ink:"accent",tone:0.7*opacity,edge:true},6);
    pixelRod(out,heel,toe,0.117,{ink:"accent",tone:0.84*opacity,edge:true},6);
    pixelRod(out,toe,front,0.116,{ink:"accent",tone:0.83*opacity,edge:true},6);
    const knee=pin(0.48,side*0.76+lean*0.31,base+1.0);
    const hip=pin(-0.39,side*0.65+lean*0.65,base+1.76);
    pixelRod(out,snow(0.05,side,0.19),knee,0.17,{ink:"accent",tone:0.70*opacity},6);
    pixelRod(out,knee,hip,0.24,{ink:"accent",tone:0.77*opacity},6);
  }
  const shoulder=pin(0.55,lean,base+2.68);
  const cap=pin(0.91,lean*1.02,base+3.23);
  pixelRod(out,pin(-0.42,lean*0.65,base+1.7),shoulder,0.5,{ink:"accent",tone:0.89*opacity},6);
  pixelRod(out,pin(0.65,lean,base+2.76),cap,0.34,{ink:"accent",tone:0.97*opacity},6);
  for(const side of [-1,1]){
    const elbow=pin(0.26,lean+side*0.67,base+2.22);
    const grip=pin(0.99,lean+side*0.82,base+1.9);
    pixelRod(out,pin(0.42,lean+side*0.3,base+2.53),elbow,0.152,{ink:"accent",tone:0.74*opacity},6);
    pixelRod(out,elbow,grip,0.135,{ink:"accent",tone:0.75*opacity},6);
    pixelRod(out,grip,snow(-1.05,lean+side*1.22,0.2),0.057,{ink:"accent",tone:0.68*opacity,edge:true},6);
  }
}

export const mount: Mount<PixelSnowlineTraverseProps> = (host, initial={}) => {
  let props={...defaults,...initial};
  let terrain=snowlineTerrain(props.terrain);
  const attrs=hostAttributes(host);
  attrs.set("role",null);
  attrs.set("aria-label",null);
  attrs.set("aria-hidden","true");
  let redraw=():void=>{};
  const surface=createCanvas(host,{autoSize:false,css:"image-rendering:pixelated",onResize:()=>{resize();redraw();}});
  const renderer=createPixelScene(surface.canvas);
  const palette=watchPalette(host,()=>redraw());
  function resize():void {
    const {cssWidth,cssHeight,canvas}=surface;
    const pixel=Math.max(3,Math.ceil(cssWidth/340),Math.ceil(cssHeight/280));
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
    el:host,fps:12,paused:props.paused,time:props.time,still:4000,
    frame(time) {
      const seconds=Math.max(7,Math.min(15,props.cycleSeconds));
      const phase=(0.145+time/(seconds*1000))%1;
      const moving:PixelFace[]=[];
      snowlineTrace(moving,phase,props,terrain.height);
      snowlineSkier(moving,phase,props,terrain.height);
      renderer.draw(terrain.faces,moving,palette.colors,snowlineView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw=()=>loop.redraw();
  let destroyed=false;
  return {
    update(next){
      const before=props;
      props={...props,...next};
      if(before.terrain!==props.terrain) terrain=snowlineTerrain(props.terrain);
      palette.refresh();
      loop.update({paused:props.paused,time:props.time});
      loop.redraw();
    },
    destroy() {
      if(destroyed)return;
      destroyed=true;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
