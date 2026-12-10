import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-seam-allowance",
  title: "Seam Allowance",
  category: "ascii",
  description: "A stitching point follows a dashed inset seam inside a notched paper sewing pattern.",
  tags: ["sewing", "textile", "pattern", "braille", "diagram"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    pattern: { type: "select", options: ["pocket", "collar", "sleeve"], label: "Paper pattern" },
    allowance: { type: "number", min: 1, max: 3, step: 0.25, label: "Seam allowance" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Stitch speed" },
    paused: { type: "boolean", label: "Pause stitch" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Pocket", description: "A tapered pocket has a wide opening and matching side notches.", props: { pattern: "pocket", allowance: 2, speed: 1 } },
    { name: "Collar", description: "A low curved collar places its grain line across a shallow central band.", props: { pattern: "collar", allowance: 1.5, speed: 0.8 } },
    { name: "Sleeve Panel", description: "A high curved cap distinguishes one front notch from two back notches.", props: { pattern: "sleeve", allowance: 2.5, speed: 1.1 } },
  ],
  original: true,
  credits: [],
};
