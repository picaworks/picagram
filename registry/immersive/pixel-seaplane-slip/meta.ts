import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-seaplane-slip", title: "Seaplane Slip", category: "immersive",
  description: "A high-wing floatplane nods on twin pontoons beside a timber landing slip.",
  tags: ["pixel", "isometric", "aviation", "waterfront"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["pier", "boathouse", "buoys"], label: "Mooring" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Finger Pier", description: "The floatplane rides beside a narrow piling dock.", props: { layout: "pier" } },
    { name: "Boathouse", description: "A pitched-roof shelter stands at the head of the slip.", props: { layout: "boathouse" } },
    { name: "Buoy Field", description: "Two tall marker buoys share the open mooring.", props: { layout: "buoys" } },
  ],
};
