import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-cut-pomegranate",
  title: "Cut Pomegranate",
  category: "ascii",
  description: "A crowned pomegranate sits open with five pockets of seeds.",
  tags: ["ascii", "print", "illustration", "cut", "pomegranate"],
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
    { name: "Cut Fruit", description: "A crowned pomegranate sits open with five pockets of seeds.", props: { view: "subject" } },
    { name: "Seed Pocket", description: "Thin membranes divide the seeds in one cut wedge.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
