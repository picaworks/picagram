import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelObservatoryDomeProps extends MotionProps {
  /** Choose the observatory site shown in the scene. */
  layout: "summit" | "annex" | "array";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelObservatoryDomeProps = {
  layout: "summit", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelObservatoryDomeProps["layout"];

const view: PixelView = { yaw: 31, elevation: 24, bounds: [[-6,-4.5,-0.62],[6,4.5,7.0]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(12,9,0.60,0.45,1.45);
  m.rod([0,0,0.08],[0,0,2.5],2.93,0.75,false,12);
  m.rod([0,0,2.43],[0,0,2.67],3.06,0.94,false,12);
  for (let i=0; i<12; i++) {
    const a=i*Math.PI/6;
    m.rod([2.86*Math.cos(a),2.86*Math.sin(a),0.2],[2.86*Math.cos(a),2.86*Math.sin(a),2.38],0.09,0.90);
  }
  m.box(-0.61,2.72,0,1.22,0.21,1.65,0.30);
  for (let i=0;i<3;i++) m.box(-0.96,2.78+i*0.38,0,1.92,0.44,0.54-i*0.14,0.76);
  if (layout === "annex") {
    m.box(2.47,-1.95,0,2.69,2.75,1.78,0.66);
    m.box(2.37,-2.04,1.78,2.91,2.94,0.2,0.90);
    m.box(3.08,0.81,0.70,1.54,0.06,0.65,0.32);
  }
  if (layout === "array") {
    m.rod([-4.29,0.66,0],[-4.29,0.66,1.10],0.99,0.75);
    m.cone(-4.29,0.66,1.10,1.03,0.86,0.91);
  }
}

function animate(m: DioramaModel, _layout: Layout,t: number): void {
  const azimuth=0.70+0.97*Math.sin(t*0.69);
  const point=(bearing: number, elevation: number, r=3): PixelPoint =>
    [r*Math.cos(elevation)*Math.cos(bearing),r*Math.cos(elevation)*Math.sin(bearing),2.67+r*Math.sin(elevation)];
  const slit=0.36;
  for (let i=0; i<15; i++) {
    const a=azimuth+slit+i*(2*Math.PI-2*slit)/15;
    const b=azimuth+slit+(i+1)*(2*Math.PI-2*slit)/15;
    for (let j=0;j<4;j++) {
      const low=j*Math.PI/8, high=(j+1)*Math.PI/8;
      m.face([point(a,low),point(b,low),point(b,high),point(a,high)],0.76+0.10*(i%2));
    }
  }
  for (const side of [-1,1]) for (let i=0; i<6; i++) {
    const a=azimuth+side*slit;
    m.rod(point(a,i*Math.PI/12),point(a,(i+1)*Math.PI/12),0.085,0.98);
  }
  const elevation=0.66+0.12*Math.sin(t*0.85);
  m.rod([0,0,2.83],point(azimuth,elevation,3.31),0.42,0.87,true,8);
  m.rod(point(azimuth,elevation,3.20),point(azimuth,elevation,3.45),0.51,0.97,true,8);
  m.rod(point(azimuth,elevation,3.45),point(azimuth,elevation,3.47),0.35,0.37);
}

export const mount: Mount<PixelObservatoryDomeProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
