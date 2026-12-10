import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-chambered-nautilus",
  title: "Chambered Nautilus",
  category: "ascii",
  description: "A nautilus shell opens into a broad, fluted lip.",
  tags: ["ascii", "print", "illustration", "chambered", "nautilus"],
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
    { name: "Shell Profile", description: "A nautilus shell opens into a broad, fluted lip.", props: { view: "subject" } },
    { name: "Chamber Section", description: "Radial walls divide a cross section into three chambers.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
