import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-bellows-camera",
  title: "Bellows Camera",
  category: "ascii",
  description: "A folding field camera stands on a tripod with its bellows extended.",
  tags: ["ascii", "print", "illustration", "bellows", "camera"],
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
    { name: "Tripod Elevation", description: "A folding field camera stands on a tripod with its bellows extended.", props: { view: "subject" } },
    { name: "Lens Board", description: "An aperture ring sits inside the front standard.", props: { view: "detail" } },
    { name: "Facing Studies", description: "Place the whole subject beside its separately drawn detail.", props: { view: "pair" } },
  ],
  original: true,
  credits: [],
};
