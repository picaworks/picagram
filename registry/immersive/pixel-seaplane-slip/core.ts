import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelSeaplaneSlipProps extends MotionProps {
  /** Choose the mooring shown in the scene. */
  layout: "pier" | "boathouse" | "buoys";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelSeaplaneSlipProps = {
  layout: "pier", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelSeaplaneSlipProps["layout"];

const view: PixelView = { yaw: 35, elevation: 27, bounds: [[-7,-5.5,-0.6],[7,5.5,4.8]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(14,11,0.52,0.32,1.12);
  const dockY=-3.6;
  m.box(-6.45,dockY-0.66,0.33,10.29,1.32,0.24,0.83);
  for (let i=0;i<14;i++) m.box(-6.34+i*0.72,dockY-0.62,0.57,0.065,1.24,0.04,0.49);
  for (const x of [-6.03,-1.41,3.45]) for (const side of [-1,1]) {
    m.rod([x,dockY+side*0.53,0],[x,dockY+side*0.53,0.77],0.15,0.73);
  }
  if (layout === "boathouse") {
    m.box(-6.18,-4.6,0.13,2.91,2.15,1.7,0.70);
    for (const y of [-4.83,-2.23]) m.face([[-6.43,y,1.8],[-3.00,y,1.8],[-3.00,-3.53,2.83],[-6.43,-3.53,2.83]],0.88);
    m.box(-5.51,-2.43,0.27,1.33,0.05,1.25,0.36);
  }
  if (layout === "buoys") for (const [x,y] of [[-5.67,2.22],[5.47,-1.7]] as const) {
    m.rod([x,y,0.01],[x,y,0.53],0.46,0.73);
    m.cone(x,y,0.5,0.34,0.93,0.90);
  }
}

function animate(m: DioramaModel, _layout: Layout,t: number): void {
  const bob=0.14*Math.sin(t*1.55),roll=0.08*Math.sin(t*1.33),yaw=0.13*Math.sin(t*1.05);
  const p=(x: number,y: number,z: number): PixelPoint => [
    x*Math.cos(yaw)-y*Math.sin(yaw)+0.46*Math.sin(t*0.93),
    0.72+x*Math.sin(yaw)+y*Math.cos(yaw),z+bob+y*roll,
  ];
  for (const side of [-1,1]) {
    const y=side*1.04;
    m.rod(p(-1.86,y,0.45),p(2.02,y,0.45),0.27,0.69);
    m.face([p(1.83,y-0.25,0.47),p(2.65,y,0.59),p(1.83,y+0.25,0.47)],0.91);
    for (const x of [-1.1,1.16]) m.rod(p(x,y,0.60),p(x,side*0.35,1.39),0.09,0.75);
  }
  const cross = (x: number,width: number,bottom: number,top: number): PixelPoint[] =>
    [p(x,-width,bottom),p(x,width,bottom),p(x,width*0.92,top),p(x,-width*0.92,top)];
  const sections=[cross(-3.38,0.16,1.70,1.98),cross(-1.30,0.45,1.25,2.07),cross(0.60,0.65,1.24,2.33),cross(2.33,0.43,1.38,2.07),cross(2.64,0.24,1.54,1.93)];
  for (let i=1;i<sections.length;i++) for (let j=0;j<4;j++) {
    const k=(j+1)%4;
    m.face([sections[i-1]![j]!,sections[i]![j]!,sections[i]![k]!,sections[i-1]![k]!],0.82);
  }
  m.face(sections[4]!,0.73);
  for (const side of [-1,1]) {
    m.face([p(-0.93,side*0.50,2.04),p(0.44,side*0.64,2.25),p(0.92,side*0.38,3.16),p(-0.52,side*0.38,3.16)],0.39);
    m.rod(p(-0.45,side*0.53,1.39),p(-0.2,side*3.20,3.18),0.074,0.69);
    m.face([p(-2.92,side*0.11,1.93),p(-3.27,side*1.35,1.96),p(-2.36,side*1.19,1.96),p(-1.89,side*0.18,1.95)],0.87);
  }
  m.face([p(0.44,-0.64,2.25),p(0.44,0.64,2.25),p(0.92,0.38,3.16),p(0.92,-0.38,3.16)],0.42);
  m.face([p(-1.00,-4.2,3.19),p(0.43,-4.25,3.19),p(0.96,-3.64,3.19),p(0.96,3.64,3.19),p(0.43,4.25,3.19),p(-1,4.2,3.19)],0.92,true);
  m.face([p(-3.23,0,1.89),p(-3.34,0,3.05),p(-2.81,0,3.01),p(-1.95,0,1.99)],0.87,true);
  const blade=t*8.6;
  m.rod(p(2.78,-0.90*Math.sin(blade),1.76-0.90*Math.cos(blade)),p(2.78,0.90*Math.sin(blade),1.76+0.90*Math.cos(blade)),0.085,0.87);
}

export const mount: Mount<PixelSeaplaneSlipProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
