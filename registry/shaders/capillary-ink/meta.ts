import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "capillary-ink",
  title: "Capillary Ink",
  category: "shaders",
  description: "Pigment wicks into directional paper fibers from a fixed edge and leaves an open field for type.",
  tags: ["paper", "pigment", "wicking", "fibers", "margin"],
  facets: ["animated", "background", "shader", "webgl", "dither"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  controls: {
    placement: { type: "select", options: ["margin", "bottom", "corner"], label: "Pigment source" },
    reach: { type: "number", min: 0.12, max: 0.4, step: 0.01, label: "Maximum reach" },
    tooth: { type: "number", min: 0.2, max: 1, step: 0.05, label: "Paper tooth" },
    speed: { type: "number", min: 0, max: 1.6, step: 0.05, label: "Wick speed" },
    paused: { type: "boolean", label: "Pause pigment" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Paper fiber seed" },
  },
  presets: [
    {
      name: "Margin Wash",
      description: "A fine upright wash enters from the left edge and opens onto a large area for type.",
      props: { placement: "margin", reach: 0.27, tooth: 0.65, speed: 1, seed: 1 },
    },
    {
      name: "Bottom Bleed",
      description: "A stronger band rises from the lower edge and leaves the upper field clear.",
      props: { placement: "bottom", reach: 0.32, tooth: 0.85, speed: 0.8, seed: 6 },
    },
    {
      name: "Two Corner Wick",
      description: "Two connected washes enter along the left and lower edges with different reach.",
      props: { placement: "corner", reach: 0.25, tooth: 0.55, speed: 0.7, seed: 9 },
    },
  ],
  original: true,
  credits: [],
};
