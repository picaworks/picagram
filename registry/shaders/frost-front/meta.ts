import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "frost-front", title: "Frost Front", category: "shaders",
  description: "Angular frost stems branch from a cold window edge and leave the center of the pane clear.",
  tags: ["frost", "crystal", "glass", "fern", "winter"],
  facets: ["animated", "background", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    source: { type: "select", options: ["corner", "edge", "frame"], label: "Frost source" },
    extent: { type: "number", min: 0.38, max: 1.02, step: 0.02, label: "Inward reach" },
    branchScale: { type: "number", min: 0.65, max: 1.30, step: 0.05, label: "Branch size" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Growth pace" },
    paused: { type: "boolean", label: "Pause frost" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Branch seed" },
  },
  presets: [
    { name: "Corner Fern", description: "Three asymmetrical ferns enter from one cold corner and leave space below and to the right.", props: { source: "corner", extent: 0.86, branchScale: 1, speed: 0.8 } },
    { name: "Edge Band", description: "Four downward crystal stems share an upper rail and keep the lower pane clear.", props: { source: "edge", extent: 0.74, branchScale: 0.85, speed: 0.7, seed: 7 } },
    { name: "Framed Pane", description: "Short branches enter from both sides around an open central field.", props: { source: "frame", extent: 0.94, branchScale: 1.25, speed: 0.65, seed: 9 } },
  ],
  original: true, credits: [],
};
