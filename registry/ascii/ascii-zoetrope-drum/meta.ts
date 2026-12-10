import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-zoetrope-drum",
  title: "Zoetrope Drum",
  category: "ascii",
  description: "Viewing slots travel around a striped drum above a stationary spindle and foot.",
  tags: ["optics", "cinema", "rotation", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["horse", "wave", "flight"], label: "Picture band" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Drum speed" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Gallop Strip", description: "A running horse repeats around the lower band.", props: { scene: "horse" } },
    { name: "Rolling Wave", description: "A wave crest travels between pairs of slots.", props: { scene: "wave" } },
    { name: "Wing Study", description: "Alternating wing positions sweep around a tall narrow drum.", props: { scene: "flight" } },
  ],
  original: true,
  credits: [],
};
