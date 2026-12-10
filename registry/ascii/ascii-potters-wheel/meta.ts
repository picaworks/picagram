import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-potters-wheel",
  title: "Potter's Wheel",
  category: "ascii",
  description: "Turning clay carries a moving slip mark around a vessel on a low kick wheel.",
  tags: ["studio", "ceramics", "vessel", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["jar", "bowl", "bottle"], label: "Vessel profile" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Wheel speed" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Storage Jar", description: "A shouldered jar turns on the clay bat.", props: { scene: "jar" } },
    { name: "Open Bowl", description: "A wide, shallow vessel sits below its elliptical lip.", props: { scene: "bowl" } },
    { name: "Bottle Neck", description: "A narrow neck rises from full clay shoulders.", props: { scene: "bottle" } },
  ],
  original: true,
  credits: [],
};
