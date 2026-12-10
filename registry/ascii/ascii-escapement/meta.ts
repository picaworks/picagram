import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-escapement",
  title: "Escapement",
  category: "ascii",
  description: "Two anchor pallets take turns holding a toothed clock wheel and releasing it to the next catch.",
  tags: ["clock", "anchor", "gear", "braille", "mechanism"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  capture: 1040,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    support: { type: "select", options: ["bench", "pendulum", "cutaway"], label: "Clock support" },
    beat: { type: "number", min: 540, max: 1500, step: 20, label: "Time per catch in milliseconds" },
    teeth: { type: "number", min: 10, max: 18, step: 1, label: "Wheel teeth" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Bench Clock", description: "The wheel and anchor sit in a low two post frame.", props: { support: "bench", teeth: 14 } },
    { name: "Tall Pendulum", description: "A visible pendulum swings in the tall frame beneath a wheel with narrow teeth.", props: { support: "pendulum", teeth: 17, beat: 1120 } },
    { name: "Cutaway Clock", description: "Broad teeth meet the anchor beside a single exposed bracket.", props: { support: "cutaway", teeth: 10, beat: 820 } },
  ],
  original: true,
  credits: [],
};
