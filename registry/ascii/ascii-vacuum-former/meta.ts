import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-vacuum-former",
  title: "Vacuum Former",
  category: "ascii",
  description: "A marked sheet lowers between guide rails and bends over the shoulders of a fixed forming die.",
  tags: ["forming", "mold", "tooling", "mechanism", "glyph-grid"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    die: { type: "select", options: ["low", "ribs", "dome"], label: "Die profile" },
    stroke: { type: "number", min: 0.75, max: 1, step: 0.05, label: "Press stroke" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Cycle speed" },
    paused: { type: "boolean", label: "Pause former" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Low Former", description: "A broad flat mold top gives the clamped sheet two clean shoulders.", props: { die: "low", stroke: 1, speed: 1 } },
    { name: "Twin Ribs", description: "Two offset ribs shape separate crests in one continuous sheet.", props: { die: "ribs", stroke: 1, speed: 0.85 } },
    { name: "High Dome", description: "The film stretches over a tall dome with a shorter press stroke.", props: { die: "dome", stroke: 0.9, speed: 1 } },
  ],
  original: true,
  credits: [],
};
