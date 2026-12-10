import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "bubble-wrap-compression", title: "Bubble Wrap Compression", category: "shaders",
  description: "A moving load flattens molded cells in a swatch of bubble wrap, and the cavities recover as the pressure moves on.",
  tags: ["plastic", "packaging", "relief", "pressure", "material"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    path: { type: "select", options: ["row", "diagonal", "edge"], label: "Pressure path" },
    width: { type: "number", min: 0.12, max: 0.36, step: 0.01, label: "Pressure width" },
    speed: { type: "number", min: 0, max: 1.4, step: 0.05, label: "Travel speed" },
    paused: { type: "boolean", label: "Pause compression" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Mold variation seed" },
  },
  presets: [
    { name: "Row Press", description: "A broad load travels straight through the level rows of a wide swatch.", props: { path: "row", width: 0.24, speed: 0.8 } },
    { name: "Diagonal Load", description: "Pressure crosses a tilted, staggered swatch from one corner to the other.", props: { path: "diagonal", width: 0.2, speed: 0.75 } },
    { name: "Edge Roll", description: "A curved front rolls out from the top edge of a compact swatch.", props: { path: "edge", width: 0.28, speed: 0.7 } },
  ],
  original: true, credits: [],
};
