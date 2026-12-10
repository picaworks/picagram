import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "diffraction-spokes",
  title: "Diffraction Spokes",
  category: "shaders",
  description: "A collimated ray meets a ruled grating and opens into a fan of fine changing diffraction orders.",
  tags: ["optics", "diffraction", "fan", "grating", "rays"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["bench", "split", "upright"], label: "Construction" },
    spread: { type: "number", min: 0, max: 1, step: 0.05, label: "Fan spread" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Optical Bench", description: "A level incident beam opens into a single long fan.", props: { form: "bench", spread: 0.65, speed: 0.85 } },
    { name: "Split Order", description: "Twin fans leave the upper and lower sides of a tilted grating.", props: { form: "split", spread: 0.85, speed: 0.7 } },
    { name: "Vertical Scan", description: "The grating stands below a rising, narrow fan.", props: { form: "upright", spread: 0.35, speed: 1.15 } },
  ],
};
