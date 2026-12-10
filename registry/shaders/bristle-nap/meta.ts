import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "bristle-nap", title: "Bristle Nap", category: "shaders",
  description: "A moving brush pass turns the fibers of a short pile swatch and leaves a track that slowly relaxes.",
  tags: ["bristles", "pile", "fabric", "brush", "directional"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    path: { type: "select", options: ["diagonal", "edge", "paired"], label: "Brush path" },
    width: { type: "number", min: 0.12, max: 0.28, step: 0.01, label: "Brush width" },
    recovery: { type: "number", min: 0.25, max: 0.95, step: 0.05, label: "Recovery length" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Pass pace" },
    paused: { type: "boolean", label: "Pause brushing" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Bristle seed" },
  },
  presets: [
    { name: "Diagonal Pass", description: "A broad brush pass rises diagonally across the finite swatch.", props: { path: "diagonal", width: 0.22, recovery: 0.60, speed: 0.8 } },
    { name: "Edge Sweep", description: "A curved pass turns the pile near the upper edge and leaves most of the swatch untouched.", props: { path: "edge", width: 0.16, recovery: 0.75, speed: 0.7, seed: 6 } },
    { name: "Paired Passes", description: "Two staggered passes run in opposite directions and leave separate tracks.", props: { path: "paired", width: 0.15, recovery: 0.50, speed: 0.9, seed: 9 } },
  ],
  original: true, credits: [],
};
