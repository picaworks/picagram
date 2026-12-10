import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-wind-sock",
  title: "Wind Sock",
  category: "ascii",
  description: "A striped fabric wind sock lifts and folds around its mast.",
  tags: ["airport", "wind", "fabric", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["breeze", "gale", "lull"], label: "Wind condition" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Flutter rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Field Breeze", description: "A tapered sock hangs at an easy angle from the mast.", props: { scene: "breeze" } },
    { name: "Crossfield Gale", description: "A stretched sleeve streams nearly level.", props: { scene: "gale" } },
    { name: "Hangar Lull", description: "The slack sleeve folds steeply toward the pole.", props: { scene: "lull" } },
  ],
  original: true,
  credits: [],
};
