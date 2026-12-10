import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-jellyfish-bell",
  title: "Jellyfish Bell",
  category: "ascii",
  description: "A jellyfish contracts its ribbed bell while its trailing tentacles curl through the water.",
  tags: ["ocean", "jellyfish", "pulse", "illustration", "printable"],
  facets: ["animated", "text"],
  wave: 23,
  release: "almanac-2026-12-10",
  animated: true,
  decorative: false,
  capture: 900,
  palette: ["fg", "accent"],
  controls: {
    scene: { type: "select", options: ["moon", "nettle", "twin"], label: "Species silhouette" },
    speed: { type: "number", min: 0.25, max: 2, step: 0.05, label: "Pulse rate" },
    label: { type: "string", label: "Accessible description" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Moon Bell", description: "A wide, low bell hangs above a veil of fine tentacles.", props: { scene: "moon" } },
    { name: "Sea Nettle", description: "A vaulted crown pulls three long streamers.", props: { scene: "nettle" } },
    { name: "Nursery Pair", description: "Two small bells pulse out of phase.", props: { scene: "twin" } },
  ],
  original: true,
  credits: [],
};
