import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "rooftop-laundry", title: "Rooftop Laundry", category: "immersive",
  description: "A passing gust lifts two pinned sheets above a small rooftop terrace.",
  tags: ["pixel", "isometric", "rooftop", "cloth", "wind"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 1800,
  controls: {
    layout: { type: "select", options: ["terrace", "yard", "twin"], label: "Rooftop layout" },
    clothLength: { type: "number", min: 0.75, max: 1.18, step: 0.01, label: "Sheet length" },
    gust: { type: "number", min: 0.25, max: 1, step: 0.05, label: "Gust strength" },
    paused: { type: "boolean", label: "Pause wind" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Roof Terrace", description: "A long line crosses an open roof between a stair head and a low parapet.", props: { layout: "terrace", clothLength: 1, gust: 0.7 } },
    { name: "Narrow Yard", description: "One short angled line shares a narrow enclosure with a stair head on the opposite side.", props: { layout: "yard", clothLength: 1.12, gust: 0.55 } },
    { name: "Twin Lines", description: "Two lines hang at different heights on a roof with a raised rear terrace.", props: { layout: "twin", clothLength: 0.94, gust: 0.8 } },
  ],
};
