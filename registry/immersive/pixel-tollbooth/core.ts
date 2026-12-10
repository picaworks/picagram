import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelTollboothProps extends MotionProps {
  /** Choose the crossing shown in the scene. */
  layout: "single" | "checkpoint" | "rural";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelTollboothProps = {
  layout: "single", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelTollboothProps["layout"];

const view: PixelView = { yaw: 24, elevation: 27, bounds: [[-7.2,-4.3,-0.55],[7.2,4.3,4.9]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(14.4,8.6,0.5,0.48);
  for (const y of [-2.6,2.43]) for (let i=0;i<6;i++)
    m.box(-6.6+i*2.37,y,0.012,1.05,0.12,0.025,0.83);
  m.prism([[-2.66,-0.74],[1.48,-0.74],[1.95,-0.36],[1.95,0.29],[1.51,0.70],[-2.65,0.70],[-3.03,0.24],[-3.03,-0.32]],0,0.23,0.89);
  m.box(-2.25,-0.68,0.23,2.0,1.33,1.16,0.68);
  m.box(-2.19,-0.62,1.39,1.88,1.21,1.08,0.30);
  for (const x of [-2.22,-1.28,-0.43]) for (const y of [-0.66,0.53])
    m.box(x,y,1.37,0.13,0.15,1.14,0.86);
  m.box(-2.45,-0.83,2.47,2.41,1.66,0.18,0.92);
  m.box(0.60,0.36,0.22,0.54,0.45,1.27,0.79);
  m.box(-2.0,-0.16,2.62,0.24,0.31,1.21,0.8);
  const w=layout==="rural"?2.86:layout==="checkpoint"?5.63:4.41;
  m.box(-1.38-w/2,-1.24,3.82,w,2.87,0.23,0.92);
  if (layout === "checkpoint") {
    m.box(1.24,-0.46,0.22,0.48,0.48,1.11,0.75);
    for(let i=0;i<6;i++) m.box(1.28,-0.43-i*0.42,1.11,0.22,0.44,0.21,i%2?0.42:0.91);
  }
  if (layout === "rural") for (const x of [-4.15,4.52]) {
    m.box(x-0.1,-3.54,0,0.2,0.2,1.29,0.6);
    m.cone(x,-3.44,0.62,0.74,1.63,0.81);
  }
}

function animate(m: DioramaModel, _layout: Layout,t: number): void {
  const angle=t*0.61+0.24, x=5.45*Math.sin(angle), y=2.42*Math.cos(angle);
  const heading=Math.atan2(-2.42*Math.sin(angle),5.45*Math.cos(angle));
  const p=(a: number,b: number,z: number): PixelPoint => [x+a*Math.cos(heading)-b*Math.sin(heading),y+a*Math.sin(heading)+b*Math.cos(heading),z];
  const shell=(z: number, length: number,width: number): PixelPoint[] =>
    [p(-length,-width,z),p(length,-width,z),p(length,width,z),p(-length,width,z)];
  const rings=[shell(0.25,1.12,0.60),shell(0.7,1.17,0.65),shell(0.77,0.72,0.61),shell(1.18,0.49,0.48)];
  for (let i=1;i<rings.length;i++) for(let j=0;j<4;j++) {
    const k=(j+1)%4;
    m.face([rings[i-1]![j]!,rings[i]![j]!,rings[i]![k]!,rings[i-1]![k]!],i===3?0.38:0.86);
  }
  m.face(rings[3]!,0.91);
  for (const a of [-0.72,0.73]) for (const side of [-1,1])
    m.rod(p(a,side*0.52,0.27),p(a,side*0.70,0.27),0.26,0.43);
  const approach=Math.max(0,Math.min(1,(Math.cos(angle)-0.37)*2.6));
  const lift=approach*approach*(3-2*approach)*1.25;
  const arm=(distance: number): PixelPoint => [0.87,0.56+distance*Math.cos(lift),1.33+distance*Math.sin(lift)];
  for (let i=0;i<8;i++) m.rod(arm(i*0.4),arm((i+1)*0.4),0.15,i%2?0.89:0.98,i%2===0);
}

export const mount: Mount<PixelTollboothProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
