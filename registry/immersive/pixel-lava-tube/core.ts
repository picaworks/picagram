import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelLavaTubeProps extends MotionProps {
  /** Choose the tube section shown in the scene. */
  layout: "arch" | "skylight" | "rift";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelLavaTubeProps = {
  layout: "arch", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelLavaTubeProps["layout"];

const view: PixelView = { yaw: 56, elevation: 25, bounds: [[-7.35,-4.1,-1.35],[7.35,4.1,4.46]] };
const channel = (x: number): number => 0.60*Math.sin(x*0.60)+0.23*Math.cos(x*0.89);

function build(m: DioramaModel, layout: Layout): void {
  m.plot(14.7,8.2,1.25,0.46,1.22);
  for (const side of [-1,1]) {
    for (let i=0;i<9;i++) {
      const x=-6.64+i*1.67+0.20*Math.sin(i*4.1+side);
      const y=channel(x)+side*(2.35+0.55*Math.sin(i*1.65+side));
      const h=0.29+0.76*(0.5+0.5*Math.sin(i*1.98+side*1.72));
      m.prism([[x-0.78,y-0.53],[x-0.24,y-0.80],[x+0.64,y-0.49],[x+0.88,y+0.34],[x+0.14,y+0.69],[x-0.73,y+0.47]],0,h,0.57+0.11*(i%2));
    }
  }
  const arch=(x: number,w: number,broken: boolean) => {
    for (let i=0;i<8;i++) {
      if (broken && (i===3 || i===4)) continue;
      const peak=(i===0 || i===7)?0.19:(i%2)*0.12;
      const point=(index: number,outer: boolean,back: boolean): PixelPoint => {
        const a=index*Math.PI/8;
        const r=outer?3.22+0.15*Math.sin(index*3.7):2.38;
        return [x+(back?w:-w)+0.19*Math.sin(index*1.47),channel(x)+r*Math.cos(a),0.05+(r+(outer?0.59:0))*Math.sin(a)+peak];
      };
      const front=[point(i,false,false),point(i,true,false),point(i+1,true,false),point(i+1,false,false)];
      const back=[point(i,false,true),point(i,true,true),point(i+1,true,true),point(i+1,false,true)];
      m.face(front,0.55+i%3*0.075); m.face(back,0.71+i%3*0.07);
      for (let j=0;j<4;j++) {
        const k=(j+1)%4;
        m.face([front[j]!,front[k]!,back[k]!,back[j]!],j===1?0.85:0.51);
      }
    }
  };
  if (layout==="skylight") { arch(-2.7,0.65,false); arch(2.33,0.52,false); }
  else arch(-0.6,1.02,layout==="rift");
}

function animate(m: DioramaModel, _layout: Layout,t: number): void {
  const at=(x: number,across: number): PixelPoint => {
    const pulse=Math.sin(x*1.09-t*1.77);
    return [x,channel(x)+across*(1.16+0.20*Math.cos(x*1.13-t*1.68))+0.17*pulse,0.12+0.08*(1-across*across)+0.055*pulse];
  };
  for (let i=0;i<25;i++) {
    const x=-6.91+i*0.55, next=x+0.55;
    for (let j=0;j<3;j++) {
      const left=-1+j*2/3,right=left+2/3;
      const cooling=0.69+0.24*Math.sin(x*1.27-t*2.08+j*1.70);
      m.face([at(x,left),at(next,left),at(next,right),at(x,right)],cooling,true);
    }
  }
  for (let i=0;i<7;i++) {
    const x=-6.66+((i*1.94+t*1.12)%13.48),across=0.66*Math.sin(i*2.21);
    const [cx,cy,cz]=at(x,across);
    m.prism([[cx-0.37,cy-0.10],[cx+0.15,cy-0.21],[cx+0.30,cy+0.05],[cx-0.19,cy+0.19]],cz+0.06,0.09,0.4);
  }
}

export const mount: Mount<PixelLavaTubeProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
