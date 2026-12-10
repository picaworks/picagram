import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelSandhillRoostProps extends MotionProps {
  /** Choose the flock arrangement shown in the scene. */
  layout: "pair" | "flock" | "island";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelSandhillRoostProps = {
  layout: "pair", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelSandhillRoostProps["layout"];

const view: PixelView = { yaw: 23, elevation: 17, bounds: [[-6.8,-3.9,-0.5],[6.8,3.9,6.3]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(13.6,7.8,0.45,0.32,1.8);
  const reeds = (x: number,y: number,count: number) => {
    m.prism([[x-1.55,y-0.25],[x-0.75,y-0.88],[x+1.62,y-0.4],[x+1.15,y+0.51],[x-0.72,y+0.72]],0,0.20,0.59);
    for (let i=0;i<count;i++) {
      const rootX=x-0.9+(i%4)*0.56, rootY=y+0.32*Math.sin(i*2.8), height=1.28+0.65*Math.cos(i*3.8);
      const tip: PixelPoint=[rootX+0.19*Math.sin(i),rootY-0.18,height];
      m.rod([rootX,rootY,0.19],tip,0.047,0.69);
      m.rod(tip,[tip[0]+0.04,tip[1],height+0.42],0.104,0.84);
      m.face([[rootX,rootY,0.19],[rootX+0.15,rootY,0.85],[rootX+0.56,rootY,1.24]],0.72);
    }
  };
  reeds(-4.42,1.22,7); reeds(4.66,-1.39,6);
  if (layout === "island") reeds(1.7,-2.27,6);
}

function crane(m: DioramaModel, x: number,y: number,s: number,t: number,facing: number): void {
  const p=(a: number,b: number,c: number): PixelPoint => [x+facing*a*s,y+b*s,c*s];
  const dip=0.5+0.5*Math.sin(t*1.35);
  for (const side of [-1,1]) {
    const knee=p(0.04+side*0.25,side*0.16,0.95);
    m.rod(p(-0.15+side*0.24,side*0.18,0.10),knee,0.070*s,0.83);
    m.rod(knee,p(-0.04+side*0.17,side*0.18,1.85),0.087*s,0.8);
  }
  const upper=p(0.0,0,2.98), tail=p(-1.42,0,2.30), breast=p(0.90,0,2.31);
  for (const side of [-1,1]) {
    const rim=p(-0.06,side*0.49,2.25);
    m.face([tail,rim,upper],0.75); m.face([upper,rim,breast],0.95);
    m.face([tail,p(-0.50,0,1.86),rim],0.58); m.face([breast,rim,p(-0.50,0,1.86)],0.86);
    m.face([tail,p(-0.30,side*0.51,2.6),rim],0.48);
  }
  const elbow=p(1.02+0.26*dip,0,3.03+0.25*dip);
  const head=p(1.34+0.72*dip,0,4.14-1.36*dip);
  m.rod(breast,elbow,0.23*s,0.9);
  m.rod(elbow,head,0.15*s,0.88);
  m.rod(head,p(1.71+0.72*dip,0,4.13-1.36*dip),0.23*s,0.93,true);
  m.face([p(1.66+0.72*dip,-0.10,4.20-1.36*dip),p(2.64+0.69*dip,0,4.1-1.88*dip),p(1.66+0.72*dip,0.12,4.0-1.36*dip)],0.93);
}

function animate(m: DioramaModel, layout: Layout,t: number): void {
  crane(m,layout === "flock" ? -0.77 : -1.68,0.58,1.20,t,1);
  if (layout !== "island") crane(m,3.47,-0.37,0.96,t+2.2,-1);
  if (layout === "flock") crane(m,-4.88,-1.0,0.83,t+1.3,-1);
}

export const mount: Mount<PixelSandhillRoostProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
