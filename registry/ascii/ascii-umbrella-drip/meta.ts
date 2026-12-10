import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-umbrella-drip",
  title: "Umbrella Drip",
  category: "ascii",
  description: "Water slips from the tips of a sheltering umbrella and rings spread on the pavement.",
  tags: ["rain", "shelter", "puddle", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["dome", "golf", "parasol"], label: "Canopy shape" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Rain rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Dome Canopy", description: "A round umbrella sends rain toward its scalloped rim.", props: { scene: "dome" } },
    { name: "Golf Canopy", description: "A low, wide canopy catches a broad run of rain.", props: { scene: "golf" } },
    { name: "Pointed Parasol", description: "A high-peaked canopy directs water to close-set tips.", props: { scene: "parasol" } },
  ],
  original: true,
  credits: [],
};
