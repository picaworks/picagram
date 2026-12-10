import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "fresnel-steps",
  title: "Fresnel Steps",
  category: "shaders",
  description: "A lighthouse lens catches a traveling beam across stepped glass rings and the small bullseye at its center.",
  tags: ["optics", "lens", "lighthouse", "glass", "refraction"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["tower", "porthole", "twin"], label: "Construction" },
    pitch: { type: "number", min: 0, max: 1, step: 0.05, label: "Prism spacing" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Lantern Room", description: "A tall barrel lens shows the lamp through broad horizontal prisms.", props: { form: "tower", pitch: 0.55, speed: 0.85 } },
    { name: "Bullseye Panel", description: "Round nested prisms fill a square brass carrier.", props: { form: "porthole", pitch: 0.25, speed: 0.6 } },
    { name: "Twin Beacon", description: "Two smaller barrels turn through the beam side by side.", props: { form: "twin", pitch: 0.8, speed: 1.05 } },
  ],
};
