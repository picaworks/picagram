import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-tea-strainer",
  title: "Tea Strainer",
  category: "ascii",
  description: "Tea falls from a suspended mesh basket into the open mouth of a cup.",
  tags: ["tea", "kitchen", "mesh", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["cup", "glass", "bowl"], label: "Brewing vessel" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Drip rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Breakfast Cup", description: "A round handled cup catches the falling tea.", props: { scene: "cup" } },
    { name: "Tasting Glass", description: "A narrow glass sits beneath the sieve.", props: { scene: "glass" } },
    { name: "Tea Bowl", description: "A low footed bowl catches the stream in a broad pool.", props: { scene: "bowl" } },
  ],
  original: true,
  credits: [],
};
