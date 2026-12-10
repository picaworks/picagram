import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-page-imposition",
  title: "Page Imposition",
  category: "ascii",
  description: "A printed sheet folds around fixed creases to show how numbered panels become a booklet or accordion.",
  tags: ["print", "booklet", "folio", "fold", "diagram"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    layout: { type: "select", options: ["four-page", "eight-page", "accordion"], label: "Sheet arrangement" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Fold speed" },
    paused: { type: "boolean", label: "Pause folds" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    {
      name: "Four Page Folio",
      description: "A single upright crease closes an open spread into a small booklet.",
      props: { layout: "four-page", speed: 1, seed: 1 },
    },
    {
      name: "Eight Page Signature",
      description: "Four panels fold along a crosswise crease first and an upright crease second.",
      props: { layout: "eight-page", speed: 0.95, seed: 5 },
    },
    {
      name: "Three Panel Accordion",
      description: "Two outer leaves close on opposite sides of the fixed center panel.",
      props: { layout: "accordion", speed: 0.9, seed: 7 },
    },
  ],
  original: true,
  credits: [],
};
