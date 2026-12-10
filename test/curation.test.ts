import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "../scripts/catalog";
import { diffProps, presetValues, reactSnippet, withPicaProps } from "../src/lib/props";

describe("curation compatibility", () => {
  it("omits archived items from discovery and keeps each direct install available", async () => {
    const catalog = JSON.parse(await readFile(join(ROOT, "public/catalog.json"), "utf8")) as { slug: string; title: string; archived?: boolean }[];
    const archived = catalog.filter((entry) => entry.archived);
    expect(archived.map((entry) => entry.slug).sort()).toEqual([
      "ascii-campus-directory", "ascii-expedition-log", "ascii-terminal-journal", "ascii-workshop-index",
      "city-atlas", "cyberpunk-hero", "field-dispatch", "folio-index", "homeward-voyage",
      "observatory-bulletin", "polar-expedition", "public-lecture", "specimen-review",
    ]);
    for (const slug of ["pixel-plasma", "voronoi-drift", "ascii-noise-field", "ascii-rain"]) {
      expect(catalog.find((entry) => entry.slug === slug)?.archived).not.toBe(true);
    }
    const index = await readFile(join(ROOT, "public/llms.txt"), "utf8");
    const full = await readFile(join(ROOT, "public/llms-full.txt"), "utf8");
    const publicIndex = JSON.parse(await readFile(join(ROOT, "public/r/registry.json"), "utf8")) as { items: { name: string }[] };
    for (const { slug, title } of archived) {
      expect(index).not.toContain(`/c/${slug}.md`);
      expect(full).not.toContain(`# ${title}\n`);
      expect(publicIndex.items.some((item) => item.name === slug)).toBe(false);
      const [html, react, markdown, install] = await Promise.all([
        readFile(join(ROOT, `public/v/${slug}.html`), "utf8"),
        readFile(join(ROOT, `public/react/${slug}.tsx`), "utf8"),
        readFile(join(ROOT, `public/c/${slug}.md`), "utf8"),
        readFile(join(ROOT, `public/r/${slug}.json`), "utf8"),
      ]);
      expect(html.length).toBeGreaterThan(100);
      expect(react.length).toBeGreaterThan(100);
      expect(markdown).toContain("Archived from default discovery");
      expect((JSON.parse(install) as { meta: { archived: boolean } }).meta.archived).toBe(true);
    }
  });

  it("resets visual tuning, retains supplied content, and exports the chosen settings", () => {
    const defaults = Object.freeze({ src: "", label: "Image", depth: 36, speed: 4.5, seed: 1, paused: false });
    const current = Object.freeze({ src: "data:image/png;base64,userImage", label: "My specimen", depth: 8, speed: 9, seed: 42, paused: true });
    const preset = Object.freeze({ depth: 46, speed: 3 });
    const values = presetValues(defaults, current, preset);
    expect(values).toEqual({ src: current.src, label: current.label, depth: 46, speed: 3, seed: 1, paused: true });
    const props = diffProps(defaults, values);
    expect(reactSnippet("Relief", props)).toContain("depth={46}");
    expect(withPicaProps("<html><script>mount()</script></html>", props)).toContain('"speed":3');
    expect(withPicaProps("<html><script>mount()</script></html>", props)).toContain(current.src);
    expect(presetValues(defaults, current, { src: "", label: "Replacement" })).toMatchObject({ src: "", label: "Replacement" });
    expect(current.seed).toBe(42);
  });

  it("keeps opted in figure content across layout presets and honors explicit replacements", () => {
    const defaults = { src: "", alt: "Sample", caption: "Sample caption", annotations: [], layout: "rail", density: 1 };
    const current = {
      src: "data:image/png;base64,userImage",
      alt: "Drainage section",
      caption: "Field section after rain",
      annotations: [{ id: "a", x: 0.25, y: 0.7, title: "Outlet", note: "Follow this channel." }],
      layout: "rail",
      density: 0.5,
    };
    const keep = ["alt", "caption", "annotations"];
    const next = presetValues(defaults, current, { layout: "below" }, keep);
    expect(next).toEqual({ ...current, layout: "below", density: 1 });
    expect(presetValues(defaults, current, { caption: "Alternate caption" }, keep).caption).toBe("Alternate caption");
    expect(presetValues(defaults, current, { layout: "below" }).annotations).toEqual([]);
  });
});
