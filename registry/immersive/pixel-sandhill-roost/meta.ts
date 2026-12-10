import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-sandhill-roost", title: "Sandhill Roost", category: "immersive",
  description: "Long-necked cranes rise and dip their heads among narrow reed islands.",
  tags: ["pixel", "isometric", "birds", "wetland"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["pair", "flock", "island"], label: "Flock arrangement" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Reed Pair", description: "Two cranes share a shallow shelf beside the reeds.", props: { layout: "pair" } },
    { name: "Marsh Flock", description: "A third bird feeds behind the leading pair.", props: { layout: "flock" } },
    { name: "Lone Island", description: "One crane wades beside a broad isolated reed bank.", props: { layout: "island" } },
  ],
};
