import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-kingfisher-perch",
  title: "Kingfisher Perch",
  category: "ascii",
  description: "A kingfisher tips its long bill over a reed.",
  tags: ["ascii", "print", "illustration", "kingfisher", "perch"],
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
    { name: "Bird on Reed", description: "A kingfisher tips its long bill over a reed.", props: { view: "subject" } },
    { name: "Clasping Foot", description: "A hooked foot clasps the reed in a separate close study.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
