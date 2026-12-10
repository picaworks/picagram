import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-rooftop-apiary", title: "Rooftop Apiary", category: "immersive",
  description: "Bands of bees make low looping flights between stacked rooftop hives and a planted bed.",
  tags: ["pixel", "isometric", "bees", "garden"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["pair", "rows", "nursery"], label: "Hive yard" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Two Colonies", description: "A pair of offset hive stacks opens onto the roof garden.", props: { layout: "pair" } },
    { name: "Honey Flow", description: "Three towers of supers share the roof.", props: { layout: "rows" } },
    { name: "Starter Colony", description: "One squat hive faces two broad forage beds.", props: { layout: "nursery" } },
  ],
};
