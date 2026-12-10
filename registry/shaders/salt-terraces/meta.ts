import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "salt-terraces",
  title: "Salt Terraces",
  category: "shaders",
  description: "Thin mineral ledges descend into brine pools where a moving waterline picks out the lowest step.",
  tags: ["salt", "geology", "pools", "brine", "contours"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["basin", "chain", "inlet"], label: "Construction" },
    levels: { type: "number", min: 0, max: 1, step: 0.05, label: "Ledge count" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Dry Basin", description: "One broad pool sits inside raised irregular salt shelves.", props: { form: "basin", levels: 0.6, speed: 0.65 } },
    { name: "Pool Chain", description: "Three shallow basins meet along a narrow mineral ridge.", props: { form: "chain", levels: 0.8, speed: 0.8 } },
    { name: "Tidal Inlet", description: "An open channel feeds an elongated pool from the east.", props: { form: "inlet", levels: 0.35, speed: 0.55 } },
  ],
};
