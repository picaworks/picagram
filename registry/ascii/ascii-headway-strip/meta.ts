import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "ascii-headway-strip",
  title: "Headway Strip",
  category: "ascii",
  description: "Two vehicles cross a fixed route and close their gap as the leader dwells at a station.",
  tags: ["transit", "headway", "route", "glyph grid"],
  facets: ["animated"],
  wave: 21,
  release: "small-works-2026-12-09",
  animated: true,
  decorative: true,
  capture: 2050,
  palette: ["fg", "bg", "accent", "muted"],
  controls: {
    track: { type: "select", options: ["straight", "stops", "terminal"], label: "Track layout" },
    spacing: { type: "number", min: 0.16, max: 0.3, step: 0.01, label: "Departure separation" },
    cycle: { type: "number", min: 4500, max: 12000, step: 100, label: "Circuit in milliseconds" },
    paused: { type: "boolean", label: "Pause" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Straight Route", description: "A single stop interrupts the straight outbound track beside a short return.", props: { track: "straight" } },
    { name: "Two Stops", description: "Two platforms sit at different levels on a stepped outbound track.", props: { track: "stops", spacing: 0.24 } },
    { name: "Terminal Loop", description: "A folded route curls around an upper terminal before returning below.", props: { track: "terminal", spacing: 0.27, cycle: 9700 } },
  ],
  original: true,
  credits: [],
};
