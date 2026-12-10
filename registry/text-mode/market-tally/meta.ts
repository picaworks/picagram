import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "market-tally",
  title: "Market Tally",
  category: "text-mode",
  description: "A market ledger pairs written quantities with legible groups of five tally marks.",
  tags: ["tally", "market", "ledger", "inventory"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["heading", "items", "unit"],
  controls: {
    heading: {"type": "string", "label": "Ledger title"},
    items: {"type": "textarea", "rows": 4, "label": "Item and count per line"},
    unit: {"type": "string", "label": "Ledger note"},
    layout: {"type": "select", "label": "Layout", "options": ["book", "receipt", "board"]},
  },
  presets: [
    { name: "Counting Book", description: "Names, tally strokes and totals align in ruled rows.", props: { layout: "book" } },
    { name: "Dock Receipt", description: "A narrow receipt stacks the tally under each name.", props: { layout: "receipt" } },
    { name: "Market Board", description: "A heavy top rule anchors larger names and quiet counts.", props: { layout: "board" } },
  ],
  original: true,
  credits: [],
};
