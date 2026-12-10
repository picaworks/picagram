import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-linen-yard", title: "Linen Yard", category: "immersive",
  description: "Hanging sheets catch a traveling fold between timber laundry posts.",
  tags: ["pixel", "isometric", "textile", "laundry"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["wash", "quilts", "double"], label: "Drying lines" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Wash Day", description: "Three broad sheets billow along one long line.", props: { layout: "wash" } },
    { name: "Quilt Rack", description: "Two deep quilts carry contrasting stitched bands.", props: { layout: "quilts" } },
    { name: "Double Line", description: "Four smaller cloths alternate between front and back ropes.", props: { layout: "double" } },
  ],
};
