import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "kitchen-recipe-slip",
  title: "Kitchen Recipe Slip",
  category: "text-mode",
  description: "A kitchen slip pairs a short ingredient list with numbered instructions in three print layouts.",
  tags: ["food", "recipe", "print", "list"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["dish", "yieldNote", "ingredients", "method"],
  controls: {
    dish: {"type": "string", "label": "Dish name"},
    yieldNote: {"type": "string", "label": "Yield"},
    ingredients: {"type": "textarea", "rows": 4, "label": "Ingredients"},
    method: {"type": "textarea", "rows": 4, "label": "Steps"},
    layout: {"type": "select", "label": "Layout", "options": ["counter", "book", "slip"]},
  },
  presets: [
    { name: "Counter Card", description: "Ingredients and numbered steps share a two-column card.", props: { layout: "counter" } },
    { name: "Cookbook Leaf", description: "An open serif heading leads into stacked lists.", props: { layout: "book" } },
    { name: "Pantry Slip", description: "A compact, narrow slip carries its yield in the margin.", props: { layout: "slip" } },
  ],
  original: true,
  credits: [],
};
