import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-pine-cone",
  title: "Pine Cone",
  category: "ascii",
  description: "A pine cone hangs point down from a short woody stem.",
  tags: ["ascii", "print", "illustration", "pine", "cone"],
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
    { name: "Hanging Cone", description: "A pine cone hangs point down from a short woody stem.", props: { view: "subject" } },
    { name: "Overlapping Scales", description: "Three overlapping scales reveal their notched tips.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
