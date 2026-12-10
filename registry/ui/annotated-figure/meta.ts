import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "annotated-figure",
  title: "Annotated Figure",
  category: "ui",
  description: "Numbered pins on a fitted picture let readers select captions by keyboard or pointer.",
  tags: ["figure", "annotations", "caption", "diagram"],
  facets: ["static", "image", "text", "interactive", "canvas"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: false,
  decorative: false,
  stage: "flow",
  palette: ["fg", "bg", "accent", "muted"],
  preserveOnPreset: ["alt", "caption", "annotations", "defaultValue"],
  controlled: { value: "valueChange" },
  controls: {
    src: { type: "textarea", rows: 2, label: "Embedded raster" },
    alt: { type: "string", label: "Alternative text" },
    caption: { type: "string", label: "Figure caption" },
    annotations: { type: "json", label: "Annotations" },
    layout: { type: "select", options: ["rail", "below", "index"], label: "Caption layout" },
    defaultValue: { type: "string", label: "Initial note" },
  },
  interactions: [
    [
      { step: "click", selector: '[data-note="downpipe"]' },
      { step: "expectEvent", name: "valueChange", detail: "downpipe" },
      { step: "expectAttr", selector: '[data-note="downpipe"]', name: "aria-pressed", value: "true" },
    ],
    [
      { step: "press", key: "Tab" },
      { step: "expectFocus", selector: '[data-note="inlet"]' },
      { step: "press", key: "Tab" },
      { step: "expectFocus", selector: '[data-note="downpipe"]' },
      { step: "press", key: "Enter" },
      { step: "expectEvent", name: "valueChange", detail: "downpipe" },
    ],
  ],
  presets: [
    { name: "Sidebar", description: "The selected note sits beside the figure when the container is wide.", props: { layout: "rail" } },
    { name: "Caption Below", description: "One selected note sits below the figure in a single column.", props: { layout: "below" } },
    { name: "Print Index", description: "All notes are available below the picture while the pins still select a reference.", props: { layout: "index" } },
  ],
  original: true,
  credits: [],
};
