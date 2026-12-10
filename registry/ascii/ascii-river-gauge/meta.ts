import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-river-gauge",
  title: "River Gauge",
  category: "ascii",
  description: "A ruled gauge post stands in moving water while a float follows the changing level.",
  tags: ["river", "hydrology", "measurement", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["bank", "pier", "flood"], label: "Gauge location" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Current rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Reed Bank", description: "A near-bank reading staff shares the waterline with reeds.", props: { scene: "bank" } },
    { name: "Pier Piles", description: "A gauge hangs from the bracing of a timber landing.", props: { scene: "pier" } },
    { name: "High Water", description: "The current reaches the upper marks on the gauge.", props: { scene: "flood" } },
  ],
  original: true,
  credits: [],
};
