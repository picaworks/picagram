import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelAppleCiderMillProps extends MotionProps {
  /** Choose the mill yard shown in the scene. */
  layout: "press" | "harvest" | "lean-to";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelAppleCiderMillProps = {
  layout: "press", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelAppleCiderMillProps["layout"];

const view: PixelView = { yaw: 27, elevation: 24, bounds: [[-6,-4,-0.7],[6,4,6.4]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(12,8,0.65,0.51);
  m.box(-5.7,1.08,0.01,11.4,2.61,0.09,0.31);
  const eave = layout === "harvest" ? 3.95 : 3.35;
  m.box(-3.45,-2.9,0,5.5,3.72,eave,0.68);
  for (const x of [-3.43,-1.55,0.18,1.89]) m.box(x,0.82,0,0.14,0.12,eave,0.91);
  for (const y of [-2.65,-1.18,0.45]) m.box(2.05,y,1.25,0.07,0.72,0.91,0.28);
  for (const x of [-3.75,2.36]) m.face([[x,-3.12,eave],[x,1.06,eave],[x,-1.03,eave+1.76]],0.74);
  for (const y of [-3.18,1.12]) m.face([[-3.79,y,eave],[2.42,y,eave],[2.42,-1.03,eave+1.82],[-3.79,-1.03,eave+1.82]],y>0?0.89:0.57);
  const bin = (x: number, y: number) => {
    m.box(x,y,0,1.65,1.38,1.0,0.66);
    for (const z of [0.23,0.68]) m.box(x-0.02,y-0.02,z,1.69,1.42,0.14,0.95);
    for (let i=0;i<4;i++) m.cone(x+0.42+(i%2)*0.71,y+0.38+Math.floor(i/2)*0.62,1,0.32,0.37,0.89);
  };
  bin(3.28,-1.35);
  if (layout === "harvest") bin(3.02,-3.05);
  if (layout === "lean-to") {
    for (const y of [-2.85,0.12]) m.box(4.83,y,0,0.17,0.17,2.7,0.78);
    m.face([[2.05,-3.05,3.33],[5.24,-3.05,2.67],[5.24,0.53,2.67],[2.05,0.53,3.33]],0.86);
  }
  m.rod([-1,0.72,2.22],[-1,2.64,2.22],0.23,0.75);
}

function animate(m: DioramaModel, _layout: Layout, t: number): void {
  const wheel = (a: number,y: number,r: number): PixelPoint => [-1+r*Math.cos(a),y,2.22+r*Math.sin(a)];
  for (let i=0;i<12;i++) {
    const a=t*0.71+i*Math.PI/6, n=a+Math.PI/6;
    for (const y of [1.3,2.52]) {
      m.rod(wheel(a,y,1.82),wheel(n,y,1.82),0.095,0.81);
      if (i%2 === 0) m.rod(wheel(a,y,0.16),wheel(a,y,1.82),0.107,0.83);
    }
    m.face([wheel(a,1.25,1.62),wheel(a,2.59,1.62),wheel(a+0.09,2.59,2.1),wheel(a+0.09,1.25,2.1)],0.92,true);
  }
}

export const mount: Mount<PixelAppleCiderMillProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
