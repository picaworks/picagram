import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "worn-enamel", title: "Worn Enamel", category: "shaders",
  description: "Grazing light crosses an enamel plate and picks out the exposed metal along its chipped rim.",
  tags: ["enamel", "plate", "chips", "metal", "rim"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    placement: { type: "select", options: ["corner", "rim", "side"], label: "Wear placement" },
    wear: { type: "number", min: 0.2, max: 0.9, step: 0.01, label: "Chip extent" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Light pace" },
    paused: { type: "boolean", label: "Pause light" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Fracture seed" },
  },
  presets: [
    { name: "Corner Chip", description: "A chipped corner joins two edges and leaves a broad quiet face.", props: { placement: "corner", wear: 0.64, speed: 0.8 } },
    { name: "Tray Rim", description: "A thin interrupted band follows all four edges of the molded tray rim.", props: { placement: "rim", wear: 0.76, speed: 0.6, seed: 5 } },
    { name: "Side Scuff", description: "One worn edge carries a longer interrupted chip with an intact opposite edge.", props: { placement: "side", wear: 0.80, speed: 0.7, seed: 7 } },
  ],
  original: true, credits: [],
};
