import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "soap-bubble-neck",
  title: "Soap Bubble Neck",
  category: "shaders",
  description: "Two hollow soap membranes draw together around a narrow neck while interference fringes slip along their skin.",
  tags: ["soap", "membrane", "bubbles", "neck", "physics"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["pair", "pendant", "cluster"], label: "Construction" },
    tension: { type: "number", min: 0, max: 1, step: 0.05, label: "Neck tension" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Joined Pair", description: "Unequal chambers stretch sideways across a common neck.", props: { form: "pair", tension: 0.65, speed: 0.85 } },
    { name: "Pendant", description: "A smaller chamber hangs below a tilting membrane.", props: { form: "pendant", tension: 0.85, speed: 0.6 } },
    { name: "Third Chamber", description: "A third lobe rises from the shoulder of the joined pair.", props: { form: "cluster", tension: 0.4, speed: 1 } },
  ],
};
