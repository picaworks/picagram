import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ferry-transfer",
  title: "Ferry Transfer",
  category: "text-mode",
  description: "A punched paper transfer sets a crossing and departure time on either side of a tear line.",
  tags: ["ticket", "ferry", "seattle", "typography"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["line", "route", "sailing", "valid"],
  controls: {
    line: {"type": "string", "label": "Service name"},
    route: {"type": "textarea", "rows": 4, "label": "Crossing"},
    sailing: {"type": "string", "label": "Departure time"},
    valid: {"type": "string", "label": "Validity note"},
    layout: {"type": "select", "label": "Layout", "options": ["stub", "stack", "strip"]},
  },
  presets: [
    { name: "Ticket Stub", description: "A perforated edge separates the sailing time from the route.", props: { layout: "stub" } },
    { name: "Pocket Transfer", description: "The time slips below a horizontal tear line.", props: { layout: "stack" } },
    { name: "Boarding Strip", description: "A bold route sits between two printed edge rules.", props: { layout: "strip" } },
  ],
  original: true,
  credits: [],
};
