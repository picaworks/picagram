import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-apple-cider-mill", title: "Apple Cider Mill", category: "immersive",
  description: "A paddled waterwheel turns beside a gabled cider house and a slatted apple crate.",
  tags: ["pixel", "isometric", "mill", "harvest"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["press", "harvest", "lean-to"], label: "Mill yard" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Press Yard", description: "One apple crate sits beside the low timber mill.", props: { layout: "press" } },
    { name: "Harvest Stack", description: "A second fruit bin and a higher loft fill the yard.", props: { layout: "harvest" } },
    { name: "Covered Bin", description: "A timber canopy shelters the side of the mill.", props: { layout: "lean-to" } },
  ],
};
