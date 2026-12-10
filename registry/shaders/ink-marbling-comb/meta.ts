import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ink-marbling-comb",
  title: "Ink Marbling Comb",
  category: "shaders",
  description: "A toothed comb pulls striped ink into feathered curls across a shallow rectangular marbling bath.",
  tags: ["marbling", "ink", "ebru", "comb", "paper"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["feather", "return", "rake"], label: "Construction" },
    teeth: { type: "number", min: 0, max: 1, step: 0.05, label: "Tooth spacing" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Feather Pull", description: "Parallel teeth draw one row of long feathers through the bath.", props: { form: "feather", teeth: 0.65, speed: 0.7 } },
    { name: "Return Pass", description: "Offset teeth pull an opposing row between the first feathers.", props: { form: "return", teeth: 0.4, speed: 0.85 } },
    { name: "Broad Rake", description: "A diagonal rake cuts widely spaced chevrons through the ink.", props: { form: "rake", teeth: 0.85, speed: 0.55 } },
  ],
};
