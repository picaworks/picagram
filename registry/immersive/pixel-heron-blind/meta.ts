import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-heron-blind",
  title: "Heron Blind",
  category: "immersive",
  description: "A heron steps through a shallow cutaway wetland and plants its toes in a small ripple.",
  tags: ["pixel", "isometric", "wetland", "heron", "bird"],
  facets: ["animated", "canvas"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    bank: { type: "select", options: ["reeds","gravel","boardwalk"], label: "Wetland layout" },
    stride: { type: "number", min: 1.25, max: 2.75, step: 0.25, label: "Stride length" },
    cycleSeconds: { type: "number", min: 6, max: 12, step: 1, label: "Cycle seconds" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Step phase seed" },
  },
  presets: [
    { name: "Reed Opening", description: "Two reed banks leave an opening onto the heron's shallow route.", props: { bank: "reeds", stride: 2.25, cycleSeconds: 8 } },
    { name: "Gravel Shoal", description: "Low exposed stones take the place of the near reed stand.", props: { bank: "gravel", stride: 2.75, cycleSeconds: 9 } },
    { name: "Boardwalk Blind", description: "A low plank walk runs along the near bank beside the open feeding water.", props: { bank: "boardwalk", stride: 1.75, cycleSeconds: 7 } },
  ],
};
