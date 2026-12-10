import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "window-condensation",
  title: "Window Condensation",
  category: "shaders",
  description: "Water beads merge along one misted edge and leave fine tracks beside a clear area for text.",
  tags: ["glass", "condensation", "mist", "water", "droplets"],
  facets: ["animated", "background", "shader", "webgl", "dither"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  capture: 2400,
  controls: {
    placement: { type: "select", options: ["left", "right", "top"], label: "Wet edge" },
    reach: { type: "number", min: 0.7, max: 1.2, step: 0.05, label: "Inward reach" },
    speed: { type: "number", min: 0.2, max: 1.6, step: 0.05, label: "Droplet pace" },
    paused: { type: "boolean", label: "Pause water" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Bead seed" },
  },
  presets: [
    { name: "Left Streak", description: "Two runs of water gather on the left and leave a broad clear field beside them.", props: { placement: "left", reach: 1, speed: 0.9 } },
    { name: "Right Streak", description: "A tighter collection of beads leaves reading space to its left.", props: { placement: "right", reach: 0.85, speed: 0.75, seed: 7 } },
    { name: "Top Film", description: "Short runs descend from a thin horizontal film above the reading area.", props: { placement: "top", reach: 0.9, speed: 0.8, seed: 11 } },
  ],
  original: true,
  credits: [],
};
