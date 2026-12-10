import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelRooftopApiaryProps extends MotionProps {
  /** Choose the hive yard shown in the scene. */
  layout: "pair" | "rows" | "nursery";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelRooftopApiaryProps = {
  layout: "pair", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelRooftopApiaryProps["layout"];

const view: PixelView = { yaw: 33, elevation: 32, bounds: [[-5.8,-4.1,-1.35],[5.8,4.1,4.15]] };

function hive(m: DioramaModel,x: number,y: number,boxes: number): void {
  m.box(x-1.10,y-0.91,0.17,2.2,1.82,0.26,0.54);
  for (let i=0;i<boxes;i++) {
    const z=0.43+i*0.65;
    m.box(x-0.96,y-0.78,z,1.92,1.56,0.61,0.83-(i%2)*0.16);
    m.box(x-0.32,y+0.77,z+0.25,0.64,0.065,0.12,0.29);
  }
  m.box(x-1.09,y-0.91,0.43+boxes*0.65,2.18,1.82,0.21,0.94);
  m.box(x-0.84,y+0.74,0.36,1.68,0.55,0.13,0.70);
}

function build(m: DioramaModel, layout: Layout): void {
  m.plot(11.6,8.2,1.3,0.66,0.25);
  for (let i=0;i<8;i++) m.box(-5.25+i*1.48,4.05,-1.08,0.65,0.07,0.44,0.33);
  m.box(-5.5,-3.83,0,11,0.19,0.50,0.82);
  m.box(5.31,-3.72,0,0.19,7.42,0.49,0.82);
  hive(m,-2.39,0.38,layout==="nursery"?2:3);
  if (layout !== "nursery") hive(m,0.81,-1.42,4);
  if (layout === "rows") hive(m,-3.59,-2.38,3);
  const bed=(x: number,y: number) => {
    m.box(x,y,0,2.64,1.35,0.44,0.61);
    m.box(x+0.15,y+0.14,0.44,2.34,1.07,0.09,0.35);
    for (let i=0;i<6;i++) {
      const px=x+0.44+i%3*0.84,py=y+0.37+Math.floor(i/3)*0.56;
      m.cone(px,py,0.50,0.29,0.68+0.22*Math.sin(i*1.4),0.77);
    }
  };
  bed(1.53,1.34);
  if (layout === "nursery") bed(1.80,-1.71);
}

function animate(m: DioramaModel, layout: Layout,t: number): void {
  const count=layout==="rows"?8:layout==="nursery"?4:6;
  for (let i=0;i<count;i++) {
    const a=t*(1.04+0.09*(i%3))+i*2.09;
    const x=-0.28+2.9*Math.sin(a), y=1.57+0.92*Math.sin(a*2+i);
    const z=1.29+0.60*Math.cos(a*2)+0.25*(i%3);
    const tilt=0.9*Math.sin(t*5+i);
    m.rod([x-0.17,y,z],[x+0.22,y,z+0.055],0.145,0.98,true);
    m.face([[x,y,z+0.06],[x+0.04,y-0.36,z+0.18+0.11*tilt],[x+0.20,y-0.21,z+0.08]],0.92);
    m.face([[x,y,z+0.06],[x+0.04,y+0.36,z+0.18+0.11*tilt],[x+0.20,y+0.21,z+0.08]],0.92);
  }
}

export const mount: Mount<PixelRooftopApiaryProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
