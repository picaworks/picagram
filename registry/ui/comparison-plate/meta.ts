import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "comparison-plate", title: "Comparison Plate", category: "ui",
  description: "A keyboard-operable reveal compares two aligned images, with original geometric studies for use without image files.",
  tags: ["comparison", "before and after", "range", "figure", "reveal"],
  facets: ["static", "interactive"],
  wave: 21, release: "small-works-2026-12-09", animated: false, decorative: false,
  stage: "flow", palette: ["fg", "bg", "accent"],
  preserveOnPreset: ["beforeSrc", "afterSrc", "beforeAlt", "afterAlt", "beforeLabel", "afterLabel"],
  controls: {
    beforeSrc: { type: "textarea", rows: 2, label: "Before raster data URL" },
    afterSrc: { type: "textarea", rows: 2, label: "After raster data URL" },
    beforeAlt: { type: "string", label: "Before image description" },
    afterAlt: { type: "string", label: "After image description" },
    beforeLabel: { type: "string", label: "Before label" },
    afterLabel: { type: "string", label: "After label" },
    layout: { type: "select", options: ["side", "top", "paired"], label: "Plate layout" },
    defaultValue: { type: "number", min: 0, max: 100, step: 1, label: "Initial reveal" },
  },
  presets: [
    { name: "Side Reveal", description: "Slide a vertical divider between aligned states.", props: { layout: "side", defaultValue: 52 } },
    { name: "Top Reveal", description: "Move a horizontal divider across the paired silhouettes.", props: { layout: "top", defaultValue: 46 } },
    { name: "Side By Side", description: "See two complete views in adjacent panels and vary their proportions.", props: { layout: "paired", defaultValue: 50 } },
  ],
  interactions: [[
    { step: "press", key: "Tab" },
    { step: "expectFocus", selector: "[data-part=\"reveal-range\"]" },
    { step: "press", key: "ArrowRight" },
    { step: "expectEvent", name: "valueChange", detail: 53 },
    { step: "expectAttr", selector: "[data-part=\"plate\"]", name: "data-reveal", value: "53" },
    { step: "press", key: "Home" },
    { step: "expectEvent", name: "valueChange", detail: 0 },
    { step: "press", key: "End" },
    { step: "expectEvent", name: "valueChange", detail: 100 },
  ]],
  original: true, credits: [],
};
