import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-sewing-machine",
  title: "Sewing Machine",
  category: "ascii",
  description: "A cast iron sewing machine spans a needle plate and a large handwheel.",
  tags: ["ascii", "print", "illustration", "sewing", "machine"],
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
    { name: "Workshop Profile", description: "A cast iron sewing machine spans a needle plate and a large handwheel.", props: { view: "subject" } },
    { name: "Presser Foot", description: "A second study follows the thread down to the foot.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
