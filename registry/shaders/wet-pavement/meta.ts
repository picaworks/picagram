import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "wet-pavement",
  title: "Wet Pavement",
  category: "shaders",
  description: "A passing light stretches across a patch of pavement and breaks at its dry islands.",
  tags: ["tarmac", "asphalt", "rain", "water", "reflection"],
  facets: ["animated", "background", "shader", "webgl", "dither"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  capture: 2200,
  controls: {
    layout: { type: "select", options: ["curb", "crosswalk", "shoulder"], label: "Road edge" },
    wetReach: { type: "number", min: 0.35, max: 0.85, step: 0.05, label: "Wet reach" },
    speed: { type: "number", min: 0.25, max: 1.6, step: 0.05, label: "Light pace" },
    paused: { type: "boolean", label: "Pause light" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Aggregate seed" },
  },
  presets: [
    { name: "Curb Lane", description: "Water follows a low gutter and skirts one dry island.", props: { layout: "curb", wetReach: 0.70, speed: 0.85 } },
    { name: "Crosswalk Edge", description: "A wet diagonal trades places with painted bars and a dry upper field.", props: { layout: "crosswalk", wetReach: 0.60, speed: 0.90, seed: 4 } },
    { name: "Wide Shoulder", description: "A wide dry apron opens beside a slanted strip of water.", props: { layout: "shoulder", wetReach: 0.85, speed: 1.10, seed: 7 } },
  ],
  original: true,
  credits: [],
};
