import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { loadAll } from "../scripts/catalog";
import { vanillaParts } from "../scripts/single-file";
import { CURRENT_RELEASE, items, isNew, inRelease, readRelease, matches, catalogCategory, groupByCategory, type CatalogItem } from "../src/lib/catalog";
import { FULL_SITE_SLUGS } from "../lib/collection";

const originals = await loadAll(["clay-hero", "glass-hero", "liquid-glass-hero", "ethereal-hero", "minimal-hero"]);

describe("standalone first mount", () => {
  it.each(originals)("starts $meta.slug with its demo props, then consumer overrides", (entry) => {
    const style = new Map<string, string>();
    let mounted: Record<string, unknown> = {};
    const parts = vanillaParts(entry, { js: "", globalName: "TestCore", gzipBytes: 0 });
    const host = { style: { setProperty: (k: string, v: string) => style.set(k, v), removeProperty: (k: string) => style.delete(k) } };
    const window = { PICA_PROPS: { headline: "Consumer headline", palette: { accent: "custom" } }, parent: null, addEventListener: () => {} };
    runInNewContext(parts.js, { window, document: { getElementById: () => host }, TestCore: { mount: (_: unknown, props: Record<string, unknown>) => { mounted = props; return { update: () => {} }; } } });
    expect(mounted).toEqual({ ...entry.meta.demo?.props, headline: "Consumer headline" });
    expect(style.get("--pica-accent")).toBe("custom");
  });
  it.each(originals)("applies the $meta.slug demo without an injected PICA_PROPS", (entry) => {
    let mounted: Record<string, unknown> = {};
    const parts = vanillaParts(entry, { js: "", globalName: "TestCore", gzipBytes: 0 });
    runInNewContext(parts.js, { window: { parent: null, addEventListener: () => {} }, document: { getElementById: () => ({ style: {} }) }, TestCore: { mount: (_: unknown, props: Record<string, unknown>) => { mounted = props; return { update: () => {} }; } } });
    expect(mounted).toEqual(entry.meta.demo?.props ?? {});
    expect(mounted.headline).toBe("");
  });
});

describe("release filters", () => {
  it("selects the fifty Almanac designs and keeps previous batches addressable", () => {
    const batch = items.filter((entry) => entry.release === CURRENT_RELEASE);
    expect(CURRENT_RELEASE).toBe("almanac-2026-12-10");
    expect(new Set(batch.map((entry) => entry.slug)).size).toBe(50);
    expect(batch.filter((entry) => entry.animated)).toHaveLength(36);
    expect(batch.every((entry) => entry.presets?.length === 3 && entry.wave === 23)).toBe(true);
    expect(readRelease(CURRENT_RELEASE)).toBe(CURRENT_RELEASE);
    expect(readRelease("small-works-2026-12-09")).toBe("small-works-2026-12-09");
  });
  const item: CatalogItem = { ...items[0]!, slug: "test-section", title: "Forum Rome", description: "Civic exhibition.", release: CURRENT_RELEASE, category: "sections", facets: ["static", "text"], tags: ["rome"] };
  it("composes batch, search, facets and category", () => {
    expect(matches(item, "rome", ["text"], true, "sections")).toBe(true);
    expect(matches(item, "rome", [], true, "patterns")).toBe(false);
    expect(matches(item, "zzz", [], true)).toBe(false);
    expect(matches(item, "", ["animated"], true)).toBe(false);
  });
  it("keeps named review batches and excludes unreviewed or undated items", () => {
    expect(isNew({ release: "microsites-2026-10-04" })).toBe(true);
    expect(isNew({ release: "older-batch" })).toBe(false);
    expect(isNew({})).toBe(false);
    expect(matches({ ...item, release: "older-batch" }, "", [], true)).toBe(false);
  });
  it("selects explicit batches without changing their stable membership", () => {
    const earlier = { ...item, release: "microsites-2026-10-04" };
    expect(matches(earlier, "rome", ["text"], true, "sections", "microsites-2026-10-04")).toBe(true);
    expect(matches(earlier, "", [], true, "all", CURRENT_RELEASE)).toBe(false);
    expect(matches(item, "", [], true, "all", CURRENT_RELEASE)).toBe(true);
    expect(inRelease(earlier, "all")).toBe(true);
    expect(readRelease("microsites-2026-10-04")).toBe("microsites-2026-10-04");
    expect(readRelease("all")).toBe("all");
    expect(readRelease("guess-from-date")).toBeNull();
    expect(readRelease(null)).toBeNull();
  });
});

describe("full site collection", () => {
  it("groups explicit complete pages while retaining source categories and stable release membership", () => {
    const groups = groupByCategory(items);
    expect(groups.find((group) => group.category === "full-sites")?.items).toHaveLength(45);
    expect(new Set(FULL_SITE_SLUGS).size).toBe(45);
    const page = items.find((item) => item.slug === "ascii-folio-ledger")!;
    expect(page.category).toBe("ascii");
    expect(catalogCategory(page)).toBe("full-sites");
    expect(matches(page, "folio", [], true, "full-sites", "ascii-motion-2026-10-04")).toBe(true);
    expect(matches(page, "", [], false, "ascii")).toBe(false);
    for (const slug of ["ascii-process-map", "ascii-exhibition-map", "ascii-archive-tree", "ascii-image"]) {
      expect(catalogCategory(items.find((item) => item.slug === slug)!)).toBe("ascii");
    }
    expect(items.filter((item) => item.release === "microsites-2026-10-04").every((item) => catalogCategory(item) === "full-sites")).toBe(true);
  });
});

describe("ASCII and motion release inventory", () => {
  it("adds the exact distinct batch and retains the approved microsites", async () => {
    const entries = await loadAll();
    const latest = entries.filter((entry) => entry.meta.release === "ascii-motion-2026-10-04");
    expect(latest).toHaveLength(47);
    expect(new Set(latest.map((entry) => entry.meta.slug)).size).toBe(47);
    expect(latest.every((entry) => entry.meta.wave === 14)).toBe(true);
    expect(latest.filter((entry) => entry.meta.category === "ascii")).toHaveLength(19);
    expect(latest.filter((entry) => entry.meta.category === "effects" && entry.meta.animated)).toHaveLength(23);
    expect(latest.filter((entry) => entry.meta.category === "immersive")).toHaveLength(5);
    expect(entries.filter((entry) => entry.meta.release === "microsites-2026-10-04")).toHaveLength(36);
    expect(entries.filter((entry) => entry.meta.category === "ascii" && entry.meta.wave < 15)).toHaveLength(30);
    expect(entries.filter((entry) => entry.meta.category === "effects" && entry.meta.animated && entry.meta.wave < 15)).toHaveLength(30);
    expect(entries.filter((entry) => entry.meta.category === "immersive" && entry.meta.wave < 15)).toHaveLength(10);
  });
});

describe.each([
  { release: "motion-materials-2026-10-24", wave: 16, count: 20 },
  { release: "kinetic-studies-2026-10-24", wave: 17, count: 20 },
  { release: "mechanisms-surfaces-2026-11-14", wave: 18, count: 24 },
] as const)("motion release inventory $release", ({ release, wave, count }) => {
  it("publishes its declared distinct batch with an even ASCII and shader split", async () => {
    const entries = await loadAll();
    const batch = entries.filter((entry) => entry.meta.release === release);
    expect(readRelease(release)).toBe(release);
    expect(batch).toHaveLength(count);
    expect(new Set(batch.map((entry) => entry.meta.slug)).size).toBe(count);
    expect(batch.filter((entry) => entry.meta.category === "ascii")).toHaveLength(count / 2);
    expect(batch.filter((entry) => entry.meta.category === "shaders")).toHaveLength(count / 2);
    expect(batch.every((entry) => entry.meta.wave === wave && entry.meta.animated)).toBe(true);
    expect(batch.every((entry) => (entry.meta.presets?.length ?? 0) === 3)).toBe(true);
    expect(batch.every((entry) => inRelease(entry.meta, release))).toBe(true);
    for (const entry of batch) {
      for (const [name, control] of Object.entries(entry.meta.controls)) {
        if (control.type !== "number") continue;
        const values = [entry.defaults[name], ...(entry.meta.presets ?? []).map((preset) => preset.props[name])];
        for (const value of values) {
          if (typeof value !== "number") continue;
          const steps = (value - control.min) / control.step;
          expect(Math.abs(steps - Math.round(steps)), `${entry.meta.slug}.${name}=${value} fits its slider`).toBeLessThan(0.00001);
        }
      }
    }
  });
});

describe("pixel worlds release inventory", () => {
  it("publishes twenty four original worlds with distinct structural presets and usable controls", async () => {
    const entries = await loadAll();
    const batch = entries.filter((entry) => entry.meta.release === "pixel-worlds-2026-11-15");
    expect(readRelease("pixel-worlds-2026-11-15")).toBe("pixel-worlds-2026-11-15");
    expect(batch).toHaveLength(24);
    expect(new Set(batch.map((entry) => entry.meta.slug)).size).toBe(24);
    for (const entry of batch) {
      expect(entry.meta.wave).toBe(19);
      expect(entry.meta.category).toBe("immersive");
      expect(entry.meta.facets).toEqual(["animated", "canvas"]);
      expect(entry.meta.original).toBe(true);
      expect(entry.meta.credits).toEqual([]);
      expect(entry.meta.animated && entry.meta.decorative).toBe(true);
      expect(entry.defaults.paused).toBe(false);
      expect(entry.defaults.time).toBeNull();
      expect(entry.meta.controls.paused?.type).toBe("boolean");
      expect(entry.meta.presets).toHaveLength(3);
      const structure = Object.entries(entry.meta.controls).find(([, control]) => control.type === "select" && control.options.length === 3)?.[0];
      expect(structure, `${entry.meta.slug} exposes its arrangement`).toBeDefined();
      expect(new Set(entry.meta.presets?.map((preset) => preset.props[structure!])).size, entry.meta.slug).toBe(3);
      for (const [name, control] of Object.entries(entry.meta.controls)) {
        if (control.type !== "number") continue;
        const values = [entry.defaults[name], ...(entry.meta.presets ?? []).map((preset) => preset.props[name])];
        for (const value of values) {
          if (typeof value !== "number") continue;
          const steps = (value - control.min) / control.step;
          expect(Math.abs(steps - Math.round(steps)), `${entry.meta.slug}.${name}=${value} fits its slider`).toBeLessThan(0.00001);
        }
      }
    }
  });
});
