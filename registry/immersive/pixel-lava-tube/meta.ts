import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "pixel-lava-tube", title: "Lava Tube", category: "immersive",
  description: "A thick ribbon of lava rolls across the exposed floor of a fractured basalt tube.",
  tags: ["pixel", "isometric", "geology", "basalt"], facets: ["animated", "canvas"],
  wave: 23, release: "almanac-2026-12-10", animated: true, decorative: true,
  original: true, credits: [], palette: ["fg", "bg", "accent"],
  controls: {
    layout: { type: "select", options: ["arch", "skylight", "rift"], label: "Tube section" },
    speed: { type: "number", min: 0.4, max: 1.8, step: 0.1, label: "Motion speed" },
    paused: { type: "boolean", label: "Pause motion" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Starting phase" },
  },
  presets: [
    { name: "Basalt Arch", description: "A natural rock bridge spans the exposed flow.", props: { layout: "arch" } },
    { name: "Twin Skylights", description: "Two narrow arches split the channel into alternating openings.", props: { layout: "skylight" } },
    { name: "Open Rift", description: "A broken pair of pillars leaves the middle of the flow open.", props: { layout: "rift" } },
  ],
};
