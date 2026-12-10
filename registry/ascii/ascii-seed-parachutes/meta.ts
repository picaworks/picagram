import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-seed-parachutes",
  title: "Seed Parachutes",
  category: "ascii",
  description: "Feathered seeds drift away from a dandelion head on a bowed stalk.",
  tags: ["botany", "wind", "dandelion", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["bank", "eddy", "gust"], label: "Seed flight" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Wind speed" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Meadow Bank", description: "Three seeds float across the open side of a standing flower.", props: { scene: "bank" } },
    { name: "Hedgerow Eddy", description: "A compact seed head releases seeds into deeper arcs.", props: { scene: "eddy" } },
    { name: "Crosswind", description: "A leaning stalk sends a longer procession across the page.", props: { scene: "gust" } },
  ],
  original: true,
  credits: [],
};
