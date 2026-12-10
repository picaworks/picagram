import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "bike-service-stand", title: "Bike Service Stand", category: "immersive",
  description: "A bright spoke marker turns with the raised wheel of a bicycle held in a small workshop stand.",
  tags: ["pixel", "isometric", "bicycle", "workshop", "wheel"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 1400,
  controls: {
    stand: { type: "select", options: ["freewheel", "rear", "bench"], label: "Service stand layout" },
    coastSeconds: { type: "number", min: 4, max: 12, step: 0.5, label: "Seconds per coast" },
    spinRate: { type: "number", min: 0.6, max: 1.8, step: 0.05, label: "Peak revolutions per second" },
    paused: { type: "boolean", label: "Pause wheel" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Freewheel", description: "A freestanding post clamps the top tube beside a compact workbench.", props: { stand: "freewheel", coastSeconds: 7.5, spinRate: 1.05 } },
    { name: "Rear Stand", description: "A low stand lifts the rear axle and keeps tools on the far side of the front wheel.", props: { stand: "rear", coastSeconds: 6, spinRate: 0.85 } },
    { name: "Bench Rack", description: "A braced arm reaches out from a long bench to hold the frame.", props: { stand: "bench", coastSeconds: 9, spinRate: 1.15 } },
  ],
};
