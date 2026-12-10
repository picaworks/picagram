import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-walking-compass",
  title: "Walking Compass",
  category: "ascii",
  description: "A hinged drafting compass plants one point, swings its other leg, and steps across a ruled sheet.",
  tags: ["drafting", "survey", "instrument", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 200,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["baseline", "contour", "bench"], label: "Survey path" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Pacing rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Base Line", description: "The instrument measures equal intervals along one rule.", props: { scene: "baseline" } },
    { name: "Contour Survey", description: "The compass steps above a sheet of terrain contours.", props: { scene: "contour" } },
    { name: "Bench Rule", description: "A ticked engineer's rule sits under the steel feet.", props: { scene: "bench" } },
  ],
  original: true,
  credits: [],
};
