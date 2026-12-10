import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelTugAndBargeProps extends MotionProps {
  /** Choose the cargo shown in the scene. */
  layout: "timber" | "freight" | "empty";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelTugAndBargeProps = {
  layout: "timber", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelTugAndBargeProps["layout"];

const view: PixelView = { yaw: 24, elevation: 29, bounds: [[-10,-4.25,-0.6],[10,4.25,3.9]] };

function build(m: DioramaModel): void {
  m.plot(20,8.5,0.55,0.32,1.1);
  for (const [x,y] of [[-7.6,-2.7],[7.8,2.7]] as const) {
    m.rod([x,y,0],[x,y,0.58],0.37,0.77);
    m.rod([x,y,0.55],[x,y,1.65],0.11,0.83);
    m.cone(x,y,1.52,0.31,0.46,0.8);
  }
}

function animate(m: DioramaModel, layout: Layout, t: number): void {
  const offset = 1.13*Math.sin(t*0.79);
  const bob = 0.14 + 0.12*Math.sin(t*1.7);
  const x = 4.15 + offset, raft = -3.58 + offset;
  const hull = (left: number, right: number, half: number, z: number, height: number, tone: number) =>
    m.prism([[left,-half*0.75],[left+0.5,-half],[right-0.95,-half],[right,0],[right-0.95,half],[left+0.5,half],[left,half*0.75]],z,height,tone);
  hull(x-2.25,x+2.12,1.24,bob,0.63,0.68);
  hull(x-2.02,x+1.87,1.11,bob+0.63,0.14,0.95);
  m.box(x-0.19,-0.84,bob+0.77,1.57,1.68,0.56,0.73);
  m.box(x-0.14,-0.77,bob+1.33,1.4,1.54,0.71,0.31);
  for (const y of [-0.79,0.68]) for (const dx of [-0.18,0.52,1.17]) m.box(x+dx,y,bob+1.26,0.12,0.13,0.87,0.94);
  m.box(x-0.33,-0.97,bob+2.04,1.84,1.94,0.18,0.95,true);
  m.rod([x-0.91,0,bob+0.78],[x-0.91,0,bob+2.32],0.32,0.83);
  m.rod([x-0.91,0,bob+2.02],[x-0.91,0,bob+2.28],0.34,0.92,true);
  const raftZ=0.16+0.08*Math.cos(t*1.7);
  hull(raft-3.18,raft+3,1.58,raftZ,0.51,0.72);
  m.rod([raft+2.8,0,raftZ+0.54],[x-2.1,0,bob+0.69],0.075,0.89);
  if (layout === "timber") {
    for (let i=-2; i<=2; i++) m.rod([raft-2.78,i*0.53,raftZ+0.78],[raft+2.23,i*0.53,raftZ+0.78],0.27,0.63+(i+2)*0.06);
    for (let i=-1;i<=1;i++) {
      const length = 2.31-0.16*Math.abs(i);
      m.rod([raft-2.60,i*0.56,raftZ+1.23],[raft+length,i*0.56,raftZ+1.23],0.28,0.78+i*0.09);
      m.rod([raft+length,i*0.56,raftZ+1.23],[raft+length+0.035,i*0.56,raftZ+1.23],0.19,0.49);
    }
    for (const dx of [-1.55,1.3]) {
      m.rod([raft+dx,-1.27,raftZ+0.91],[raft+dx,-0.80,raftZ+1.48],0.065,0.36);
      m.rod([raft+dx,-0.80,raftZ+1.48],[raft+dx,0.80,raftZ+1.48],0.065,0.36);
      m.rod([raft+dx,0.80,raftZ+1.48],[raft+dx,1.27,raftZ+0.91],0.065,0.36);
    }
  } else if (layout === "freight") {
    for (const dx of [-2.55,-0.15]) {
      m.box(raft+dx,-1.08,raftZ+0.51,2.12,2.16,1.13,0.83);
      m.box(raft+dx-0.02,-1.10,raftZ+1.58,2.16,2.2,0.12,0.49);
    }
  } else {
    for (const y of [-1.19,1.12]) m.box(raft-2.75,y,raftZ+0.51,5.05,0.15,0.33,0.85);
  }
  for (const side of [-1,1]) for (let i=0; i<3; i++) {
    const u = (t*0.6+i/3)%1;
    m.rod([raft-2.95-u*0.9,side*(1.4+u*0.34),0.018],[raft-3.21-u*1.05,side*(1.64+u*0.45),0.018],0.065,0.74-u*0.24);
  }
}

export const mount: Mount<PixelTugAndBargeProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
