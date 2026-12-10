import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "folded-fanlight",
  title: "Folded Fanlight",
  category: "shaders",
  description: "A traveling band of daylight crosses radial pleats inside an arched fanlight window.",
  tags: ["architecture", "window", "fanlight", "folded", "daylight"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg"],
  controls: {
    form: { type: "select", options: ["arch", "quarter", "oculus"], label: "Construction" },
    folds: { type: "number", min: 0, max: 1, step: 0.05, label: "Pleat count" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Transom", description: "A full half-round transom rests on a double sill.", props: { form: "arch", folds: 0.65, speed: 0.7 } },
    { name: "Corner Light", description: "A quarter window fans upward from its left corner.", props: { form: "quarter", folds: 0.35, speed: 0.55 } },
    { name: "Oculus", description: "The folds meet at the center of a circular attic light.", props: { form: "oculus", folds: 0.85, speed: 0.95 } },
  ],
};
