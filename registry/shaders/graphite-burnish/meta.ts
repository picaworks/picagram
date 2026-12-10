import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "graphite-burnish",
  title: "Graphite Burnish",
  category: "shaders",
  description: "Grazing light reveals the polished overlap of graphite strokes on a paper sample.",
  tags: ["graphite", "pencil", "rubbing", "paper", "burnish"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  capture: 5000,
  controls: {
    layout: { type: "select", options: ["margin", "diagonal", "crossed"], label: "Rubbing arrangement" },
    pressure: { type: "number", min: 0.35, max: 0.95, step: 0.05, label: "Graphite pressure" },
    speed: { type: "number", min: 0.25, max: 1.55, step: 0.05, label: "Light pace" },
    paused: { type: "boolean", label: "Pause light" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Paper tooth seed" },
  },
  presets: [
    { name: "Margin Stroke", description: "Short angled strokes build up in the margin of the sheet.", props: { layout: "margin", pressure: 0.70, speed: 0.80 } },
    { name: "Diagonal Study", description: "Successive broad strokes follow a diagonal and leave several visible starts and stops.", props: { layout: "diagonal", pressure: 0.75, speed: 0.70, seed: 6 } },
    { name: "Crossed Rub", description: "Two distinct rubbings cross to leave a concentrated polished patch.", props: { layout: "crossed", pressure: 0.85, speed: 0.90, seed: 8 } },
  ],
  original: true,
  credits: [],
};
