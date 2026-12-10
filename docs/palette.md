# Colour palette

The colour palette for matephis (#40). This page records what was decided and why. The values themselves live only in [`_data/palette.json`](../_data/palette.json).

## How it fits together

Colour comes in three layers. A palette change touches only layer 1.

| Layer | What it holds | File |
|---|---|---|
| 1. Palette | Named colours for both themes, and the data palettes | `_data/palette.json` → `assets/css/matephis-palette.css` + `assets/js/matephis-palette-src/palette.js` |
| 2. UI roles | `--mp-surface`, `--mp-ink`, `--mp-accent`, …, made only of `var()` of layer 1 | `matephis-tokens.css` (#53) |
| 3. Components | Read only layer 2 | site and engine CSS |

- **One source.** Edit `palette.json`, then run `npm run build:palette`. The test `tests/palette.test.js` and CI both fail if the generated files are out of date.
- **CSS:** every colour is a custom property in `:root`. `[data-theme="dark"]` overrides only what changes. References stay references: `--status-success: var(--pine)`, so changing pine moves success too.
- **JS:** `COLORS.light` / `COLORS.dark` (hex), `DATA` (data palettes), `paletteColor(name, theme)` and `cssVar(name)`. Canvas and SVG code that cannot read CSS (board ink, exports, widget pictures) uses this module.
- **Status:** the site reads the palette since P-switch (#102). Every `--mp-*` role in `matephis-tokens.css` is a `var()` of this layer, the difficulty chips read `--diff-*`, and code highlighting reads `--mp-code-*`. The board reads it since #104, and the engines' data colours since P-data (#103): plot palettes, note colour names, the physics and sets roles, and the board's plot swatches.
- **Themes:** the light values sit on `:root, [data-theme="light"]` and the dark ones on `[data-theme="dark"]`. The roles are declared on `:root, [data-theme]`, so an element with its own `data-theme` (the board's picture wrapper) gets that theme's colours.

## Names

| Group | CSS names | Notes |
|---|---|---|
| Greys | `--grey-bg`, `-bg2`, `-surface`, `-border`, `-rule`, `-aux`, `-muted`, `-soft`, `-text`, `-title` | Ordered from the page towards the ink, in both themes |
| Accents | `--red`, `--red-deep`, `--red-soft`, `--red-tint`, `--red-wash`; the same for `lake`, `pine`, `sunrise`, `lavender` | See the steps below |
| Status | `--status-success`, `-warning`, `-error`, `-info` | References to accents |
| Difficulty | `--diff-<grade>-bg`, `-fg`, `-border`, `--diff-red-fg`, `--diff-abo-1…3` | For the difficulty chips |
| Data | `--data-cat-1…5`, `--data-physics-*`, `--data-sets-*` | References to accents; more in the JS `DATA` |

**Accent steps:**
- **deep:** more contrast than the base. It is darker in light mode and lighter in dark mode.
- **base:** the colour itself.
- **soft:** towards the page.
- **tint:** for fills.
- **wash:** for faint backgrounds.

## Decisions (December 2026)

- **Red stays the brand and primary colour:** `#B01A00` in light mode, `#FF523D` in dark mode. Colour is rare on the site, so red keeps its weight.
- **The counterpart is lake blue** (`#00598F` / `#3D85C9`).
  - Red and blue are the one pair that every type of colour blindness keeps apart.
  - Notes already use them as their main pair: red cart and blue cart, set A and set B.
  - Lake is calm enough to sit next to red without competing.
- **Three supporting hues, pine, sunrise and lavender, for when a figure needs more.** They came from the "Alpine" palette. They are quieter than red and lake on purpose: extra categories are an occasional need.
- **Greys are "slightly cool":** hue 245 (lake's hue) at half the chroma of a fully cool grey, in both themes.
  - The temperature contrast makes red stand out.
  - The tint ties the greys to lake.
  - The light page stays pure white.
  - Dark `#0F1114` stays close to the old `#121212`.
  - A fully cool grey was rejected: in dark mode it reads as a "blue theme".
- **Status:** success is pine, warning is sunrise, error is red and info is lake. Error shares the brand red, so it always comes with a cross or a word, never colour alone.
- **Difficulty chips:**
  - The red ramp stays as it is, except the two lightest reds (TD, ED). They were lowered so white text reaches 4.5:1.
  - The hiking greys move to the slightly cool greys, with their own dark-mode steps. EE is darkened to 4.5:1.
  - ABO stays as it is.
- **Code highlighting:** red, lake and grey only, in both themes.
  - Keywords are red; built-ins are deep red; strings are lake; numbers are deep lake. In dark mode both literals are deep lake, because lake is only 4.49:1 on the dark code background.
  - Names are ink, comments muted, punctuation soft grey.
- **Plots:** the default cycle is red and ink first, telling lines apart by style (solid, dashed, dotted), then lake, sunrise, pine and lavender. This matches how the notes already draw: about 70% of plot colours are red or black.
- **Line styles have names:** `solid`, `dashed`, `dotted` and `dashdot`. The notes use 22 spellings of a dash today.
- **Physics:** warm colours for force (red) and acceleration (sunrise), cool for velocity (lake) and momentum (deep lake). The energy colours are free.
- **Sets:** the categorical order is lake, red, sunrise, pine, lavender, matching the current blue, red, orange, green, purple.
- **Notes write palette names.** Legacy names map to the nearest colour, for example `blue` → lake and `black` → ink (see `DATA.names`).
  - The numbered names (`red1`, `summer6`, `black4`) still work: each slot is the nearest palette colour (`PALETTE_NAMES` in `matephis-plot-src/core/config.js`). Sets diagrams also take `lightblue`, `yellow` and `navy`.
  - A plot without `theme` draws uncoloured curves in the default cycle above; a curve's own `color` or `dash` wins, and `"dash": "dashed"` takes the line style names.
  - In dark mode the palette's dark colours are drawn as they are; only hex colours written in notes are still lightened.
  - The board's plot editor offers red, lake, pine, sunrise, lavender and ink.
- **Board pens are the site colours, with no extra saturation.**
  - Always visible: ink, red, lake, pine and sunrise.
  - In the tray: lavender, deep red and grey.
  - Pen ids are saved in boards, so an id always keeps its colour role (blue stays blue, even when the blue itself changes). The retired pens 6–8 (teal, ochre, magenta) still draw in old boards, as deep pine, deep sunrise and deep lavender. Deep red is a new id, 10.
  - **Highlighters all come from the palette** (decided 2026-12-08). In light mode they use the `-soft` step; in dark mode they use the base colour, because `-soft` is darker there. Peach (sunrise) replaces yellow; the others are lake, pine and red.
  - The board background, widget cards, the pinned strip and the SVG/PDF exports use the palette greys. The laser is the bright red in both themes.

## Not decided here

- Momentum is deep lake. If velocity and momentum are hard to tell apart in dark mode, lavender is the alternative.
