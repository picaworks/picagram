import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "printers-colophon",
  title: "Printer’s Colophon",
  category: "text-mode",
  description: "A compact imprint closes a publication with a printer’s mark, edition and production credits.",
  tags: ["book", "edition", "credits", "typography"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["imprint", "edition", "credits", "mark"],
  controls: {
    imprint: {"type": "string", "label": "Press name"},
    edition: {"type": "string", "label": "Edition"},
    credits: {"type": "textarea", "rows": 4, "label": "Production notes"},
    mark: {"type": "textarea", "rows": 4, "label": "Printer’s mark"},
    layout: {"type": "select", "label": "Layout", "options": ["seal", "margin", "foot"]},
  },
  presets: [
    { name: "Press Mark", description: "A centered printer’s mark sits above the imprint.", props: { layout: "seal" } },
    { name: "Margin Device", description: "The printer’s device moves into the margin beside its credit.", props: { layout: "margin" } },
    { name: "Endpaper", description: "A last-page rule closes a left-aligned imprint with the device at its foot.", props: { layout: "foot" } },
  ],
  original: true,
  credits: [],
};
