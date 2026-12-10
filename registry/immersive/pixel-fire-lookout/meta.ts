import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-fire-lookout", title: "Fire Lookout", category: "immersive",
  description: "A signal flag ripples above the glazed cabin of a timber fire lookout.",
  tags: ["pixel", "isometric", "forestry", "signal"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["ridge", "headland", "forest"], label: "Lookout setting" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Ridge Station", description: "A tall braced cabin stands above a pair of firs.", props: { layout: "ridge" } },
    { name: "Coastal Headland", description: "A low rocky shoulder supports a broad lookout deck.", props: { layout: "headland" } },
    { name: "Forest Post", description: "A closer cluster of firs frames the raised cabin.", props: { layout: "forest" } },
  ],
};
