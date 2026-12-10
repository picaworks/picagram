import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-funicular-crossing",
  title: "Funicular Crossing",
  category: "ascii",
  description: "Two counterbalanced hillside cars climb and descend past a split in the track.",
  tags: ["transport", "cable", "incline", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["hillside", "viaduct", "summit"], label: "Track section" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Cable speed" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Hillside Loop", description: "Two cars meet at a short passing loop on an open slope.", props: { scene: "hillside" } },
    { name: "Masonry Viaduct", description: "Pier arches support the cable line.", props: { scene: "viaduct" } },
    { name: "Summit Station", description: "A pitched station roof marks the top terminal.", props: { scene: "summit" } },
  ],
  original: true,
  credits: [],
};
