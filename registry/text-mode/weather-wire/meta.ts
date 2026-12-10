import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "weather-wire",
  title: "Weather Wire",
  category: "text-mode",
  description: "An editable station bulletin sets a large observation above a row of measured conditions.",
  tags: ["broadcast", "weather", "editorial", "bulletin"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["station", "reading", "conditions", "issued"],
  controls: {
    station: {"type": "string", "label": "Station name"},
    reading: {"type": "string", "label": "Headline observation"},
    conditions: {"type": "textarea", "rows": 4, "label": "Readings with units"},
    issued: {"type": "string", "label": "Observation time"},
    layout: {"type": "select", "label": "Layout", "options": ["wire", "mast", "dispatch"]},
  },
  presets: [
    { name: "Morning Wire", description: "A large headline rises above a ruled row of observations.", props: { layout: "wire" } },
    { name: "Signal Mast", description: "Readings descend a single ruled column.", props: { layout: "mast" } },
    { name: "Evening Dispatch", description: "A compact two-column setting sets the headline beside its readings.", props: { layout: "dispatch" } },
  ],
  original: true,
  credits: [],
};
