import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-snowline-traverse",
  title: "Snowline Traverse",
  category: "immersive",
  description: "A skier cuts wide turns across an exposed snowfield with narrow tracks following the slope.",
  tags: ["pixel", "isometric", "skiing", "snow", "mountain"],
  facets: ["animated", "canvas"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  capture: 4000,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    terrain: { type: "select", options: ["ridge","bowl","saddle"], label: "Snowfield profile" },
    turnSweep: { type: "number", min: 2.5, max: 4.5, step: 0.25, label: "Turn sweep" },
    cycleSeconds: { type: "number", min: 7, max: 15, step: 1, label: "Descent seconds" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Turn phase seed" },
  },
  presets: [
    { name: "Ridge Run", description: "A diagonal crest opens onto a broad fall line and exposed layers.", props: { terrain: "ridge", turnSweep: 4, cycleSeconds: 9 } },
    { name: "Open Bowl", description: "High rocky sides cradle a wide open snowfield.", props: { terrain: "bowl", turnSweep: 4.5, cycleSeconds: 11 } },
    { name: "Saddle Crossing", description: "The skier enters through a gap between unequal crests and takes tighter turns.", props: { terrain: "saddle", turnSweep: 3.25, cycleSeconds: 8 } },
  ],
};
