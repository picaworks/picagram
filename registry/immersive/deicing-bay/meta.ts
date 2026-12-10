import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "deicing-bay",
  title: "Deicing Bay",
  category: "immersive",
  description: "A truck's articulated boom sweeps a narrow spray across the wing of a parked plane.",
  tags: ["pixel", "isometric", "airport", "airplane", "deicing"],
  facets: ["animated", "canvas"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    apron: { type: "select", options: ["nose","side","split"], label: "Apron layout" },
    sweep: { type: "number", min: 0.35, max: 0.85, step: 0.05, label: "Sweep extent" },
    cycleSeconds: { type: "number", min: 6, max: 18, step: 1, label: "Sweep seconds" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Sweep phase seed" },
  },
  presets: [
    { name: "Nose In", description: "The stationary plane sits in a straight marked service bay with a close truck position.", props: { apron: "nose", sweep: 0.7, cycleSeconds: 9 } },
    { name: "Side Stand", description: "A diagonal aircraft and near truck sit beside a rear equipment block.", props: { apron: "side", sweep: 0.6, cycleSeconds: 11 } },
    { name: "Split Pad", description: "A separate truck pad borders the angled aircraft stand and leaves a painted gap.", props: { apron: "split", sweep: 0.8, cycleSeconds: 10 } },
  ],
};
