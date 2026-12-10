import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "tide-polished-pebble",
  title: "Tide Polished Pebble",
  category: "shaders",
  description: "Light rolls over a waterworn stone, tracing its mineral seam above a few low ripples.",
  tags: ["coast", "pebble", "stone", "water", "geology"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg"],
  controls: {
    form: { type: "select", options: ["banded", "split", "eye"], label: "Construction" },
    polish: { type: "number", min: 0, max: 1, step: 0.05, label: "Surface polish" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Banded Flint", description: "A long flat stone carries a pale seam across its flank.", props: { form: "banded", polish: 0.75, speed: 0.65 } },
    { name: "Split Basalt", description: "A short angular cobble shows two narrow mineral cracks.", props: { form: "split", polish: 0.45, speed: 0.55 } },
    { name: "Eye Agate", description: "An upright oval holds nested mineral eyes above the tide.", props: { form: "eye", polish: 0.9, speed: 0.85 } },
  ],
};
