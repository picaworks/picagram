import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "iris-diaphragm",
  title: "Iris Diaphragm",
  category: "shaders",
  description: "Overlapping steel leaves open and close around the polygonal eye of a lens diaphragm.",
  tags: ["aperture", "optics", "instrument", "blades", "metal"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg"],
  controls: {
    form: { type: "select", options: ["hexagon", "octagon", "square"], label: "Construction" },
    opening: { type: "number", min: 0, max: 1, step: 0.05, label: "Aperture travel" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Six Leaves", description: "Six broad leaves form a crisp hexagonal throat.", props: { form: "hexagon", opening: 0.65, speed: 0.85 } },
    { name: "Eight Leaves", description: "Narrower steel leaves make a fine octagonal iris.", props: { form: "octagon", opening: 0.95, speed: 0.55 } },
    { name: "Four Leaves", description: "Four broad plates slide around a square opening.", props: { form: "square", opening: 0.45, speed: 1.1 } },
  ],
};
