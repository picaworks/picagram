import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "snowplow-pass", title: "Snowplow Pass", category: "immersive",
  description: "A small truck pushes a widening berm along a snowy service lane between two covered vehicle bays.",
  tags: ["pixel", "isometric", "snow", "truck", "road"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 1950,
  controls: {
    layout: { type: "select", options: ["straight", "depot", "ridge"], label: "Service lane layout" },
    snowWidth: { type: "number", min: 2.2, max: 3.4, step: 0.05, label: "Width of cleared snow" },
    cycle: { type: "number", min: 8, max: 18, step: 0.5, label: "Seconds per pass and return" },
    paused: { type: "boolean", label: "Pause truck" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Straight Service Road", description: "A straight lane joins two small sheds beside a low snow bank.", props: { layout: "straight", snowWidth: 2.8, cycle: 12 } },
    { name: "Depot Corner", description: "The plow bends beside a loading platform and reaches a shallow covered bay.", props: { layout: "depot", snowWidth: 2.6, cycle: 10.5 } },
    { name: "Ridge Lane", description: "The lane rises diagonally past cut terrain to an elevated shelter.", props: { layout: "ridge", snowWidth: 3.15, cycle: 13 } },
  ],
};
