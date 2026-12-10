import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-groundwater-section",
  title: "Groundwater Section",
  category: "ascii",
  description: "A changing water level crosses fixed geological layers and appears at a bank or in a well.",
  tags: ["groundwater", "geology", "section", "water table"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  capture: 850,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    geology: { type: "select", options: ["spring", "well", "confined"], label: "Geological section" },
    travel: { type: "number", min: 1, max: 3, step: 1, label: "Level travel in cells" },
    cycle: { type: "number", min: 3600, max: 10000, step: 200, label: "Cycle in milliseconds" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Spring Bank", description: "The water table meets a sloping bank and surfaces at the right edge.", props: { geology: "spring" } },
    { name: "Observation Well", description: "A cased well measures the moving table across a shallow basin.", props: { geology: "well", travel: 2 } },
    { name: "Confined Layer", description: "A standpipe shows the changing head of a saturated layer between solid beds.", props: { geology: "confined", cycle: 5600 } },
  ],
  original: true,
  credits: [],
};
