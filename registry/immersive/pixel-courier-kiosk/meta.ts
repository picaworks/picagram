import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-courier-kiosk", title: "Courier Kiosk", category: "immersive",
  description: "A cargo bicycle travels past the awning and sorted parcel bins of a neighborhood courier kiosk.",
  tags: ["pixel", "isometric", "bicycle", "city"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["market", "dispatch", "shelter"], label: "Dispatch stand" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Market Stop", description: "A broad striped awning shades three parcel boxes.", props: { layout: "market" } },
    { name: "Dispatch Counter", description: "A tall locker wall stands beside the counter.", props: { layout: "dispatch" } },
    { name: "Rain Shelter", description: "A deeper canopy and side screen shelter the waiting parcels.", props: { layout: "shelter" } },
  ],
};
