import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "field-postcard",
  title: "Field Postcard",
  category: "text-mode",
  description: "A handwritten-length dispatch shares a postcard with its address and a small ASCII postage stamp.",
  tags: ["correspondence", "postage", "ascii", "travel"],
  facets: ["static", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: false,
  decorative: false,
  palette: ["fg", "accent"],
  stage: "flow",
  preserveOnPreset: ["place", "message", "address"],
  controls: {
    place: {"type": "string", "label": "Postmark"},
    message: {"type": "textarea", "rows": 4, "label": "Message"},
    address: {"type": "textarea", "rows": 4, "label": "Address"},
    layout: {"type": "select", "label": "Layout", "options": ["airmail", "letter", "corner"]},
  },
  presets: [
    { name: "Across the Water", description: "Address and message sit on opposite sides of a divided back.", props: { layout: "airmail" } },
    { name: "Letter Side", description: "The dispatch takes the full width above its address.", props: { layout: "letter" } },
    { name: "Stamped Corner", description: "The postmark and stamp sit at the foot of the note.", props: { layout: "corner" } },
  ],
  original: true,
  credits: [],
};
