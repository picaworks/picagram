import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "peel-test",
  title: "Peel Test",
  category: "shaders",
  description: "A laminate lifts from a matte board with a curved free edge that follows the moving line of contact.",
  tags: ["laminate", "paper", "peel", "curl", "adhesive"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  controls: {
    structure: { type: "select", options: ["full", "corner", "strip"], label: "Peel geometry" },
    curl: { type: "number", min: 0.35, max: 1, step: 0.05, label: "Lip turn" },
    travel: { type: "number", min: 0.25, max: 0.9, step: 0.05, label: "Peel travel" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Lift speed" },
    paused: { type: "boolean", label: "Pause lift" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Substrate grain seed" },
  },
  presets: [
    {
      name: "Full Edge",
      description: "The wide laminate lifts along an entire side and shows its curved lip above the bare board.",
      props: { structure: "full", curl: 0.7, travel: 0.7, speed: 0.8, seed: 1 },
    },
    {
      name: "Corner Lift",
      description: "A triangular flap lifts along a diagonal contact line and leaves both sides of the corner visible.",
      props: { structure: "corner", curl: 0.55, travel: 0.85, speed: 0.7, seed: 6 },
    },
    {
      name: "Narrow Strip",
      description: "A slim strip of tape curls back tightly along the center of the exposed board.",
      props: { structure: "strip", curl: 0.9, travel: 0.75, speed: 0.9, seed: 8 },
    },
  ],
  original: true,
  credits: [],
};
