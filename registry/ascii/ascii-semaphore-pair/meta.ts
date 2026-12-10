import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-semaphore-pair",
  title: "Semaphore Pair",
  category: "ascii",
  description: "Two signal blades take turns moving around fixed bearings on a gantry, shore mast, or pair of posts.",
  tags: ["signal", "semaphore", "mechanism", "rail", "glyph-grid"],
  facets: ["animated"],
  wave: 20,
  release: "fieldwork-2026-12-09",
  animated: true,
  decorative: true,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    layout: { type: "select", options: ["gantry", "mast", "posts"], label: "Support structure" },
    reach: { type: "number", min: 8, max: 12, step: 1, label: "Blade length" },
    speed: { type: "number", min: 0.5, max: 1.75, step: 0.05, label: "Signal speed" },
    paused: { type: "boolean", label: "Pause signals" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Rail Gantry", description: "A pair of fixed bearings rises over one wide trussed gantry.", props: { layout: "gantry", reach: 11, speed: 1 } },
    { name: "Shore Mast", description: "Staggered signal blades share a tall mast and low plinth.", props: { layout: "mast", reach: 12, speed: 0.8 } },
    { name: "Twin Posts", description: "Two independent posts leave a clear space under the signals.", props: { layout: "posts", reach: 10, speed: 1.15 } },
  ],
  original: true,
  credits: [],
};
