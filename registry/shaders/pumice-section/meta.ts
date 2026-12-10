import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pumice-section", title: "Pumice Section", category: "shaders",
  description: "Slow raking light reveals recessed cavities at three scales in a cut face of volcanic rock.",
  tags: ["pumice", "rock", "cavities", "section", "raking-light"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    section: { type: "select", options: ["slice", "block", "band"], label: "Rock section" },
    poreScale: { type: "number", min: 0.65, max: 1.4, step: 0.05, label: "Pore size" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Light pace" },
    paused: { type: "boolean", label: "Pause light" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Vesicle seed" },
  },
  presets: [
    { name: "Broken Slice", description: "An irregular section exposes coarse cavities and a thin stone cross section.", props: { section: "slice", poreScale: 1, speed: 0.8 } },
    { name: "Specimen Block", description: "A square specimen has visibly larger voids clustered in oblique streaks.", props: { section: "block", poreScale: 1.25, speed: 0.65, seed: 7 } },
    { name: "Cut Band", description: "A shallow horizontal band concentrates smaller pores along a sinuous seam.", props: { section: "band", poreScale: 0.8, speed: 0.9, seed: 9 } },
  ],
  original: true, credits: [],
};
