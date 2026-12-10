import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-rangefinder-patch",
  title: "Rangefinder Patch",
  category: "ascii",
  description: "Two halves of a glyph drawing slide into register inside a fixed optical finder.",
  tags: ["focus", "optics", "glyph grid", "finder"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  capture: 900,
  controls: {
    subject: { type: "select", options: ["rail", "corner", "post"], label: "Optical subject" },
    separation: { type: "number", min: 2, max: 6, step: 1, label: "Half separation in cells" },
    speed: { type: "number", min: 0.5, max: 2, step: 0.05, label: "Focus sweep rate" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Diagonal Rail", description: "Two pitched edges meet across the seam when the finder is aligned.", props: { subject: "rail", separation: 5 } },
    { name: "Corner Frame", description: "A stepped frame shifts in from the left and meets its lower edge.", props: { subject: "corner", separation: 4 } },
    { name: "Vertical Post", description: "A heavy post and thinner datum line realign together.", props: { subject: "post", separation: 6 } },
  ],
  original: true,
  credits: [],
};
