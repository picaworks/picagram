import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "smocked-cloth", title: "Smocked Cloth", category: "shaders",
  description: "Fabric folds gather and relax around fixed stitches inside a narrow sewn hem.",
  tags: ["cloth", "smocking", "stitch", "gathering", "textile"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 20, release: "fieldwork-2026-12-09", animated: true, decorative: true,
  palette: ["fg", "bg"],
  controls: {
    stitchMap: { type: "select", options: ["diamond", "edge", "offset"], label: "Stitch layout" },
    depth: { type: "number", min: 0.1, max: 0.45, step: 0.05, label: "Tuck depth" },
    spacing: { type: "number", min: 0.35, max: 0.65, step: 0.01, label: "Stitch spacing" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Tension pace" },
    paused: { type: "boolean", label: "Pause tension" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Stitch variation seed" },
  },
  presets: [
    { name: "Diamond Lattice", description: "Staggered stitch rows gather the fabric into short fans on a diamond lattice.", props: { stitchMap: "diamond", depth: 0.3, spacing: 0.47, speed: 0.8 } },
    { name: "Gathered Edge", description: "One row along the upper fabric edge leaves a long field of relaxed cloth below.", props: { stitchMap: "edge", depth: 0.4, spacing: 0.40, speed: 0.7 } },
    { name: "Offset Pleats", description: "Two unevenly offset rows pull broad folds in from opposite sides of the swatch.", props: { stitchMap: "offset", depth: 0.35, spacing: 0.57, speed: 0.65 } },
  ],
  original: true, credits: [],
};
