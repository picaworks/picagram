import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "soap-film-drain", title: "Soap Film Drain", category: "shaders",
  description: "Bands of uneven thickness descend through a soap film held by a fixed wire frame.",
  tags: ["soap-film", "interference", "meniscus", "drainage", "wire"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true, palette: ["fg", "bg"],
  controls: {
    frame: { type: "select", options: ["tall", "wide", "twin"], label: "Wire frame shape" },
    breadth: { type: "number", min: 0.3, max: 0.85, step: 0.01, label: "Band breadth" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Drainage rate" },
    paused: { type: "boolean", label: "Pause drainage" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Film profile seed" },
  },
  presets: [
    { name: "Tall Loop", description: "One tall hand loop holds a clear cap above the bowed descending bands.", props: { frame: "tall", breadth: 0.59, speed: 0.8 } },
    { name: "Wide Frame", description: "Flatter sides carry broad bands through the shallow horizontal film.", props: { frame: "wide", breadth: 0.78, speed: 0.65, seed: 6 } },
    { name: "Twin Cells", description: "Two unequal loops on one wire fork drain with distinct contour phases.", props: { frame: "twin", breadth: 0.41, speed: 0.95, seed: 9 } },
  ],
  original: true, credits: [],
};
