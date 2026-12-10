import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-folding-ruler",
  title: "Folding Ruler",
  category: "ascii",
  description: "Three wooden ruler leaves open into a zigzag around two brass pivots.",
  tags: ["ascii", "print", "illustration", "folding", "ruler"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg"],
  preserveOnPreset: ["caption"],
  controls: {
    view: {"type": "select", "label": "Print view", "options": ["subject", "detail", "pair"]},
    caption: {"type": "string", "label": "Caption"},
    label: {"type": "string", "label": "Image description"},
  },
  presets: [
    { name: "Open Measure", description: "Three wooden ruler leaves open into a zigzag around two brass pivots.", props: { view: "subject" } },
    { name: "Hinge Detail", description: "A hinge stud joins two scales marked in opposing directions.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
