import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "greenhouse-vent", title: "Greenhouse Vent", category: "immersive",
  description: "A hinged vent rises over exposed seed trays and returns to rest on the roof of a small greenhouse.",
  tags: ["pixel", "isometric", "greenhouse", "plants", "vent"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 1750,
  controls: {
    layout: { type: "select", options: ["lean", "gable", "twin"], label: "Greenhouse layout" },
    opening: { type: "number", min: 25, max: 65, step: 1, label: "Vent opening in degrees" },
    cycle: { type: "number", min: 5, max: 12, step: 0.5, label: "Seconds per cycle" },
    paused: { type: "boolean", label: "Pause vent" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Lean To", description: "A gently sloped roof connects a tall rear wall to a low entrance over parallel benches.", props: { layout: "lean", opening: 48, cycle: 8 } },
    { name: "Gable Bench", description: "A steeper roof crease ventilates a long central growing frame.", props: { layout: "gable", opening: 64, cycle: 9 } },
    { name: "Twin Bay", description: "A low second growing bay meets the higher vented enclosure at a step.", props: { layout: "twin", opening: 53, cycle: 8.5 } },
  ],
};
