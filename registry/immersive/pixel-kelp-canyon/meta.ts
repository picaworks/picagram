import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-kelp-canyon",
  title: "Kelp Canyon",
  category: "immersive",
  description: "A passing current bends broad kelp blades above fixed roots on cutaway stone shelves.",
  tags: ["pixel", "isometric", "kelp", "reef", "underwater"],
  facets: ["animated", "canvas"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["shelf", "split", "arch"], label: "Canyon layout" },
    bladeSpan: { type: "number", min: 0.65, max: 1.15, step: 0.05, label: "Blade span" },
    current: { type: "number", min: 0.15, max: 0.95, step: 0.05, label: "Current strength" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Seed" },
  },
  presets: [
    { name: "Shelf Curtain", description: "Four blades form a curtain on one high bench with a smaller holdfast across the trench.", props: { layout: "shelf", bladeSpan: 0.9, current: 0.55 } },
    { name: "Split Canyon", description: "Two high ledges plant opposing groups of blades around an open central channel.", props: { layout: "split", bladeSpan: 0.8, current: 0.7 } },
    { name: "Arch Opening", description: "Kelp frames an exposed canyon with a stone arch bridging its far edge.", props: { layout: "arch", bladeSpan: 0.85, current: 0.45 } },
  ],
};
