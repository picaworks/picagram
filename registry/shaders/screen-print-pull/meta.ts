import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "screen-print-pull",
  title: "Screen Print Pull",
  category: "shaders",
  description: "A squeegee deposits ink through a framed stencil and a fresh sheet feeds in after each pull.",
  tags: ["print", "silkscreen", "stencil", "ink", "squeegee"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent"],
  capture: 2800,
  controls: {
    stencil: { type: "select", options: ["letter", "bars", "seal"], label: "Stencil shape" },
    pigment: { type: "number", min: 0.5, max: 0.94, step: 0.02, label: "Ink density" },
    speed: { type: "number", min: 0.25, max: 1.5, step: 0.05, label: "Pull pace" },
    paused: { type: "boolean", label: "Pause the pull" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Ink grain seed" },
  },
  presets: [
    { name: "Cut Letter", description: "A block letter gains its strokes as the squeegee descends.", props: { stencil: "letter", pigment: 0.78, speed: 0.85 } },
    { name: "Split Bars", description: "Offset rectangles mark successive sections of the pull.", props: { stencil: "bars", pigment: 0.70, speed: 0.8, seed: 9 } },
    { name: "Round Seal", description: "A broken ring and a short center mark take a slightly denser coat of ink.", props: { stencil: "seal", pigment: 0.86, speed: 0.85, seed: 12 } },
  ],
  original: true,
  credits: [],
};
