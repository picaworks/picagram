import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "brushed-record",
  title: "Brushed Record",
  category: "shaders",
  description: "A pickup rides the bands of a turning record as a wedge of light crosses its concentric grooves.",
  tags: ["record", "audio", "grooves", "pickup", "platter"],
  facets: ["animated", "shader", "webgl", "dither"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: true,
  original: true,
  credits: [],
  palette: ["fg", "bg", "accent"],
  controls: {
    form: { type: "select", options: ["single", "album", "acetate"], label: "Construction" },
    tracks: { type: "number", min: 0, max: 1, step: 0.05, label: "Track spacing" },
    speed: { type: "number", min: 0, max: 2, step: 0.05, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Seven Inch", description: "A large center label and long straight pickup frame the side.", props: { form: "single", tracks: 0.65, speed: 0.8 } },
    { name: "Long Play", description: "A small label leaves a wide playing surface with many tracks.", props: { form: "album", tracks: 0.35, speed: 0.6 } },
    { name: "Test Cut", description: "A notched paper label and bare disc show a sparse reference cut.", props: { form: "acetate", tracks: 0.9, speed: 1.1 } },
  ],
};
