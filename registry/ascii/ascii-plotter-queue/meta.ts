import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-plotter-queue",
  title: "Plotter Queue",
  category: "ascii",
  description: "A mechanical carriage draws paths in stroke order, lifts the pen between lines, and feeds the finished sheet through its rollers.",
  tags: ["plotter", "print", "drawing", "braille", "diagram"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  capture: 5300,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    drawing: { type: "select", options: ["contours", "plan", "lettering"], label: "Drawing" },
    speed: { type: "number", min: 0.5, max: 2, step: 0.05, label: "Cycle speed" },
    progress: { type: "number", min: -1, max: 100, step: 1, label: "Completion percent or -1 for live motion" },
    paused: { type: "boolean", label: "Pause plotter" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    {
      name: "Contour Survey",
      description: "Three nested contours bend around a narrow saddle.",
      props: { drawing: "contours", speed: 1, seed: 1 },
    },
    {
      name: "Floor Plan",
      description: "A perimeter and interior partitions leave deliberate openings at doorways.",
      props: { drawing: "plan", speed: 0.85, seed: 4 },
    },
    {
      name: "Lettering Specimen",
      description: "Four single stroke letterforms emerge in order across the sheet.",
      props: { drawing: "lettering", speed: 0.95, seed: 3 },
    },
  ],
  original: true,
  credits: [],
};
