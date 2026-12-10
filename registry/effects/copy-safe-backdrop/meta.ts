import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "copy-safe-backdrop", title: "Copy-Safe Backdrop", category: "effects",
  description: "A printed band travels in the margins around a clear area for a direct child marked with data-backdrop-copy.",
  tags: ["backdrop", "halftone", "copy", "margin", "print"],
  facets: ["animated", "background", "canvas"],
  wave: 21, release: "small-works-2026-12-09", animated: true, decorative: false, wraps: "content",
  palette: ["fg"], capture: 1400,
  controls: {
    copyZone: { type: "select", options: ["left", "center", "right"], label: "Copy position" },
    protectedWidth: { type: "number", min: 0.48, max: 0.82, step: 0.01, label: "Protected width" },
    speed: { type: "number", min: 0, max: 1.5, step: 0.05, label: "Travel speed" },
    paused: { type: "boolean", label: "Pause the print band" },
    time: { type: "number", min: 0, max: 60000, step: 100, label: "Fixed time in milliseconds" },
    seed: { type: "number", min: 1, max: 99, step: 1, label: "Grain seed" },
  },
  presets: [
    { name: "Left Copy", description: "A broad left column stays open while the print band moves along the right edge.", props: { copyZone: "left", protectedWidth: 0.62, speed: 0.7 } },
    { name: "Center Copy", description: "Two unequal print bands frame an open center column.", props: { copyZone: "center", protectedWidth: 0.64, speed: 0.55 } },
    { name: "Right Copy", description: "The print band moves along the left edge, clearing a right-hand column for type.", props: { copyZone: "right", protectedWidth: 0.58, speed: 0.75 } },
  ],
  demo: { children: "<article data-backdrop-copy><h2>Notes from the print room</h2><p>February proofs pair uncoated paper with a coarse halftone.</p></article>" },
  original: true, credits: [],
};
