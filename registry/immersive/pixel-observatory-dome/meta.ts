import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-observatory-dome", title: "Observatory Dome", category: "immersive",
  description: "A faceted observatory dome turns its open slit and telescope above a squat masonry drum.",
  tags: ["pixel", "isometric", "astronomy", "telescope"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["summit", "annex", "array"], label: "Observatory site" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Summit Instrument", description: "A single observatory and short entry stair occupy a stone pad.", props: { layout: "summit" } },
    { name: "Service Annex", description: "A flat operations wing joins the drum.", props: { layout: "annex" } },
    { name: "Twin Station", description: "A small auxiliary dome stands beside the main telescope.", props: { layout: "array" } },
  ],
};
