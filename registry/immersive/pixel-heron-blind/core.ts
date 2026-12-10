import { createCanvas } from "../../../lib/canvas";
import { hostAttributes } from "../../../lib/host";
import { createLoop } from "../../../lib/loop";
import { watchPalette } from "../../../lib/palette";
import { createPixelScene, pixelBox, pixelPrism, pixelRod, type PixelFace, type PixelPoint, type PixelView } from "../../../lib/pixel-scene";
import type { Mount, MotionProps } from "../../../lib/types";

export interface PixelHeronBlindProps extends MotionProps {
  /** Reeds, a gravel bar or a low boardwalk at the water's edge. */
  bank: "reeds" | "gravel" | "boardwalk";
  /** Length of the heron's step in scene units. */
  stride: number;
  /** Seconds for one complete walk and return. */
  cycleSeconds: number;
}

export const defaults: PixelHeronBlindProps = {
  bank: "reeds", stride: 2.25, cycleSeconds: 8, paused: false, time: null, seed: 1,
};
const heronWater = 0.29;
const heronView: PixelView = { bounds: [[-11.8, -9.1, -1.7], [11.9, 8.6, 9.3]], ground: heronWater };
const heronTile = [[-11.2,-5.1],[-7.9,-8.3],[6.8,-8.4],[11.1,-4.8],[11.2,4.5],[8.1,7.7],[-6.8,7.6],[-11,4.9]] as const;

function heronOvals(x: number, y: number, a: number, b: number): [number, number][] {
  return Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * a, y + Math.sin(i * Math.PI / 4) * b]);
}
function heronReeds(faces: PixelFace[], x: number, y: number, z: number, size: number): void {
  for (let i = 0; i < 4; i++) {
    const s = i % 2 === 0 ? -1 : 1;
    const start: PixelPoint = [x + 0.3 * (i - 1.5), y + (i % 2) * 0.29, z];
    const mid: PixelPoint = [start[0] + s * size * 0.19, start[1], z + size * (0.59 + 0.05 * i)];
    const tip: PixelPoint = [mid[0] + s * size * 0.19, mid[1] - size * 0.05, mid[2] + size * 0.34];
    faces.push(
      { points: [start, [mid[0]-0.21*size,mid[1],mid[2]-0.12*size], mid], tone: 0.53 },
      { points: [start, mid, [mid[0]+0.15*size,mid[1],mid[2]-0.09*size]], tone: 0.62 },
      { points: [[mid[0]-0.21*size,mid[1],mid[2]-0.12*size], mid, tip], tone: 0.43 },
    );
  }
}
function heronBanks(layout: PixelHeronBlindProps["bank"]): PixelFace[] {
  const faces: PixelFace[] = [];
  pixelPrism(faces, heronTile, -1.5, 0.85, { tone: 0.27 });
  pixelPrism(faces, heronTile, -0.65, 0.94, { tone: 0.19 });
  const gravel = layout === "gravel";
  const deck = layout === "boardwalk";
  const rear = gravel
    ? [[-10.7,-5.3],[-7.8,-8.25],[6.7,-8.25],[10.5,-5.1],[4.7,-3.1],[-4.4,-2.4],[-9.1,-3.1]] as const
    : [[-10.7,-5.3],[-7.8,-8.25],[6.7,-8.25],[10.5,-5.1],[7,-2.65],[-0.8,-3.5],[-6.8,-2.55],[-9.1,-3.1]] as const;
  pixelPrism(faces, rear, heronWater, gravel ? 0.65 : 1.05, { tone: 0.43 });
  for (const [x,y,h] of [[-7.3,-4.8,2.5],[-4.7,-5.3,2.0],[1.8,-5.6,2.3],[5.3,-5.8,2.75],[7.8,-5.0,1.8]] as const) {
    if (!gravel || x > 2) heronReeds(faces, x, y, gravel ? 0.94 : 1.34, h);
  }
  if (gravel) {
    pixelPrism(faces, [[-10.8,2.8],[-9.3,1.6],[-6.2,2.15],[-3.5,5],[-5.8,7.4],[-7.4,7],[-10.8,4.8]], heronWater, 0.43, { tone: 0.43 });
    for (const [x,y,scale] of [[-9.3,3.3,1],[-7.5,3.8,0.64],[-6.6,5.3,1.05],[-8.3,5.6,0.88],[-9.5,-0.25,0.65]] as const) {
      pixelPrism(faces, heronOvals(x,y,scale * 0.9,scale * 0.62), x < -9 && y < 0 ? heronWater : 0.72, 0.29 + 0.31 * scale, { tone: 0.61 });
    }
  } else if (deck) {
    for (const [x,y] of [[-7.4,5],[-3.6,5],[0.5,5],[-7.4,6.7],[-3.6,6.7],[0.5,6.7]] as const) {
      pixelBox(faces,[x-0.18,y-0.18,heronWater],[0.36,0.36,1.47],{tone:0.58});
    }
    pixelBox(faces,[-8.2,4.6,1.7],[9.65,2.45,0.33],{tone:0.49});
    for (let i=0; i<9; i++) pixelBox(faces,[-8.15+1.06*i,4.58,2.03],[0.99,2.53,0.14],{tone:i%2===0?0.54:0.61});
    pixelBox(faces,[-8.15,6.93,2.15],[9.5,0.28,0.53],{tone:0.54});
    pixelPrism(faces, [[-10.8,1.9],[-8.3,2.15],[-7.65,5.1],[-7.95,6.55],[-10.6,4.9]],heronWater,0.6,{tone:0.39});
  } else {
    pixelPrism(faces, [[-10.8,2.35],[-8.9,1.18],[-6.8,1.78],[-5.55,3.6],[-6.4,7.35],[-9.7,6.2],[-10.8,4.8]], heronWater, 0.63, { tone: 0.47 });
    heronReeds(faces, -8.8, 3.5, 0.92, 2.55);
    heronReeds(faces, -6.9, 4.85, 0.92, 2);
    pixelPrism(faces, [[9.1,2.8],[10.9,2.1],[10.93,4.5],[8.1,7.4],[7.2,5.9]],heronWater,0.47,{tone:0.44});
    heronReeds(faces,9.5,4.8,0.76,1.8);
  }
  for (const [x,y,w] of [[-3.9,4.25,2.3],[1.1,5.0,3.9],[5.45,3.65,2.6],[-4,-1.5,2.65],[6.5,-0.7,2.35]] as const) {
    faces.push({ points:[[x,y,0.32],[x+w,y,0.32],[x+w-0.38,y+0.14,0.32],[x,y+0.14,0.32]],tone:0.22 });
  }
  return faces;
}

function heronEase(t: number): number {
  const f = Math.min(1, Math.max(0, t));
  return f * f * (3 - 2 * f);
}
function heronPose(t: number, props: PixelHeronBlindProps): PixelFace[] {
  const faces: PixelFace[] = [];
  const stride = Math.max(1.25, Math.min(2.75, props.stride));
  const seconds = Math.max(6, Math.min(12, props.cycleSeconds));
  const cycle = (t / (1000 * seconds) + 0.082 + (props.seed % 27) * 0.002) % 1;
  const clock = cycle < 0.5 ? cycle : 1 - cycle;
  const stepA = heronEase((clock - 0.02) / 0.16);
  const stepB = heronEase((clock - 0.185) / 0.155);
  const track = (0.57 * stepA + 0.43 * stepB - 0.5) * stride;
  const height = 3.99 - 0.16 * Math.sin(stepA * Math.PI) - 0.15 * Math.sin(stepB * Math.PI);
  const look = Math.sin(cycle * Math.PI * 4 + 0.8) * 0.21;
  const point = (s: number, d: number, z: number): PixelPoint => [1.0 + 0.866 * s + 0.50 * d, 0.8 - 0.50 * s + 0.866 * d, z];
  const bird = (a: PixelPoint, b: PixelPoint, c: PixelPoint, tone: number): void => {
    faces.push({ points: [a,b,c], ink: "accent", tone });
  };
  const bone = (a: PixelPoint, b: PixelPoint, radius: number, tone: number): void => {
    pixelRod(faces, a, b, radius, { ink: "accent", tone }, 6);
  };
  const p = (s: number, d: number, z: number): PixelPoint => point(track + s,d,height+z);
  const chest = p(1.18,0,0.05), tail = p(-2.4,0,0.22);
  const shoulders = [p(-0.55,-0.73,-0.04),p(-0.42,0,0.9),p(-0.55,0.77,-0.03),p(-0.5,0,-0.7)];
  for(let i=0;i<shoulders.length;i++){
    const a=shoulders[i]!,b=shoulders[(i+1)%shoulders.length]!;
    bird(chest,a,b,0.89-i*0.07);
    bird(tail,b,a,0.79-i*0.07);
  }
  bird(p(0.6,0.78,0.39),p(-0.83,0.80,0.31),p(-2.15,0.47,0.15),0.92);
  bird(p(0.6,0.78,0.39),p(-2.15,0.47,0.15),p(-0.45,0.84,-0.24),0.74);
  bird(p(-1.21,0.33,0.28),p(-2.82,0.05,-0.05),p(-1.54,-0.26,0.41),0.69);

  const throat = p(1.56,0,0.77);
  const neckBend = p(1.25 + look*0.4,0,1.46);
  const upperNeck = p(0.75 + look,0,2.26);
  const crown = p(1.05 + look*2.2,0,2.92);
  const forehead = p(1.68 + look*2.6,0,3.04);
  bone(chest,throat,0.465,0.9);
  bone(throat,neckBend,0.32,0.88);
  bone(neckBend,upperNeck,0.29,0.92);
  bone(upperNeck,crown,0.25,0.91);
  bone(crown,forehead,0.39,0.96);
  const beak = p(2.94 + look*2.7,0,2.74);
  bird(p(1.5+look*2.6,-0.31,3.04),p(1.65+look*2.6,0,3.28),beak,0.87);
  bird(p(1.65+look*2.6,0,3.28),p(1.53+look*2.6,0.31,3.04),beak,0.88);
  bird(p(1.53+look*2.6,0.31,3.04),p(1.51+look*2.6,0,2.86),beak,0.65);
  bird(p(1.06+look*2.2,0.03,3.31),p(0.07+look,-0.11,2.98),p(1.23+look*2.2,0.04,3.08),0.64);
  const pupil = p(1.47+look*2.5,0.348,3.12);
  pixelRod(faces,pupil,p(1.49+look*2.5,0.405,3.12),0.085,{tone:0.95,edge:true},6);
  for (const [index, motion] of [stepA, stepB].entries()) {
    const phase = Math.sin(motion * Math.PI);
    const side = index === 0 ? -0.38 : 0.39;
    const footTrack = (motion - 0.5) * stride + (index === 0 ? 0.42 : -0.48);
    const footHeight = heronWater + 0.045 + phase * 0.84;
    const hip = p(-0.62,side,-0.35);
    const knee = point((footTrack + track) * 0.5 - 0.7 - phase * 0.24,side,(height+footHeight)*0.5 + phase*0.4);
    const foot = point(footTrack,side,footHeight);
    bone(hip,knee,0.21,0.61);
    bone(knee,foot,0.13,0.67);
    bone(foot,point(footTrack+0.58,side-0.11,footHeight-0.025),0.074,0.7);
    bone(foot,point(footTrack+0.48,side+0.17,footHeight-0.026),0.066,0.61);
    const contact = index===0 ? 0.18 : 0.34;
    const age = cycle < 0.5 ? clock-contact : (1 - (index===0?0.02:0.185))-cycle;
    const travel = cycle < 0.5 ? age : -age;
    if(travel>=0 && travel<0.10){
      const progress=travel/0.10;
      const radius=0.26+progress*0.95;
      const ring=heronOvals(foot[0],foot[1],radius,radius*0.78);
      const inner=heronOvals(foot[0],foot[1],Math.max(0.07,radius-0.12),Math.max(0.06,radius*0.78-0.1));
      for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length;
        const points=[ring[i]!,ring[j]!,inner[j]!,inner[i]!].map(([x,y]):PixelPoint=>[x,y,heronWater+0.022]);
        faces.push({points,tone:0.49-progress*0.28});
      }
    }
  }
  return faces;
}

export const mount: Mount<PixelHeronBlindProps> = (host, initial = {}) => {
  let props = { ...defaults, ...initial };
  let banks = heronBanks(props.bank);
  const attrs = hostAttributes(host);
  attrs.set("role", null);
  attrs.set("aria-label", null);
  attrs.set("aria-hidden", "true");
  let redraw = (): void => {};
  const surface = createCanvas(host, {
    autoSize: false, css: "image-rendering:pixelated", onResize: () => { resize(); redraw(); },
  });
  const scene = createPixelScene(surface.canvas);
  const palette = watchPalette(host, () => redraw());
  function resize(): void {
    const { cssWidth, cssHeight, canvas } = surface;
    const pixel = Math.max(3,Math.ceil(cssWidth/345),Math.ceil(cssHeight/280));
    canvas.width = Math.max(1,Math.floor(cssWidth / pixel));
    canvas.height = Math.max(1,Math.floor(cssHeight / pixel));
    Object.assign(canvas.style,{
      width:`${canvas.width*pixel}px`,height:`${canvas.height*pixel}px`,
      left:`${Math.floor((cssWidth-canvas.width*pixel)/2)}px`,top:`${Math.floor((cssHeight-canvas.height*pixel)/2)}px`,
      right:"auto",bottom:"auto",
    });
  }
  resize();
  const loop = createLoop({
    el: host, fps: 12, paused: props.paused, time: props.time, still: 1200,
    frame(time) {
      scene.draw(banks, heronPose(time,props), palette.colors, heronView);
      attrs.set("data-pica-ready","true");
    },
  });
  redraw = () => loop.redraw();
  let destroyed = false;
  return {
    update(next) {
      const before = props;
      props = { ...props, ...next };
      if (before.bank !== props.bank) banks = heronBanks(props.bank);
      palette.refresh();
      loop.update({ paused: props.paused, time: props.time });
      loop.redraw();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      loop.destroy();
      palette.destroy();
      surface.destroy();
      attrs.restore();
    },
  };
};
