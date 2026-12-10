import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelFunfairWheelProps extends MotionProps {
  /** Choose the wheel assembly shown in the scene. */
  layout: "classic" | "compact" | "jubilee";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelFunfairWheelProps = {
  layout: "classic", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelFunfairWheelProps["layout"];

const view: PixelView = { yaw: 24, elevation: 14, bounds: [[-6.2,-2.8,-0.7],[6.2,2.8,10.6]] };
const radius = (layout: Layout): number => layout === "compact" ? 3.48 : 4.38;

function build(m: DioramaModel, layout: Layout): void {
  m.plot(12.4,5.6,0.65,0.52);
  const hub = radius(layout)+1.25;
  for (const y of [-1.42,1.42]) {
    m.box(-3.44,y-0.19,0,6.88,0.38,0.25,0.70);
    for (const x of [-3.1,3.1]) m.rod([x,y,0.23],[0,y*0.65,hub],0.17,0.85);
  }
  m.rod([0,-1.17,hub],[0,1.17,hub],0.30,0.78);
  m.box(-2.08,1.58,0,4.16,0.89,0.36,0.86);
  for (const x of [-1.95,1.95]) m.rod([x,2.34,0.35],[x,2.34,1.02],0.07,0.78);
  m.rod([-1.95,2.34,1.01],[1.95,2.34,1.01],0.065,0.72);
}

function animate(m: DioramaModel, layout: Layout, t: number): void {
  const r=radius(layout), z=r+1.25, cars=layout === "jubilee" ? 10 : layout === "compact" ? 6 : 8;
  const at = (a: number,y: number): PixelPoint => [Math.cos(a)*r,y,z+Math.sin(a)*r];
  for (let i=0; i<cars; i++) {
    const a=t*0.39+2*Math.PI*i/cars;
    const next=a+2*Math.PI/cars;
    for (const y of [-0.46,0.46]) {
      m.rod(at(a,y),at(next,y),0.095,0.93);
      m.rod([0,-y*0.7,z],at(a,y),0.075,0.76);
    }
    const [x,,height]=at(a,0);
    m.rod([x,-0.57,height],[x,0.57,height],0.09,0.92);
    for (const y of [-0.49,0.49]) {
      m.rod([x,y,height],[x-0.27,y,height-0.56],0.052,0.8);
      m.rod([x,y,height],[x+0.27,y,height-0.56],0.052,0.8);
    }
    m.box(x-0.46,-0.57,height-0.95,0.92,1.14,0.43,0.94,true);
  }
}

export const mount: Mount<PixelFunfairWheelProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
