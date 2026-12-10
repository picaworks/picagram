import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-salmon-ladder", title: "Salmon Ladder", category: "immersive",
  description: "A salmon leaps through two open weir slots in a stepped channel and returns through a covered bypass.",
  tags: ["pixel", "isometric", "salmon", "water", "weir"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 1550,
  controls: {
    layout: { type: "select", options: ["straight", "side", "stone"], label: "Channel layout" },
    fishSize: { type: "number", min: 0.85, max: 1.25, step: 0.05, label: "Salmon size" },
    speed: { type: "number", min: 0.5, max: 1.6, step: 0.05, label: "Swim speed" },
    paused: { type: "boolean", label: "Pause salmon" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Straight Weirs", description: "Aligned slots climb through three long pools beside a covered return.", props: { layout: "straight", fishSize: 1.1, speed: 1 } },
    { name: "Side Step", description: "Opposite slots and narrowed end pools send the salmon across the channel between leaps.", props: { layout: "side", fishSize: 1.05, speed: 0.95 } },
    { name: "Stone Baffles", description: "Staggered wing walls and broad stone caps divide unequal pools.", props: { layout: "stone", fishSize: 1.15, speed: 1.05 } },
  ],
};
