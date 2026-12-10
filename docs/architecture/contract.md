# The component contract

What every component is made of, what its core must do, and what it may use. `docs/adding-a-component.md` covers the steps. This file covers the shape.

## Files

```
registry/<category>/<slug>/
  core.ts     framework-free logic: <Name>Props, optionally <Name>Events, defaults, mount
  index.tsx   the React wrapper, about ten lines
  meta.ts     catalog metadata: title, description, controls, credits, and how verify treats it
```

The categories are the directories under `registry/`, listed in `CATEGORIES` in `lib/meta.ts`:
- the ASCII-first categories: `ascii`, `text-mode`, `dither`, `effects`, and `patterns`;
- the newer ones: `shaders`, `motion`, `data`, `ui`, `sections`, and `immersive`.

The slug matches the directory name, and the category matches the parent directory.

## core.ts

- **Props interface.** Export `interface <Name>Props`, with a JSDoc line on every field and each field's type on one line. The build prints these as the props table.
- **Props are JSON values:** strings, numbers, booleans, null, arrays, and objects.
  - A core never writes into a prop, because React passes the parent's own objects.
  - Compare arrays and objects with `sameJson` or `changed` from `lib/json.ts`, because React sends fresh ones on every render.
- **Defaults.** Export `const defaults: <Name>Props`. Every default must already look finished (STYLE.md, principle 8).
- **Mount.** Export `const mount: Mount<<Name>Props> = (host, initial = {}) => { ... return { update, destroy }; }`.
- **Motion.** An animated component's props extend `MotionProps` (`paused`, `time`, `seed`), and every frame goes through `createLoop`.
- **Events.** A component that reports input exports `interface <Name>Events`, which maps each event name to its detail's type. It emits through `emitter` from `lib/events.ts`.
- **Imports** come from `lib/` only, by relative path, one import statement per line. Section cores may also import other cores (see Composition).
- **No DOM at import time.** The build imports every core in Node to read its defaults.

### mount(host, initial)

1. **Merge props:** `let props = { ...defaults, ...initial }`.
2. **Set the host's accessibility state:**
   - A decorative component that wraps nothing hides its host: `labelHost(host, "")`.
   - A component that names itself sets a role and a label from a prop such as `alt` or `label`, and hides itself when that prop is empty.
   - Text whose glyphs animate uses `animatedText` from `lib/a11y.ts`. The host keeps no role, a hidden copy carries the final text, and the animation draws into a layer hidden from assistive technology.
   - A component that wraps content never hides its host, and never gives it a role that hides its children (`img`, `presentation`, `none`). Its drawn layers are hidden instead.
3. **Create what it draws into.** That is a grid (`createGrid`), a canvas (`createCanvas`), a layer (`layer`), a scoped stylesheet (`scope`), a shader (`createShader`), or elements it builds itself. Every node a core adds carries `data-pica`.
4. **Draw the first frame,** then set `host.dataset.picaReady = "true"`. Verify waits for this attribute, so set it only once a complete frame is on screen.

### The host and its children

- A core may change the host's attributes and inline styles, through `styleHost` and `hostAttributes` from `lib/host.ts`, and it restores each one on destroy.
- A core never writes to, moves, or removes a node it did not create. The host's children belong to the page, or to React.
- **The one exception** is `meta.wraps: "panels"`.
  - Such a component may set `role`, `id`, `aria-labelledby`, and `hidden` on the host's direct children.
  - It restores those attributes on destroy, and reapplies them when React replaces a child.
- A scoped stylesheet selects by the `data-pica-id` attribute that `scope` sets. It never selects by class, because React resets `class` whenever `className` changes.

### update(partial)

Merge the new props, then do the least work that shows the change.
- Rebuild what depends on layout, such as a grid or a shader's resolution, only when it changed; otherwise redraw.
- Pass `paused`, `time`, and `fps` changes to the loop.
- Call `refresh()` on a palette handle.

### destroy()

- Leave the host exactly as mount found it:
  - stop the loop;
  - remove every listener and node the core added;
  - restore every attribute and style it set;
  - delete `data-pica-ready`.
- Calling it twice must be harmless, because React's strict mode mounts twice.
- Verify compares the host's `outerHTML` before mount and after destroy.

## Events and controlled state

- **Naming.** An event is a CustomEvent on the host, named `pica:` plus its name in lower case. It does not bubble, so a composed child's events never reach its parent's listeners.
  - `valueChange` is `pica:valuechange` in the DOM.
  - In React it is the `onValueChange` prop.
- **When to emit.** A core emits only in response to input, never from mount or update, so echoing a value back cannot loop.
- **Controlled props.** A controllable prop is `value: T | null`.
  - Null, the default, means uncontrolled.
  - A `default<Prop>` sibling is read once, at mount.
  - When uncontrolled, the core applies input itself. When controlled, it shows only what `update` sends.
  - `meta.controlled` maps each controlled prop to its event.

## Palette

Components draw with four tokens, which only `lib/palette.ts` reads.

| Token | Default | In a style | On a canvas |
|---|---|---|---|
| fg | the inherited text color | `cssVar("fg")` | `watchPalette(host, redraw).colors.fg` |
| bg | transparent | `cssVar("bg")` | `.colors.bg` |
| accent | mint `#13C4A3` | `cssVar("accent")` | `.colors.accent` |
| muted | fg at 65% | `cssVar("muted")` | `.colors.muted` |

- `cssOn(token)` gives black or white text that stays readable on a token's color.
- `meta.palette` lists the tokens the default look draws with. Verify checks that each one changes the picture.
- The `palette` prop on a wrapper, or in `window.PICA_PROPS`, sets these properties on one host.
- No color literal belongs in `registry/`.

## Shaders

- **API.** `createShader(host, { fragment, fallback, uniforms, maxDpr, css, onInvalidate })` from `lib/gl.ts`.
- **Fragment.** GLSL ES 3.00 that follows the prelude, declared in `lib/gl.ts`. It writes `pica_color` with straight alpha.
- **Snippets.** `lib/glsl.ts` adds `NOISE` (gradient noise and `pica_fbm`), `DITHER` (`pica_bayer8`), and `TONE` (`pica_tone`, which quantizes a tone through the Bayer matrix and composites it over the ground). Order them `${NOISE}${DITHER}${TONE}`.
- **The pointer.** `u_pointer` runs 0 to 1 across the host with y up, the same way as `gl_FragCoord`, and reads -1 outside. Set it with `pointerUv` from `lib/gl.ts`, which flips the DOM's top-down y for you. A `pointerMove` step in `meta.interactions` uses the DOM's own top-down y and does not flip, so the two conventions meet only inside `pointerUv`. A core that answers the pointer only while its clock runs is still driven, because a list holding a `pointerMove` unpins `time`.
- **GLSL in a template literal** is indented, always. A line starting at column 0 with `const float` is read by the build's collision check as a JavaScript declaration.
- **Frames.** The core owns the loop: its frame calls `shader.draw(t)`, and `onInvalidate` calls `loop.redraw()`.
- **Fallback.** Provide a CSS background built from `cssVar`. It shows when WebGL2 is missing, and `shader.ok` is false then.
- **Resolution.** For a crisp low-resolution look, pass `maxDpr` below 1 with `css: "image-rendering:pixelated"`.

## Composition

- **Who.** Only cores in `registry/sections/` may import other components' cores, one level deep.
- **Import form.** `import * as asciiImage from "../../ascii/ascii-image/core";`, the slug in camelCase.
- **Using a child.**
  - A section mounts each child into a `data-pica` sub-host that it creates.
  - It forwards changes when `sameJson` says they differ.
  - It destroys each child in its own destroy.
- **Palette.** It reaches children through the cascade, with no plumbing.
- **Timing.** A section composes only components that existed before its wave started.

## The shared runtime

| Module | Use it for |
|---|---|
| `lib/glyph-grid.ts` | A monospace cell grid with `set`, `write`, `clear`, and `flush`. `cellWidth` and `cellHeight` map pointers and layout onto cells, and `measureCell` measures without a grid. Canvas grids can opt into `fixedCells` to position each glyph separately and fit font fallback glyphs into the measured cell. |
| `lib/font.ts` | `GRID_FONT`, the default monospace stack. |
| `lib/ramp.ts` | `measureRamp` and `pick` for tone from measured ink; `measureShapes` and `matchShape` for sub-cell shape. |
| `lib/blocks.ts` | Braille (`brailleDot`, `braille`) and block glyphs (`quadrant`, `lowerEighth`, `leftEighth`, `shade`). |
| `lib/loop.ts` | `createLoop`, the only frame scheduler. `frame(t, reduced)`; `update({ paused, time, fps, still })`; `loop.reduced`. |
| `lib/sample.ts` | `createSampler` turns an image, video, or canvas into ink per cell. `fitRect` fits one box into another. The sampler reuses its buffer. |
| `lib/source.ts` | `loadSource`, `fitFor`, and `fitHostAspect` for images, and `showNote` for the one failure note. |
| `lib/subject.ts` | `litSphere`, the built-in subject; `textSubject` and `sizedFont` rasterize text for sampling. |
| `lib/dither.ts` | `threshold`, `bayerAt`, `bayerMatrix`, and `diffuse`. Ink goes where the value reaches `level + bayer - 0.5`. |
| `lib/dither-mask.ts` | Masks beyond Bayer: `blueNoiseMatrix` by void and cluster, `clusterMatrix` for a printed dot screen, `maskAt`, `thresholdMask`, and `ditherLevels`. A shift moves the pattern between frames while the tone holds. |
| `lib/pixels.ts` | `inkPixels` writes coverage as one palette color, and `createPlate` holds a picture prepared once so an animated effect only ever draws from it. |
| `lib/filter.ts` | `sobelEdges` for gradient magnitude, and `boxMean` for a local mean through a summed area table. Measurements, never a blur anyone sees. |
| `lib/chart-marks.ts` | `gridLines`, `svgLabel`, and `polarPoint`: the axes, tick labels, and polar geometry every chart repeats. |
| `lib/chart-time.ts` | `parseTime`, `timeTicks`, and `formatTime`, always in UTC so both shapes print the same labels. |
| `lib/braille-plot.ts` | `createBraillePlot`: dots and lines in braille space, for a chart's glyph look. |
| `lib/geo.ts` and `lib/geo-land.ts` | The world: `geoDecode` reads the generated coastline string, `geoVector`, `geoTurn`, and `geoCut` place and clip points on a globe, `geoEqualEarth` flattens one, `geoGraticule` rules it, and `geoRaster` turns rings into a land mask. `lib/geo-land.ts` is generated by `npm run geo` from the public domain Natural Earth source in `sources/geo/`, and is never edited by hand. |
| `lib/canvas.ts` | `createCanvas`: a covering canvas that follows the host's size and restores the host on destroy. |
| `lib/pixel-scene.ts` | `createPixelScene` rasterizes convex faces into an existing canvas with depth testing, palette lighting, bounded ground shadows and a static scene cache. `pixelBox`, `pixelPrism`, `pixelCone` and `pixelRod` append closed geometry. Coordinates use z as height. Camera angles are degrees and fixed bounds cover the entire motion. Tone is printed coverage, so the nearest face still occludes rear geometry. The core owns integer canvas sizing, palette watching and the shared loop. |
| `lib/gl.ts` and `lib/glsl.ts` | WebGL2 shaders, as above. |
| `lib/chart.ts` | `linearScale`, `bandScale`, `niceTicks`, `extent`, and `formatNumber`; the SVG paths `linePath`, `areaPath`, and `arcPath`; `svg` to make elements; `dataTable` for the hidden table a chart reads from. |
| `lib/host.ts` | `styleHost`, `hostAttributes`, `layer`, `scope`, and `nextId`. |
| `lib/palette.ts` | `cssVar`, `cssOn`, `readPalette`, and `watchPalette`. |
| `lib/events.ts` | `emitter`, and `eventType` for the DOM name. |
| `lib/json.ts` | `sameJson` and `changed`. |
| `lib/a11y.ts` | `labelHost`, `unlabelHost`, `hiddenText`, and `animatedText`. |
| `lib/color.ts` | `parseColor`, `relativeLuminance`, `hostTone`, and `inkColor`. |
| `lib/noise.ts` and `lib/rng.ts` | `createNoise(seed)`, `createRng(seed)`, and `hashSeed(seed, a, b)` for independent streams. Never `Math.random`. |
| `lib/use-pica.ts` | The React hook, `Handlers`, `WrapperProps`, and `paletteStyle`. |

Every name a `lib/` module declares at top level becomes a top-level name in each single React file. A module's private helpers therefore get distinctive names, and the generator stops when two modules would declare the same one.

## index.tsx

```tsx
"use client";
import { paletteStyle, usePica, type WrapperProps } from "../../../lib/use-pica";
import { mount, type <Name>Props } from "./core";

export type <Name>ComponentProps = Partial<<Name>Props> & WrapperProps;

/** One sentence: what it is. */
export function <Name>({ className, style, palette, ...props }: <Name>ComponentProps) {
  const ref = usePica(mount, props);
  return <div ref={ref} className={className} style={{ width: "100%", height: "100%", ...paletteStyle(palette), ...style }} />;
}
```

Variations:
- **Events.** A component with events adds `& Handlers<<Name>Events>` to its props type.
- **Children.** A component that wraps children adds `& { children?: ReactNode }` and renders `{children}` inside the host.
- **Inline.** An inline text run (`meta.stage: "inline"`) renders a `span` with `display: inline-block`.
- **Another element.** A component with `meta.host` renders that element and passes its type to `usePica`. `registry/ui/button/index.tsx` shows the pattern.

## meta.ts

The fields are typed in `lib/meta.ts`.

| Field | Meaning |
|---|---|
| `controls` | How the inspector edits each prop: `number`, `string`, `textarea`, `boolean`, `select`, `color`, `numbers`, or `json`. Leave out props that make no sense to edit. |
| `palette` | Tokens the default look draws with. Defaults to fg. Use `[]` for a component no palette color changes. |
| `wraps` | `"content"` when the component decorates children, and `"panels"` when each direct child is a panel. |
| `host` | The host element, when it is not a div: `span`, `button`, or `dialog`. |
| `controlled` | Each controlled prop, mapped to its event. |
| `controlledInteractions` | Optional per-prop press/click probes when a full interaction also changes independent state; the complete `interactions` still checks parity and events. |
| `interactions` | Lists of steps (`press`, `click`, `hover`, `pointerMove`, `expectFocus`, `expectEvent`, `expectAttr`) that verify runs in both shapes. A `hover` names the element that changes and must change more than 1% of it. A `pointerMove` takes a fraction of the host on each axis, with y measured downward as the DOM measures it, and unpins the clock for its whole list. |
| `stage` | `"inline"` centers and enlarges a text run on the demo page. `"flow"` lets a component take its own height above a floor of one frame, the way a section sits in a real page, so a hero is never clipped on a phone. A flow component sets its own minimum in a `:where()` rule rather than an inline style, so a page that gives the host a height still wins. |
| `capture` | The animation time for captures, when 1200 ms is not representative. |
| `demo` | Props and child markup for captures and the catalog. It is never the defaults. Child markup uses tags, `class`, and plain attributes only, with no inline styles. |

## Motion

- The default fps is 30 or less.
- `still` is the frame shown under reduced motion. Choose one that reads well.
- The same `seed` and `time` always give the same pixels. The parity check depends on it.
- Captures use `{ time: 1200, seed: 1 }` (`CAPTURE_MOTION`), or `meta.capture` in place of the time.

## Catalog lifecycle metadata

`archived?: boolean` excludes a component from default discovery without deleting its source or generated files. `presets?: readonly Preset[]` supplies named, described JSON prop configurations for the catalog. `preserveOnPreset` names extra content props the inspector keeps when applying a preset that does not supply them. These fields add no component runtime dependency. Presets name existing props and respect their control types and ranges.
