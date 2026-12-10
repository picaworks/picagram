import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-tug-and-barge", title: "Tug and Barge", category: "immersive",
  description: "A short tug holds a loaded barge on its towline between channel markers.",
  tags: ["pixel", "isometric", "shipping", "water"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["timber", "freight", "empty"], label: "Cargo" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Log Tow", description: "A timber raft rides behind the wheelhouse.", props: { layout: "timber" } },
    { name: "Freight Deck", description: "Two stacks of lidded cargo replace the log deck.", props: { layout: "freight" } },
    { name: "Light Barge", description: "An empty coaming exposes the open deck.", props: { layout: "empty" } },
  ],
};
