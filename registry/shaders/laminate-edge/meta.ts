import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "laminate-edge",
  title: "Laminate Edge",
  category: "shaders",
  description: "Grazing light reveals the bonded layers and grain along the cut edge of a finite laminate sample.",
  tags: ["laminate", "veneer", "bonding", "cutaway", "material"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg"],
  capture: 1700,
  controls: {
    cut: { type: "select", options: ["square", "mitre", "offcut"], label: "Cut profile" },
    layers: { type: "number", min: 3, max: 5, step: 2, label: "Bonded layers" },
    speed: { type: "number", min: 0.25, max: 1.5, step: 0.05, label: "Light pace" },
    paused: { type: "boolean", label: "Pause light" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Layer grain seed" },
  },
  presets: [
    { name: "Square Cut", description: "Five bonded layers stay level across two straight cut faces.", props: { cut: "square", layers: 5, speed: 0.85 } },
    { name: "Mitred Corner", description: "A diagonal cut exposes three thicker layers around the corner.", props: { cut: "mitre", layers: 3, speed: 0.70, seed: 4 } },
    { name: "Curved Offcut", description: "Five thin layers follow a continuous curved edge.", props: { cut: "offcut", layers: 5, speed: 0.95, seed: 7 } },
  ],
  original: true,
  credits: [],
};
