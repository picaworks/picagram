import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-bubble-level",
  title: "Bubble Level",
  category: "ascii",
  description: "A spirit level bubble slides past fixed reference marks and settles after each simulated tilt.",
  tags: ["instrument", "level", "alignment", "mechanism", "glyph-grid"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  capture: 430,
  controls: {
    layout: { type: "select", options: ["bench", "twin", "incline"], label: "Instrument layout" },
    tilt: { type: "number", min: 0.2, max: 0.9, step: 0.05, label: "Tilt amplitude" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Response speed" },
    paused: { type: "boolean", label: "Pause demonstration" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Bench Vial", description: "One long horizontal vial sits over two feet in a wide bench level.", props: { layout: "bench", tilt: 0.65, speed: 1 } },
    { name: "Twin Axis", description: "A secondary vertical vial shares an instrument body with the main horizontal scale.", props: { layout: "twin", tilt: 0.7, speed: 0.9 } },
    { name: "Incline Scale", description: "A diagonal vial rides over a short scale inside a square instrument frame.", props: { layout: "incline", tilt: 0.7, speed: 0.8 } },
  ],
  original: true,
  credits: [],
};
