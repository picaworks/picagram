import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "specimen-label", title: "Specimen Label", category: "ui",
  description: "A small reusable label combines a title, source, note and optional identifier.",
  tags: ["caption", "source", "object", "figure", "label"], facets: ["static", "text"],
  wave: 21, release: "small-works-2026-12-09", animated: false, decorative: false,
  original: true, credits: [], stage: "inline", host: "div", palette: ["fg", "accent", "muted"],
  preserveOnPreset: ["title", "source", "notes", "identifier"],
  controls: {
    title: { type: "string", label: "Title" },
    source: { type: "string", label: "Source or credit" },
    notes: { type: "textarea", rows: 2, label: "Notes" },
    identifier: { type: "string", label: "Identifier" },
    layout: { type: "select", options: ["museum", "credit", "lab"], label: "Label layout" },
  },
  presets: [
    { name: "Museum Tag", description: "A slim side rule groups accession, title and note.", props: { layout: "museum" } },
    { name: "Image Credit", description: "A slim top rule introduces a smaller caption with the credit line last.", props: { layout: "credit" } },
    { name: "Lab Plate", description: "A ruled header separates identifying data from the specimen name.", props: { layout: "lab" } },
  ],
};
