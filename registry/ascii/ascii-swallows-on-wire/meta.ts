import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-swallows-on-wire",
  title: "Swallows on Wire",
  category: "ascii",
  description: "A swallow banks above perched birds on a sagging telephone wire.",
  tags: ["birds", "telephone", "flight", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["span", "pole", "double"], label: "Wire crossing" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Flight speed" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Open Span", description: "A single wire dips between two unseen poles.", props: { scene: "span" } },
    { name: "Crossarm", description: "Insulators and a timber pole break the skyline.", props: { scene: "pole" } },
    { name: "Double Wire", description: "Two sagging wires divide the flock into tiers.", props: { scene: "double" } },
  ],
  original: true,
  credits: [],
};
