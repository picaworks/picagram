import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "amber-inclusion",
  title: "Amber Inclusion",
  category: "shaders",
  description: "A winged insect, fern tip or air pocket hangs inside a polished piece of resin that turns under the light.",
  tags: ["resin", "fossil", "amber", "insect", "specimen"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["midge", "frond", "bubbles"], label: "Construction" },
    depth: { type: "number", min: 0, max: 1, step: 0.05, label: "Inclusion depth" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Winged Midge", description: "A veined insect sits diagonally inside a cabochon.", props: { form: "midge", depth: 0.65, speed: 0.65 } },
    { name: "Fern Tip", description: "A stem and paired leaves cross a tall resin shard.", props: { form: "frond", depth: 0.8, speed: 0.5 } },
    { name: "Air Pockets", description: "A trail of bubbles follows one edge of a rounded drop.", props: { form: "bubbles", depth: 0.45, speed: 0.95 } },
  ],
};
