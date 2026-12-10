import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelCourierKioskProps extends MotionProps {
  /** Choose the dispatch stand shown in the scene. */
  layout: "market" | "dispatch" | "shelter";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelCourierKioskProps = {
  layout: "market", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelCourierKioskProps["layout"];

const view: PixelView = { yaw: 25, elevation: 22, bounds: [[-7.3,-4.6,-0.65],[7.3,4.6,5.7]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(14.6,9.2,0.59,0.45,0.69);
  m.box(-3.65,-2.55,0,6.62,3.28,0.22,0.73);
  m.box(-2.81,-2.28,0.22,4.28,2.15,2.44,0.69);
  m.box(-2.43,-0.12,1.19,3.56,0.07,1.18,0.32);
  m.box(-2.58,-0.1,1.14,3.89,0.52,0.18,0.94);
  const lip=layout==="shelter"?1.68:0.96;
  for (const x of [-3.08,1.75]) m.box(x-0.07,lip-0.16,0.21,0.14,0.14,2.92,0.79);
  for (let i=0;i<7;i++) {
    const x=-3.32+i*0.77;
    m.face([[x,-2.54,3.79],[x+0.77,-2.54,3.79],[x+0.77,lip,3.09],[x,lip,3.09]],layout === "shelter" ? 0.83 : i%2 ? 0.56 : 0.90);
    m.face([[x,lip,3.09],[x+0.77,lip,3.09],[x+0.77,lip,2.83],[x,lip,2.83]],layout === "shelter" ? 0.55 : i%2 ? 0.52 : 0.83);
  }
  const parcel=(x: number,y: number,z: number,w: number) => {
    m.box(x,y,z,w,w*0.8,w*0.70,0.72);
    m.box(x+w*0.44,y-0.012,z+w*0.48,w*0.15,w*0.83,w*0.24,0.90);
  };
  parcel(2.13,-0.94,0.22,1.12); parcel(1.9,-2.02,0.22,1.13); parcel(1.96,-1.94,1.01,0.78);
  if (layout==="dispatch") {
    m.box(2.32,-2.72,0,2.35,1.02,3.89,0.53);
    for (let i=0;i<4;i++) for (const x of [2.42,3.54]) m.box(x,-1.69,0.13+i*0.94,1.01,0.06,0.81,0.77);
  }
  if (layout==="shelter") m.face([[-3.1,-1.83,0.24],[-3.1,lip,0.24],[-3.1,lip,2.84],[-3.1,-1.83,3.44]],0.58);
}

function animate(m: DioramaModel, _layout: Layout,t: number): void {
  const a=t*0.49+0.26, x=5.55*Math.sin(a),y=3.69*Math.cos(a);
  const heading=Math.atan2(-3.69*Math.sin(a),5.55*Math.cos(a));
  const p=(u: number,v: number,z: number): PixelPoint => [x+1.17*(u*Math.cos(heading)-v*Math.sin(heading)),y+1.17*(u*Math.sin(heading)+v*Math.cos(heading)),z*1.17];
  for (const hub of [-1.11,1.21]) {
    const radius=hub<0?0.63:0.48;
    const rim=(angle: number): PixelPoint => p(hub+radius*Math.cos(angle),0,radius+0.03+radius*Math.sin(angle));
    for (let i=0;i<10;i++) {
      const theta=Math.PI*i/5+t*2.94;
      m.rod(rim(theta),rim(theta+Math.PI/5),0.078,0.94);
      if (i%2===0) m.rod(p(hub,0,radius+0.03),rim(theta),0.028,0.72);
    }
  }
  const pedal=p(-0.48,0,0.73), saddle=p(-0.66,0,1.45), bars=p(0.24,0,1.48);
  for (const [from,to] of [[p(-1.11,0,0.66),pedal],[pedal,saddle],[saddle,p(-1.11,0,0.66)],[pedal,bars],[saddle,bars],[bars,p(1.21,0,0.51)]] as const)
    m.rod(from,to,0.076,0.88);
  const basket: PixelPoint[]=[p(0.19,-0.46,0.86),p(1.28,-0.46,0.86),p(1.28,0.46,0.86),p(0.19,0.46,0.86)];
  const top=basket.map(([bx,by,bz]): PixelPoint => [bx,by,bz+0.63]);
  for(let j=0;j<4;j++) m.face([basket[j]!,basket[(j+1)%4]!,top[(j+1)%4]!,top[j]!],0.94,true);
  m.face(top,0.77,true);
  const shoulder=p(-0.22,0,2.31);
  m.rod(saddle,shoulder,0.25,0.78);
  m.rod(p(-0.18,0,2.53),p(-0.17,0,2.70),0.21,0.91);
  for (const side of [-1,1]) {
    const step=t*3.55+(side<0?Math.PI:0);
    const knee=p(-0.37+0.26*Math.cos(step),0.20*side,1.12+0.16*Math.sin(step));
    const foot=p(-0.48+0.24*Math.cos(step),0.20*side,0.73+0.24*Math.sin(step));
    m.rod(saddle,knee,0.097,0.69); m.rod(knee,foot,0.087,0.68);
    m.rod(shoulder,p(0.16,side*0.22,1.99),0.085,0.82);
    m.rod(p(0.16,side*0.22,1.99),p(0.34,side*0.22,1.79),0.077,0.83);
  }
}

export const mount: Mount<PixelCourierKioskProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
