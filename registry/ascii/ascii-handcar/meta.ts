import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-handcar",
  title: "Handcar",
  category: "ascii",
  description: "A pump trolley travels along a straight rail while its walking beam rocks over the axle.",
  tags: ["rail", "lever", "transport", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["ties", "trestle", "cut"], label: "Track setting" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Pump rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Sleeper Track", description: "Exposed sleepers pass under the iron wheels.", props: { scene: "ties" } },
    { name: "Open Trestle", description: "Triangular timber braces support an elevated track.", props: { scene: "trestle" } },
    { name: "Rock Cutting", description: "The trolley crosses a shallow cutting between two banks.", props: { scene: "cut" } },
  ],
  original: true,
  credits: [],
};
