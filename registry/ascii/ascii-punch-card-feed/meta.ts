import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-punch-card-feed",
  title: "Punch Card Feed",
  category: "ascii",
  description: "A mechanical head punches a held card one row at a time before the guides feed it forward.",
  tags: ["paper", "machine", "punch card", "glyph grid"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  capture: 1425,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    pattern: { type: "select", options: ["alphabet", "stripe", "block"], label: "Card pattern" },
    interval: { type: "number", min: 600, max: 1650, step: 25, label: "Feed interval in milliseconds" },
    density: { type: "number", min: 0.35, max: 1, step: 0.05, label: "Punch density" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Pattern seed" },
  },
  presets: [
    { name: "Alphabet", description: "A repeated letter mask uses a wide card and twin side guides.", props: { pattern: "alphabet" } },
    { name: "Control Stripe", description: "Narrow stock carries a steady pair of tracks and a shorter head.", props: { pattern: "stripe", density: 0.6 } },
    { name: "Block Record", description: "Opposing blocks of punches alternate on stock with broader support feet.", props: { pattern: "block", density: 0.9 } },
  ],
  original: true,
  credits: [],
};
