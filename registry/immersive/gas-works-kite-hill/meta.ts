import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "gas-works-kite-hill",
  title: "Gas Works Kite Hill",
  category: "immersive",
  description: "A diamond kite leans into the wind over a cutaway Seattle park with preserved gasworks and a low lake shore.",
  tags: ["pixel", "isometric", "seattle", "kite", "park"],
  facets: ["animated", "canvas"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["hill", "shore", "court"], label: "Park layout" },
    kiteSize: { type: "number", min: 5, max: 8, step: 0.5, label: "Kite size" },
    gust: { type: "number", min: 0.15, max: 1, step: 0.05, label: "Gust strength" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Seed" },
  },
  presets: [
    { name: "Hill Crest", description: "A raised lawn gives the flyer a clear stance above the lake and retired equipment.", props: { layout: "hill", kiteSize: 7, gust: 0.65 } },
    { name: "Shore Slope", description: "A low wide slope follows a broader lake frontage below the kite.", props: { layout: "shore", kiteSize: 8, gust: 0.8 } },
    { name: "Works Court", description: "A stepped civic court puts the flyer close to the preserved plant.", props: { layout: "court", kiteSize: 6, gust: 0.45 } },
  ],
};
