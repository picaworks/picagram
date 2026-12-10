import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "lighthouse-cutaway", title: "Lighthouse Cutaway", category: "immersive",
  description: "An open lantern room turns a narrow beam across a finite coast and the water below it.",
  tags: ["pixel", "isometric", "lighthouse", "coast", "beam"], facets: ["animated", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"], capture: 6800,
  controls: {
    site: { type: "select", options: ["headland", "breakwater", "offshore"], label: "Coastal site" },
    spread: { type: "number", min: 6, max: 18, step: 1, label: "Beam half width in degrees" },
    sweepSeconds: { type: "number", min: 6, max: 16, step: 0.5, label: "Seconds per sweep" },
    paused: { type: "boolean", label: "Pause beam" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase seed" },
  },
  presets: [
    { name: "Headland", description: "Rock shelves rise beneath a tower at the end of a low peninsula.", props: { site: "headland", spread: 11, sweepSeconds: 10 } },
    { name: "Breakwater", description: "A stepped concrete mole joins the lantern to an open harbor edge.", props: { site: "breakwater", spread: 8, sweepSeconds: 11.5 } },
    { name: "Offshore Rock", description: "A detached island and small landing sit inside a wider area of open sea.", props: { site: "offshore", spread: 13, sweepSeconds: 9 } },
  ],
};
