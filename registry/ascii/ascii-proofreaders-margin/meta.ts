import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-proofreaders-margin",
  title: "Proofreader's Margin",
  category: "ascii",
  description: "Carets lead to proofreading corrections in the margins of a fixed printed specimen.",
  tags: ["editorial", "proofreading", "specimen", "typography", "glyph-grid"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    layout: { type: "select", options: ["outer", "facing", "footnote"], label: "Annotation layout" },
    marks: { type: "number", min: 2, max: 4, step: 1, label: "Number of corrections" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Correction speed" },
    paused: { type: "boolean", label: "Pause corrections" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Outer Margin", description: "One column leaves its right margin open for corrections.", props: { layout: "outer", marks: 4, speed: 1 } },
    { name: "Facing Margins", description: "Two facing pages send corrections away from a shared gutter.", props: { layout: "facing", marks: 4, speed: 0.9 } },
    { name: "Footnote Strip", description: "Long leaders connect carets to a strip of notes below the specimen.", props: { layout: "footnote", marks: 3, speed: 1.1 } },
  ],
  original: true,
  credits: [],
};
