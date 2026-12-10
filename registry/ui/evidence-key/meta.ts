import type { Meta } from "../../../lib/meta";

export const meta: Meta = {
  slug: "evidence-key", title: "Evidence Key", category: "ui",
  description: "An accessible legend labels line weights, patterns and symbols that remain distinct in monochrome.",
  tags: ["legend", "key", "line", "map", "drawing"], facets: ["static", "text"],
  wave: 21, release: "small-works-2026-12-09", animated: false, decorative: false,
  original: true, credits: [], stage: "inline", host: "div", palette: ["fg", "accent", "muted"],
  controls: {
    title: { type: "string", label: "Legend title" },
    entries: { type: "json", label: "Entries" },
    arrangement: { type: "select", options: ["rows", "rail", "grid"], label: "Legend arrangement" },
  },
  presets: [
    { name: "Map", description: "Route strokes, stops and terrain marks form a short column.", props: {
      title: "Map key", arrangement: "rows", entries: [
        { mark: "solid", label: "Signed route" }, { mark: "dashed", label: "Seasonal route" },
        { mark: "point", label: "Field stop" }, { mark: "hatch", label: "Wet ground" },
      ],
    } },
    { name: "Drawing", description: "Heavy and hidden edges join material and datum symbols in a wrapping rail.", props: {
      title: "Drawing notes", arrangement: "rail", entries: [
        { mark: "heavy", label: "Cut edge" }, { mark: "dashed", label: "Hidden edge" },
        { mark: "hatch", label: "Section fill" }, { mark: "cross", label: "Datum" },
      ],
    } },
    { name: "Data", description: "Forecasts and observations occupy two short columns when space allows.", props: {
      title: "Data key", arrangement: "grid", entries: [
        { mark: "solid", label: "Observed" }, { mark: "dotted", label: "Forecast" },
        { mark: "point", label: "Sample" }, { mark: "square", label: "Reference" },
      ],
    } },
  ],
};
