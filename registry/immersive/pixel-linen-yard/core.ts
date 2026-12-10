import { createCanvas } from "../../../lib/canvas";
import { mountPixelDiorama, type DioramaModel } from "../../../lib/pixel-diorama";
import type { PixelView, PixelPoint } from "../../../lib/pixel-scene";
import type { MotionProps, Mount } from "../../../lib/types";

export interface PixelLinenYardProps extends MotionProps {
  /** Choose the drying lines shown in the scene. */
  layout: "wash" | "quilts" | "double";
  /** Relative speed of the scene's moving parts. */
  speed: number;
}

export const defaults: PixelLinenYardProps = {
  layout: "wash", speed: 1, paused: false, time: null, seed: 1,
};

type Layout = PixelLinenYardProps["layout"];

const view: PixelView = { yaw: 25, elevation: 21, bounds: [[-5.9,-3.4,-0.6],[5.9,3.4,5.4]] };

function build(m: DioramaModel, layout: Layout): void {
  m.plot(11.8,6.8,0.55,0.48);
  const lines = layout === "double" ? [-1.58,1.3] : [0];
  for (const y of lines) {
    for (const x of [-4.83,4.83]) {
      m.box(x-0.39,y-0.41,0,0.78,0.82,0.29,0.73);
      m.box(x-0.10,y-0.11,0.29,0.20,0.22,4.64,0.88);
      m.rod([x+Math.sign(x)*0.84,y,0.1],[x,y,2.15],0.08,0.66);
    }
    for (let i=0;i<8;i++) {
      const point = (u: number): PixelPoint => [-4.83+9.66*u,y,4.64-0.22*Math.sin(Math.PI*u)];
      m.rod(point(i/8),point((i+1)/8),0.058,0.84);
    }
  }
  m.box(-4.45,1.94,0,1.77,0.97,0.61,0.72);
  for (const z of [0.15,0.43]) m.box(-4.49,1.91,z,1.85,1.03,0.12,0.92);
}

function animate(m: DioramaModel, layout: Layout,t: number): void {
  const count = layout === "quilts" ? 2 : layout === "double" ? 4 : 3;
  for (let i=0; i<count; i++) {
    const x0 = layout === "double" ? -4.18+(i%2)*4.48+(i>1?0.45:0) : -4.12+i*(8.54/count);
    const y0 = layout === "double" ? (i<2?-1.58:1.3) : 0;
    const w = layout === "quilts" ? 3.85 : layout === "double" ? 3.12 : 2.48;
    const h = layout === "quilts" ? 3.25 : 2.20+0.30*(i%2);
    const at = (u: number,v: number): PixelPoint => {
      const x=x0+u*w;
      const wave=Math.sin(t*1.75-u*3.9+i*0.8);
      return [x-0.19*v*Math.cos(t+i),y0+v*(0.38+0.72*wave)+0.14*Math.sin(u*6.28),4.64-0.22*Math.sin(Math.PI*(x+4.83)/9.66)-h*v+v*v*(0.20+0.26*wave)];
    };
    for (let col=0; col<6; col++) {
      for (let row=0; row<4; row++) {
        const left=col/6,right=(col+1)/6,top=row/4,bottom=(row+1)/4;
        const ink=i===0 && (layout !== "quilts" || row===1 || row===3);
        m.face([at(left,top),at(right,top),at(right,bottom),at(left,bottom)],0.78+0.13*Math.sin(col*0.9+t*1.6),ink);
      }
    }
    for (const u of [0.07,0.93]) {
      const [x,y,z]=at(u,0);
      m.box(x-0.055,y-0.07,z-0.13,0.11,0.14,0.24,0.49);
    }
  }
}

export const mount: Mount<PixelLinenYardProps> = mountPixelDiorama(createCanvas, defaults, view, build, animate);
