import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-bench-caliper",
  title: "Bench Caliper",
  category: "ascii",
  description: "A moving jaw crosses a fixed scale until it meets the specimen and its gap reading settles.",
  tags: ["measure", "caliper", "instrument", "mechanism"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  capture: 900,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    instrument: { type: "select", options: ["outside", "step", "plate"], label: "Instrument" },
    size: { type: "number", min: 6, max: 16, step: 1, label: "Illustrative specimen width" },
    speed: { type: "number", min: 0.5, max: 2, step: 0.05, label: "Stroke rate" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Outside Jaws", description: "Deep jaws close around the outer faces of a solid block.", props: { instrument: "outside" } },
    { name: "Step Gauge", description: "An offset lower jaw meets the exposed shoulder of a stepped block.", props: { instrument: "step", size: 14 } },
    { name: "Thickness Plate", description: "Short jaw noses meet the ends of narrow plate stock.", props: { instrument: "plate", size: 6 } },
  ],
  original: true,
  credits: [],
};
