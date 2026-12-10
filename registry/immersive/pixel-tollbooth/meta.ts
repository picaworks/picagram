import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-tollbooth", title: "Tollbooth", category: "immersive",
  description: "A striped barrier rises as a small car passes a glazed toll kiosk.",
  tags: ["pixel", "isometric", "street", "transit"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["single", "checkpoint", "rural"], label: "Crossing" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Single Lane", description: "One wide canopy shades a single island and lifting arm.", props: { layout: "single" } },
    { name: "Checkpoint", description: "An extended canopy and a second closed arm frame the crossing.", props: { layout: "checkpoint" } },
    { name: "Country Crossing", description: "A smaller booth stands beside a verge of firs.", props: { layout: "rural" } },
  ],
};
