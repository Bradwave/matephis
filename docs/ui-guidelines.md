# Matephis UI guidelines

These rules apply to every control on the site, in the engines (plot, physics, sets, circuit, draw, exam) and on the board. Read them before adding or changing UI, and check every UI PR against the checklist in §6.

There are two companions to this document:
- **[`/ui/`](../pages/ui.md)**, an unlisted page that renders today's controls in both themes. It is the visual baseline for before/after captures, and it grows into the reference for the `mp-*` components as they land.
- **[`docs/ui-audit/`](ui-audit/)**, the audit these rules come from:
  - the [audit](ui-audit/audit.md);
  - the [implementation plan](ui-audit/implementation-plan.md);
  - the mockups, [components and states](ui-audit/mockup/ui-options.html) and [sliders](ui-audit/mockup/sliders.html).
  Open the mockups through a local server so the site fonts load, for example `python3 -m http.server` from the repo root.

> **Status.** The palette (`_data/palette.json`, #40), layer-2 tokens (`assets/css/matephis-tokens.css`, #96/#102), focus style (#97), shared components (`assets/css/matephis-ui.css`, loaded on every page), icon registry (#105/#115), and engine/site migrations (board, plot, physics, sets, circuit, exam, playground, unified lightbox) are all live on `main`. Open follow-ups: the icon visual swap (#52) and the Obsidian plugin sync (#45).

## 1. Principles

These are taken from what already works on the site, in the aids and on the board. They are not invented.

1. **Ink and red.** Neutral greys carry the UI. The accent, the Matephis red, marks the one thing that matters right now: focus, a selected tab, the hover of a primary action. Data colours (plot palettes, ink colours) belong to content, never to controls.
2. **Square and flat.** Radius 0 everywhere, colour swatches included. Lines are 1 px, with no gradients. A 2 px line is reserved for "this one": the aids rail, the tab underline and a selected swatch. Shadows appear only on floating layers (§5, D1).
3. **Content first, quiet controls.** At rest, controls are transparent or outlined. They show themselves on hover, focus or selection. A note page should read as a page, not as an app.
4. **Same role, same look.** A secondary button looks the same on a note page, inside an engine and on the board. Only its size changes. A role that already has a component never gets a new class.
5. **One size unit.** Every control size comes from a token × `--mp-scale`. Touch (`pointer: coarse`) and the board (`--bu`) change the scale, never the design.
6. **No system-default UI.** No native checkbox, radio, select popup, range thumb, `title=` tooltip or browser focus ring is left as the browser draws it.
   - Keep the native element wherever it can be styled (`appearance: none`). It brings keyboard handling, labels, forms and accessibility for free.
   - Replace it only where it can't be styled: the select popup and the `title` tooltip.
7. **Words where it matters.**
   - Icon-only buttons are for well-known tools (pen, eraser, undo, play). Everything else gets a label, or at least a tooltip that also works on focus and long-press.
   - Copy is in Italian, in sentence case, with imperative verbs ("Inserisci", "Annulla") and no full stop in labels.
8. **Accessible by default.**
   - A visible focus mark (§3).
   - Contrast of 4.5 : 1 for text and 3 : 1 for control edges, in both themes.
   - State is never shown by colour alone: a fill, weight or icon change too.
   - Everything is reachable from the keyboard, and `prefers-reduced-motion` is respected.
9. **Motion only when it explains.** No decorative animation. State feedback takes at most ~120 ms, and there is none under reduced motion. The board already disables UI transitions.
10. **One line at a time.** A control never shows two borders at once: no focus ring around its border, no ring around a selected frame, no ring plus underline. Focus replaces the border, and a selected frame is one line.

## 2. Foundations

| Foundation | Rule | Token(s) |
|---|---|---|
| Type | Four roles, no others: <br>• `--font-title` (Space Grotesk) for headings and panel titles; <br>• `--font` (Noto Sans) for text and control labels; <br>• `--font-plot` (Space Mono) for values, coordinates and numbers in engines; <br>• `--font-code` (Fira Code) for code only. <br>Font sizes come from the five-step scale; no new sizes. | `--mp-font`, `--mp-font-title`, `--mp-font-plot`, `--mp-font-code`; `--mp-fs-xs … -xl` |
| Space | 4 px steps | `--mp-space-1 … -8` |
| Colour | UI roles only (§7); components never name a palette colour or a hex value | `--mp-surface`, `--mp-ink`, `--mp-line`, `--mp-accent`, `--mp-focus`, status roles |
| Lines | 1 px normal, 2 px selected or rail | `--mp-line-w`, `--mp-line-w-strong` |
| Size | Starts from the board's 40 px base, × scale; the board sets `--mp-control` from its own unit (`--bu`) | `--mp-control`, `--mp-control-font`, `--mp-scale` (live, #98); `--mp-icon`, `--mp-thumb` with their first use |
| Layers | One z-index ladder; local layers inside `.board-root` | `--mp-z-*` |
| Elevation | Floating layers only (D1) | `--mp-shadow-float` (in `matephis-ui.css` until a palette shadow token lands), `--mp-z-popover`, `--mp-z-lightbox`, `--mp-z-floating`, `--mp-z-tooltip` |

**Status colours are names, not new hues:**

| Status | Colour | Extra mark |
|---|---|---|
| Info | lake | – |
| Success | pine | – |
| Warning | sunrise | – |
| Error | red | ✕ icon, so error never relies on colour alone |

## 3. States

Every component follows one table:

| State | Look | Rule |
|---|---|---|
| Rest | transparent or 1 px outline | – |
| Hover | ink border or `bg2` fill | only inside `@media (hover: hover)`; **never changes the colours of a selected or primary control** |
| Pressed (`:active`) | one step darker than hover | – |
| Selected (`aria-pressed`, `aria-selected`, `:checked`) | **inverted ink**: ink fill, surface text (D2). Tabs use the accent underline. A colour swatch gets one 2 px ink frame | declared **after** hover, so it always wins |
| Focus (`:focus-visible`) | a 2 px accent line that **replaces** the control's border: `outline: 2px solid var(--mp-focus); outline-offset: -1px` over the 1 px border. One line, no gap | never `outline: none` without a replacement; never a second line |
| Focus, text field | the same line, on **any** focus (mouse included), since typing needs it | the border doesn't also turn ink |
| Focus, slider | the bar thumb turns accent; no box around the track | – |
| Disabled | muted text, no hover, `cursor: default` | `:disabled` / `aria-disabled` |
| Error | danger-role border and a message | the text says what to do |

**Components are live** (#98–#132). `assets/css/matephis-ui.css` holds `mp-btn`, `mp-btn--primary`, `mp-icon-btn`, `mp-toggle`, `mp-tabs`, `mp-seg`, `mp-stepper`, `mp-chip`, `mp-field`, `mp-popover`, `mp-sheet`, `mp-switch`, `mp-checkbox`, `mp-swatch`, `mp-tooltip`, `mp-slider`, `mp-select`, and `matephis-lightbox`. The board's classes are aliases in the same rules, so the board keeps its markup; new code uses `mp-*`. Placement for popovers is `assets/js/matephis-ui/floating.js`. `matephis-ui.css` loads unconditionally on every layout.

**Controls are live** (#99–#100, #123): the slider's numbers are in `assets/js/matephis-ui/slider-core.js` (unit-tested in `tests/ui-slider.test.js`), its markup and behaviour in `slider.js` (used on the board and in the plot, physics and sets engines), `select.js` (bundled as `assets/js/matephis-select.js`) powers `mp-select`, and `tooltip.js` runs on every page (`_includes/Lightbox.html`) and on the board, taking over existing `title=` attributes.

**Focus is live** (#97). The one `:focus-visible` rule is in `style.css` §3 and covers the site, the engines and the board. Where a control has no 1 px border of its own, its box carries the line: `.board-search-box:focus-within`; the site search field's 2 px border takes `outline-offset: -2px`. Three controls keep `outline: none`, each with a replacement: the board search input (its box carries the line), the plot slider (the bar thumb turns red) and a sets element (its own shape gets the red stroke). A selected swatch draws its ink frame with the same outline, so focus only recolours it. Inside a box that scrolls or clips (the board's segment rows, editor sheets, option panels and plot preview; the sets table), the line takes `outline-offset: -2px` and stays inside the control, because the box would cut off its outer half.

**Specificity.** Base styles go in `:where()`, so state classes always win. This prevents, by construction, the board bugs where hover beat the active tool or blanked a primary button.

## 4. Components

Each component has one entry: when to use it, its anatomy, its states, its accessibility, and the class it is promoted from. Until a component lands, the class in the last column is the one to use.

| Component | Use for | Not for | Comes from |
|---|---|---|---|
| `mp-btn` | an action with a verb | navigation (use a link) | **live**: board actions, playground (#100), physics (#128), sets (#130), site actions (#132) |
| `mp-btn--primary` | the one main action of a panel (at most one per group) | – | **live**: `board-action-primary`, exam draw (#132) |
| `mp-icon-btn` | well-known tools; needs `aria-label` and a tooltip | anything users must read | **live**: `board-tool-btn`, plot toolbar and play (#123), physics clock (#128), exam icons (#132) |
| `mp-toggle` | a tool or mode that stays on (`aria-pressed`): pen, grid, snap | saved settings | `board-tool-btn.active`; the plot's snap, point, slope, tangent and play (#123); physics play and its on/off text buttons (`mp-btn mp-toggle`, #128); the sets reveal and toggle buttons (#130) |
| `mp-switch` | a setting that applies at once: dark theme, pen only, HUD. Square track and knob (D4) | choices in a form submitted later | **live**; the board options checkboxes |
| `mp-checkbox` | picking several items in a list or a form | settings that apply at once | **live**; styled native input; the exercise menu's "Nascondi soluzione" |
| `mp-seg` (+ `mp-seg-btn`) | 2–4 exclusive, short options, all visible | 5 or more options | `board-tab-row` / `board-tab-btn` (the grid of equal buttons, inverted ink) |
| `mp-select` | 5 or more options, or long labels | 2–4 options | **live** (#100): `select.js` upgrades `<select class="mp-select">` into a `role="combobox"` button and a listbox placed by `placeDropdown()` (`floating.js`: below, flips above near the bottom edge). Keys ↓ ↑ Home End PageUp PageDown, type-ahead, Enter/Space/Tab choose, Esc closes; tap chooses, a finger scrolls, a tap outside closes; nothing hover-only. The hidden native `<select>` keeps `.value`, `change` and form submission; setting `.value` from code or changing the options updates it. Used by the playground and `/ui/`; no engine or board code has a `<select>` |
| `mp-slider` | continuous values, with the value shown (§4.1) | a few discrete values | **live** (`createSlider`); board palm threshold; the plot, physics and sets slider panels (`slider-manager.js`, #123) |
| `mp-stepper` | small exact steps (speed 1×, pen size) | free numbers | `board-stepper`; **live** in the physics clock's speed (#128) |
| `mp-field` | text and numbers | – | board field, search, `.exam-name` |
| `mp-tabs` (+ `mp-tab`) | switching views inside one panel | actions | `board-seg-row` / `board-seg-btn` (the board's underline tabs); **live** in the physics graph tabs (#128) |
| `mp-chip` | tags that can be toggled or removed; set elements | actions; statements (the sets property badges stay `matephis-sets-chip`, on the status tokens, #130) | `board-chip`, sets chips, `.exam-chip` |
| `mp-swatch` | choosing an ink or plot colour. Square; selected = one 2 px ink frame on the button; focus turns that frame red | UI state (colours never style controls) | **live**: `board-quick-dot` and the quick menu colours alias it; `plot-editor.js` swatches, `board-fn-swatch` later |
| `mp-popover` / `mp-sheet` | anchored menus / larger editors | confirmations that block everything | `board-popover` / `-sheet` + `floating.js` |
| `mp-tooltip` | naming icon buttons; shown after ~500 ms of hover, at once on keyboard focus, and after a ~500 ms long-press | long help (use an aid or a popover) | **live** (`installTooltips(root)`); takes over `title=` |
| `mp-message` | info, success, warning and error boxes | – | the error box, `.matephis-message` |
| `matephis-lightbox` | full-screen view of a live plot, image, or circuit | dialogs with forms | **live** (#132): `assets/js/matephis-ui/lightbox.js` + `_includes/Lightbox.html` |

**Choosing a control:**
- **On/off:** a setting that applies at once → switch. Items picked in a list or a form → checkbox. A tool or mode in a toolbar → toggle button.
- **One of many:** up to 4 short options → segmented. More, or long labels → dropdown. In a rail → a group of toggle buttons.
- **A number:** continuous → slider with a readout. Small exact steps → stepper. Anything else → field.

### 4.1 Slider ("Righello")

The behaviour reference is the Righello and Lavagna cards in the [slider mockup](ui-audit/mockup/sliders.html).

- **Look.**
  - An upright ink bar thumb on a 2 px track.
  - The fill starts at zero when the range crosses zero, otherwise at the minimum.
  - Ticks show when there are 24 steps or fewer.
  - With a coarse pointer and on the board: a taller bar, a thicker track and a value bubble while dragging.
- **Layout is never a choice.** One width measurement inside the component decides it, and a `ResizeObserver` re-checks it.
  - Short names (`a`, `k`, `θ`) go on one row, with min/max under the track.
  - Long names, or a narrow panel, stack the label and value above the track. Min/max go at the track ends in a wide panel, and under the track in a narrow one.
- **Step buttons ("Nel valore").** Tapping the value opens a small bar under it.
  - With a mouse, pen or keyboard, the value becomes a field at once, with `‹ ›` below.
  - With touch, only `‹ › ⌨` appear, so the on-screen keyboard opens only on request.
  - This is decided per tap (from `pointerType`), not per device. The value stays the only copy on screen.
- **The value never leaves the range or changes its decimals.**
  - Every path goes through one `set()`: drag, keys, `‹ ›`, typing and play. It snaps to the step, clamps to [min, max] and rounds away float noise.
  - The value is always shown with the step's decimals: with `step 0.01`, `1.20`, never `1.2`.
- **Typing.** The field accepts only what the slider can hold:
  - digits;
  - one separator, with a comma turned into a point;
  - at most the step's decimals;
  - a minus only when min < 0;
  - no more characters than the longest bound.

  What you type stays as typed, and the thumb previews where it will land:
  - past min or max, the text turns danger red and the thumb waits at the end;
  - Enter or a click outside commits the snapped, clamped value;
  - Esc restores the value from before editing;
  - ↑/↓ step.
- **Nothing moves while editing.** The value and its field share one box: the same width (the longest bound + padding), height, padding and 1 px border. The border is transparent at rest, ink while typing and red on focus. Opening the field never resizes the row, the track or the panel. The `‹ ›` bar floats and takes no space.
- **Accessibility.** Keep the native `<input type="range">` underneath, with `aria-valuetext` set to the formatted value and unit.

## 5. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Shadows | Only on floating layers (popovers, sheets, board chrome), one token (`--mp-shadow-float`) |
| D2 | Selected state | Inverted ink for toggles, segmented options, chips, switches and checkboxes. Tabs use the accent underline. The accent stays reserved for focus and primary hover |
| D3 | Round shapes | Radius 0 everywhere, colour swatches included. Slider thumbs are upright bars: a round thumb is too wide and covers ticks and the exact position |
| D4 | Switch shape | Square track and knob |
| D5 | Palette (#40), icons (#52) | Palette decided in #40: slightly cool greys; red, lake, pine, sunrise, lavender, each with `-deep`, `-soft`, `-tint` and `-wash` steps; status colours are names. The icon set is still open in #52 |
| D6 | Where the guidelines live | This document + the unlisted `/ui/` page |

The principles and the open decisions belong to the site owner. A change to them is a PR to this file.

## 6. Process

1. **Check the catalogue (§4).** If a component covers the need, use it and set its size through the scale. Don't add a class.
2. **If none fits,** open an issue labelled `ui` with the need, a sketch or screenshot, and why the existing components don't fit.
3. **Once agreed,** in the PR of its first use:
   - add the component to `matephis-ui.css`;
   - write its entry in §4;
   - add it to `/ui/`.
4. **Fill in the UI checklist** in the PR template on every PR that touches UI.
5. **Captures.** Take before/after captures of `/ui/` and the board with `docs/ui-audit/tools/cdp.mjs`:
   - 1280×800;
   - 1920×1080 with touch;
   - dark mode;
   - the largest board UI size.
6. **Board PRs** get a check on the smartboard before merge, and merge one at a time with `?v=` bumped in `_data/engines.yml`.
7. **A PR either moves code or changes looks, never both.** Tokens, aliases and promoted classes land as visual no-ops, so a regression always points to one cause.

## 7. Architecture

**Colour in three layers:**

| Layer | Holds | Owner | File |
|---|---|---|---|
| 1. Palette | named raw colours for both themes, and the data palettes | #40 | `palette.json` → generated `matephis-palette.css` + a JS module |
| 2. UI roles | `--mp-surface`, `--mp-ink`, `--mp-line`, `--mp-accent`, `--mp-focus`, `--mp-danger`, …, made only of `var()` of layer 1; no hex | #53 | `matephis-tokens.css` |
| 3. Components | read only layer 2 | #53 | `matephis-ui.css`, engine CSS |

- **A palette change touches layer 1**, and at most the role mapping in layer 2. It never touches a component.
- **Canvas and SVG drawing** read colours at runtime, through the palette module or `getComputedStyle`. This covers board ink, plot, widget pictures and exports. Never keep a hex copy.

**Icons come from one registry.** `icon(name)` (`assets/js/matephis-ui/icons.js`) and `{% icon name %}` (`_plugins/icon_tag.rb`) return inline SVG using `currentColor` with `aria-hidden="true"` by default. Names describe meaning (`play`, `undo`, `eraser`), not shape. Components never embed SVG themselves, so the icon rework (#52) only swaps the files (and will introduce `--mp-icon` / `--mp-icon-stroke` when uniform stroked glyphs land).

**Scale.** On the board, `--mp-scale: calc(var(--bu-n) * var(--bu-k) / 40)`, so engines inside the board grow with the rail. Outside the board it is 1, or 1.25 with a coarse pointer (`matephis-tokens.css`).

**Obsidian.** The plugin (#45) reads the `:root {` and `[data-theme="dark"] {` blocks of `style.css` and mirrors the engine button classes. Because those blocks now alias `--mp-*` tokens (backed by `matephis-palette.css` + `matephis-tokens.css`) and engines use `mp-*` classes (`matephis-ui.css`), the Obsidian plugin build must ingest those three stylesheets (or map `--mp-*` to Obsidian variables) on its next sync.
