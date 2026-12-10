import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "moving-sundial",
  title: "Moving Sundial",
  category: "shaders",
  description: "A triangular gnomon casts a turning wedge across a calibrated dial plate.",
  tags: ["sundial", "shadow", "time", "brass", "dial"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg"],
  controls: {
    form: { type: "select", options: ["oval", "tablet", "half"], label: "Construction" },
    travel: { type: "number", min: 0, max: 1, step: 0.05, label: "Shadow arc" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Garden Dial", description: "An oval bronze face carries a ring of cut hour marks.", props: { form: "oval", travel: 0.75, speed: 0.7 } },
    { name: "Survey Tablet", description: "A square slab sets the hour arc inside straight edges.", props: { form: "tablet", travel: 1, speed: 0.55 } },
    { name: "Noon Sector", description: "A short sector concentrates the marks in a half circle.", props: { form: "half", travel: 0.45, speed: 1.05 } },
  ],
};
