import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "swatch-selector",
  title: "Swatch Selector",
  description: "Labeled pattern swatches with a keyboard-operable choice and a live sample preview.",
  category: "ui",
  facets: ["static", "text", "interactive"],
  tags: ["swatch", "pattern", "radio", "ink", "finish"],
  wave: 21,
  release: "small-works-2026-12-09",
  original: true,
  credits: [],
  animated: false,
  decorative: false,
  stage: "flow",
  palette: ["fg", "bg", "accent", "muted"],
  controlled: { value: "valueChange" },
  controls: {
    options: { type: "json", label: "Swatches" },
    label: { type: "string", label: "Group label" },
    defaultValue: { type: "string", label: "Starting option" },
  },
  presets: [
    {
      name: "Line Set",
      description: "Continuous, dashed, and double rules for technical drawings.",
      props: {
        label: "Line finish",
        defaultValue: "solid",
        options: [
          { id: "solid", label: "Solid", kind: "solid", tone: 0.86, value: "One continuous rule" },
          { id: "dashed", label: "Dashed", kind: "dashed", tone: 0.74, value: "10 px line · 5 px gap" },
          { id: "double", label: "Double", kind: "double", tone: 0.9, value: "Two parallel rules" },
        ],
      },
    },
    {
      name: "Printed Texture",
      description: "Stipple and two directional hatches for printed fills.",
      props: {
        label: "Printed texture",
        defaultValue: "stipple",
        options: [
          { id: "stipple", label: "Stipple", kind: "dots", tone: 0.92, value: "6 px pitch" },
          { id: "hatch", label: "Hatch", kind: "hatch", tone: 0.74, value: "135° direction" },
          { id: "mesh", label: "Crosshatch", kind: "crosshatch", tone: 0.62, value: "45° and 135° directions" },
        ],
      },
    },
    {
      name: "Material Samples",
      description: "Four surfaces with fine grain, stepped bands, or directional weave.",
      props: {
        label: "Material sample",
        defaultValue: "paper",
        options: [
          { id: "paper", label: "Drawing paper", kind: "grain", tone: 0.38, value: "Fine tooth" },
          { id: "laminate", label: "Laminate", kind: "steps", tone: 0.67, value: "Stepped surface" },
          { id: "linen", label: "Linen", kind: "weave", tone: 0.48, value: "Plain weave" },
          { id: "board", label: "Fiberboard", kind: "hatch", tone: 0.56, value: "Diagonal fiber" },
        ],
      },
    },
  ],
  interactions: [
    [
      { step: "click", selector: 'input[data-swatch="dashed"]' },
      { step: "expectEvent", name: "valueChange", detail: "dashed" },
      { step: "expectAttr", selector: '[data-part="preview"]', name: "data-value", value: "dashed" },
    ],
    [
      { step: "press", key: "Tab" },
      { step: "expectFocus", selector: 'input[data-swatch="solid"]' },
      { step: "press", key: "ArrowRight" },
      { step: "expectEvent", name: "valueChange", detail: "dashed" },
      { step: "expectAttr", selector: '[data-part="preview"]', name: "data-value", value: "dashed" },
      { step: "expectFocus", selector: 'input[data-swatch="dashed"]' },
      { step: "press", key: "Space" },
      { step: "press", key: "ArrowRight" },
      { step: "expectEvent", name: "valueChange", detail: "double" },
      { step: "expectAttr", selector: '[data-part="preview"]', name: "data-value", value: "double" },
    ],
  ],
};
