import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-funfair-wheel", title: "Funfair Wheel", category: "immersive",
  description: "Hanging gondolas stay upright while an open spoked fairground wheel turns above its boarding platform.",
  tags: ["pixel", "isometric", "fairground", "wheel"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["classic", "compact", "jubilee"], label: "Wheel assembly" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Eight Cars", description: "A pair of rim hoops carries eight upright passenger cars.", props: { layout: "classic" } },
    { name: "Six Cars", description: "A smaller six-car wheel leaves the loading deck open.", props: { layout: "compact" } },
    { name: "Jubilee Wheel", description: "Ten narrow cars and extra spokes give the big wheel a fine rim.", props: { layout: "jubilee" } },
  ],
};
