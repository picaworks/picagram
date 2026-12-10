import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-clock-correction",
  title: "Clock Correction",
  category: "ascii",
  description: "A correction scale drifts from a fixed clock reference, then catches up until both index marks align.",
  tags: ["clock", "timing", "calibration", "scale", "glyph-grid"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    layout: { type: "select", options: ["linear", "split", "coarse-fine"], label: "Scale arrangement" },
    offset: { type: "number", min: 3, max: 9, step: 1, label: "Maximum drift" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Correction speed" },
    paused: { type: "boolean", label: "Pause clocks" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Linear Sync", description: "Two full graduations show the index separation across one central guide.", props: { layout: "linear", offset: 7, speed: 1 } },
    { name: "Split Index", description: "Separated tick groups leave a wide opening around the index marks.", props: { layout: "split", offset: 8, speed: 0.9 } },
    { name: "Coarse Fine", description: "A fine correction scale tracks against broad reference divisions.", props: { layout: "coarse-fine", offset: 6, speed: 1.1 } },
  ],
  original: true,
  credits: [],
};
