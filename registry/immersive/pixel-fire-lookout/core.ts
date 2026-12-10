import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelFireLookoutProps extends MotionProps {
  /** Choose the lookout setting shown in the scene. */
  layout: "ridge" | "headland" | "forest";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelFireLookoutProps = {
  layout: "ridge", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelFireLookoutProps["layout"];

const view: PixelView = { yaw: 32, elevation: 22, bounds: [[-6,-4,-0.8],[6,4,11.4]] };

function fir(m: DioramaModel, x: number, y: number, height: number): void {
  m.box(x-0.13,y-0.13,0,0.26,0.26,height,0.62);
  m.cone(x,y,height*0.19,height*0.25,height*0.57,0.58);
  m.cone(x,y,height*0.47,height*0.18,height*0.54,0.76);
}

function build(m: DioramaModel, layout: Layout): void {
  m.plot(12,8,0.7,0.52,1.4);
  const floor = layout === "headland" ? 4.3 : 5.5;
  m.box(-2.45,-1.75,floor,4.9,3.5,0.38,0.87);
  for (const x of [-1.9,1.9]) {
    for (const y of [-1.25,1.25]) m.rod([x*1.25,y*1.4,0],[x,y,floor],0.17,0.88);
    m.rod([x*1.2,-1.65,0.65],[x,1.25,floor-0.3],0.10,0.78);
    m.rod([x*1.2,1.65,0.65],[x,-1.25,floor-0.3],0.10,0.78);
  }
  for (const y of [-1.25,1.25]) {
    m.rod([-2.2,y*1.2,0.7],[1.9,y,floor-0.2],0.12,0.67);
    m.rod([2.2,y*1.2,0.7],[-1.9,y,floor-0.2],0.12,0.67);
  }
  m.box(-1.75,-1.25,floor+0.38,3.5,2.5,0.8,0.69);
  m.box(-1.71,-1.21,floor+1.18,3.42,2.42,1.12,0.27);
  for (const x of [-1.73,0,1.61]) for (const y of [-1.24,1.12]) m.box(x,y,floor+1.15,0.15,0.15,1.2,0.96);
  m.box(-2,-1.5,floor+2.33,4,3,0.22,0.83);
  const apex: PixelPoint = [0,0,floor+3.45];
  const rim: PixelPoint[] = [[-2.13,-1.62,floor+2.5],[2.13,-1.62,floor+2.5],[2.13,1.62,floor+2.5],[-2.13,1.62,floor+2.5]];
  rim.forEach((p,i) => m.face([p,rim[(i+1)%4]!,apex],0.78));
  for (const y of [1.02,1.76]) m.rod([3.32,y,0.1],[1.89,y,floor],0.065,0.82);
  for (let i=1; i<=8; i++) {
    const t = i/9, x = 3.32-1.43*t;
    m.rod([x,1.02,floor*t],[x,1.76,floor*t],0.075,0.82);
  }
  m.rod([-0.7,0.1,floor+2.8],[-0.7,0.1,floor+5.65],0.09,0.89);
  if (layout === "headland") {
    m.cone(-3.6,0.8,0,1.45,1.3,0.66);
    m.cone(-4.3,-1.1,0,1.12,1.1,0.56);
  } else {
    fir(m,-3.9,-0.4,4.5); fir(m,3.85,-1.8,3.3);
    if (layout === "forest") { fir(m,-2.9,-2.6,5.1); fir(m,-4.3,1.8,2.9); fir(m,4.3,0,4.1); }
  }
}

function animate(m: DioramaModel, layout: Layout, t: number): void {
  const top = (layout === "headland" ? 4.3 : 5.5)+5.55;
  const ribbon = (i: number, lower: boolean): PixelPoint => {
    const u=i/7;
    return [-0.7+u*3.25,0.1+u*0.85*Math.sin(5*u-t*3.4),top-u*0.35+(lower?-1.22+0.32*u:0)+0.22*u*Math.cos(5*u-t*3.4)];
  };
  for (let i=0; i<7; i++) m.face([ribbon(i,false),ribbon(i+1,false),ribbon(i+1,true),ribbon(i,true)],0.96,true);
}

export const mount: Mount<PixelFireLookoutProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
