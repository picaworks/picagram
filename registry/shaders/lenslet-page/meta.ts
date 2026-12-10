import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "lenslet-page",
  title: "Lenslet Page",
  category: "shaders",
  description: "A row of glass lenslets breaks a moving ruled line into bowed magnified segments.",
  tags: ["glass", "print", "ruling", "lens", "magnification"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["sheet", "ribbon", "staggered"], label: "Construction" },
    power: { type: "number", min: 0, max: 1, step: 0.05, label: "Lens power" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Contact Sheet", description: "Round lenslets sit in three rows on a wide paper sheet.", props: { form: "sheet", power: 0.7, speed: 0.8 } },
    { name: "Pocket Strip", description: "Five lenses run along a slim carrier with a single rule.", props: { form: "ribbon", power: 0.95, speed: 0.6 } },
    { name: "Offset Rows", description: "Alternating rows put the ruled line through different lens centers.", props: { form: "staggered", power: 0.45, speed: 1.1 } },
  ],
};
