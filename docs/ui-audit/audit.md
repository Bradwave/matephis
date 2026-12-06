# UI unification audit, round 2: `main` at `d5a6190` (#53)

> Archived working document. The rules it proposed now live in [`docs/ui-guidelines.md`](../ui-guidelines.md); the plan in [`implementation-plan.md`](implementation-plan.md). Line numbers and counts refer to `d5a6190`.

**What changed since round 1.** Round 1 audited `b989114` on 2026-11-23. Since then `main` has gained 108 commits. They add:
- board phases 1 and 2, with engines inside the board, side rail, trays, popovers, editor sheets, quick menu and widget chrome;
- the solutions/aids system (#79);
- the oral-exam draw (#78);
- engine versions in `_data/engines.yml` (#72);
- shared plot modules (#64);
- MathJax on demand (#73).

The round-1 report and its screenshots (2026-11-23) are superseded by this one and were not committed.

**How.**
- The audit worktree's branch (`claude/ui-unify-audit-1d0c44`) still points at `b989114`, so nothing was checked out or edited.
- `origin/main` was exported with `git archive` to a scratch folder and served with `jekyll serve --port 4120`.
- The same scripts as in round 1 ([`tools/`](tools/)) were used, plus a board script that opens the Diagrams sheet and inserts a plot widget.
- New screenshots are in [`main-d5a6190/`](main-d5a6190/).

---

## 1. Short answer

**Still not unified, and the gap has grown.** The new work splits in two directions.

- **Good: the aids system shows the target.** Hints, solutions, working and details are built from site variables, plus two new ones it adds to `style.css` (`--text-soft`, `--rule`). It has a single +/− cue in the accent, a single 2 px rail, `:focus-visible` on its controls, and dark mode comes free from the variables. That is the token approach this issue proposes, applied to one feature.
- **Bad: the board has become a second design system.** `matephis-board.css` grew from 671 to **3,541 lines (42 % of all CSS)**, with **about 30 control classes** of its own:
  - buttons: `board-tool-btn`, `-icon-btn`, `-tray-btn`, `-tray-text-btn`, `-action-btn` (+ `-primary`, `.is-danger`);
  - choices and inputs: `-seg-btn`, `-bg-btn`, `-stepper-btn`, `-keypad-key`, `-chip`, `-fn-template`;
  - menus and markers: `-quick-item`, `-insert-item`, `-quick-dot`, `-side-tab`;
  - its own underline tabs, popovers, sheets, a floating placement module (`ui/floating.js`) and a 41-icon registry.

  These are the most developed and touch-ready controls in the project. But they only exist under `.board-*` and only scale through the board's `--bu`.
- **Engines are now embedded in the board, and they don't match it** (§3.3). In the Diagrams sheet on a 1080p touch board, the board's rail buttons are 52 px. The physics play, speed and step controls next to them are 24 px, and the slider thumb is 6 px wide.
- **Round-1 bugs are all still on `main`.** One was fixed **only on the board**: `matephis-board.css:1935-1960` gives the circuit a dark mode inside board widgets, while the circuit on note pages is still at 1.5 : 1. That one-sided fix is the cost of having no shared tokens. (The circuit is parked for now.)
- **Native browser controls remain.** The board options use 11 native checkboxes and a native range, the playground uses native selects, and the board uses 33 `title=` tooltips (§6.2).

**Recommendation: still worth it, and the plan changes.**
1. **Write the UI guidelines first** (§5). This is a short doc plus an unlisted `/ui/` page that shows every component. Without them, tokens fix today's drift but not tomorrow's.
2. **Don't invent new components. Promote the board's controls** into a shared, token-driven layer that the site and engines adopt. Add custom checkbox, switch, range, dropdown and tooltip so that no system-default UI is left.
3. **Plug the palette (#40) and the icons (#52) in through layers** (§6.1), so that either can change without touching components.
4. **Connect `--bu` to the same scale**, and fix the small board and dark-mode bugs now, because they don't need to wait for tokens.

---

## 2. Numbers, round 1 → round 2

Across all CSS, excluding `syntax.css`, including the inline `<style>` in `_includes/Lightbox.html`:

| Measure | `b989114` (Nov 23) | `d5a6190` (now) |
|---|---:|---:|
| CSS lines | 4,947 | 8,420 |
| Hex literals / distinct / distinct greys | 206 / 82 / 42 | **237 / 86 / 45** |
| `rgb(a)` literals | ~22 | 32 |
| Distinct `font-size` values | 45 | **63** |
| Distinct `z-index` values | 19 | 22 (0 … 100000) |
| Distinct `box-shadow` values | 15 | 23 |
| Distinct media queries | 12 | 16 |
| `[data-theme="dark"]` selectors | 57 | 68 |
| `:focus-visible` rules | 11 | 13 (+2 in aids; **board still 0**) |
| `outline: none` / `0` | 9 | 10 |
| `prefers-reduced-motion` / `prefers-color-scheme` | 0 / 0 | 0 / 0 |

Per file on `main`:

| File | Lines | Hex | var() uses | Own vars | Note |
|---|---:|---:|---:|---:|---|
| `style.css` | 1,975 | 82 | 276 | 43 (+`--text-soft`, `--rule`, `--bracket`) | aids rewrite; difficulty reds now hard-coded `#b01a00` on purpose |
| `matephis-board.css` | 3,541 | 28 | 552 | 7 (`--bu*`, `--chrome-shadow`, `--g`, `--side-tab-shadow`) | 35 distinct font sizes, 15 shadows |
| `matephis-exam.css` (new) | 397 | 2 | 61 | 2 (`--exam-rule`, `--exam-bracket`) | its own `.exam-icon`, `.exam-chip`, overlay at z 2000 |
| `matephis-plot.css`, `-sets`, `-physics`, `-circuit`, `-draw`, `Lightbox.html` | – | – | – | – | **unchanged since round 1** |

Hex in JavaScript:

| Source | Round 1 | Now | New since round 1 |
|---|---:|---:|---|
| plot / sets / physics src | 109 / 10 / 10 | same | – |
| board src | 26 | **80** | `ui/plot-editor.js:12` copies the plot `summer` palette as hex (`#2e4a9e`, `#4ebf62`, …); widget pictures, PDF and SVG export use Tailwind "zinc" greys (`#3f3f46`, `#a1a1aa`, `#27272a`, `#e4e4e7`) and `#1c1c1e`; `ink/surface.js` re-types `#121212` / `#ffffff` / `#B01A00` / `#ff523d` 7× |

The board now carries **four colour sources**:
- the plot palettes (via the engines);
- `ink/palette.js` (10 inks, Tailwind-like);
- the `plot-editor.js` swatch copy;
- the zinc greys used for export.

---

## 3. Where they diverge now

### 3.1 Every control type, side by side

![Specimen, light](main-d5a6190/specimen-light.png)
![Specimen, dark](main-d5a6190/specimen-dark.png)

*All classes rendered on one site page with every stylesheet loaded. The last row is new: board panel controls, exam and aids. A few board classes are styled only inside their tray, so "tray text" and "quick menu" appear less styled here than on the board.*

Three conventions now run side by side for the same roles:

| Role | Site | Engines | Board | Exam |
|---|---|---|---|---|
| Primary action | `.btn`: ink fill, hover **accent fill** | – | `.board-action-primary`: ink fill, hover **breaks** (§3.2) | reuses site `.btn` |
| Secondary action | – | `.matephis-physics-button`: 1 px border, hover accent border | `.board-action-btn`: 1 px border, hover ink border | – |
| Selected tool / toggle | draw: inverted ink | plot: **accent fill**; physics: accent outline | inverted ink | – |
| Tabs | – | physics: accent text + 2 px underline | board underline tabs: accent text + underline (same idea, separate CSS); segmented: accent underline | – |
| Icon button | theme/TOC toggle, 18 px icon | 24 / 32 px, grey fill | `var(--bu)` 40–88 px, transparent | `.exam-icon`, transparent |
| Text input | search: 2 px border, accent on focus | – | field: bg2 fill, **no focus style** | `.exam-name`: 1 px border, **no focus style** |

The board and the physics engine arrived at the same tab and secondary-button looks on their own, in separate CSS. The duplication is happening because nothing shared exists to reuse.

### 3.2 Hover and focus

![Hover and focus on main](main-d5a6190/states-hover-focus.png)

- **New board bug: hovering the primary button blanks its label.** `.board-action-btn:hover:not(:disabled)` (`matephis-board.css:1095`, specificity 0,3,0) sets `color: var(--title)`. That beats `.board-action-primary` (`:1679`, 0,1,0), which has a `--title` background. "Inserisci", "Conferma funzione" and every other primary button turn into a solid block with no text while the mouse is over them. I checked this in the live board, light and dark (rows "board primary").
- **Round-1 board bug, still present:** `.board-tool-btn:hover:not(:disabled)` (`:470`) beats `.board-tool-btn.active` (`:479`). The active tool loses its fill on hover, and on touch hover stays after a tap. It is the same specificity pattern as the bug above. It would not exist if active and hover states came from one shared pattern.
- **Focus:**
  - The board has **0** `:focus-visible` rules across its ~30 control classes (the UA ring only) and 4 × `outline: none`.
  - The new `.exam-name` has `outline: none` with no replacement.
  - **Board colour dots show two marks at once.** `.board-quick-dot` (`matephis-board.css:559`) marks the current colour with an underline (`.active::after`, `:590`) but has no focus style. After a click or Tab, the browser's own ring is drawn around the dot on top of the underline (seen on `main`: an orange `outline: auto` around the dot, with the underline below it). The same happens on `.board-quick-item[data-color-id]` in the quick menu. Fix: the shared focus rule (PR 2) and the swatch component below.
  - Engines keep the 2 px accent outline, aids use an accent label, and everything else shows the browser's blue ring.

### 3.3 Engines inside the board

![Diagrams sheet, 1080p touch](main-d5a6190/board-diagrams-sheet-touch1080--light.png)

*1920×1080 at DPR 1 with touch emulation (`any-pointer: coarse`), the classroom-board case.*

| Control in the same sheet | Size on screen | ≈ on a 75″ 1080p board |
|---|---|---|
| Board rail button | 52 px | 45 mm |
| Board "Inserisci" / "Annulla" | ~40 px high | 34 mm |
| Physics play / replay | 24 px (icon ~16) | 21 mm |
| Physics speed ‹ 1× › | 32 px (coarse) | 28 mm |
| Physics graph tabs | ~24 px high, 0.9 rem | 21 mm |
| Slider thumb (engine) | 10 × 20 px (coarse) | 9 × 17 mm |
| Value text `t = 0.00 s` | ~13 px | 11 mm cap |

The board CSS reaches into engine classes only to switch `pointer-events` on and off (`matephis-board.css:1896-1926`). Nothing scales them.

![Plot widget, dark](main-d5a6190/board-plot-widget--dark.png)
![Board, light](main-d5a6190/board-base--light.png)

*The second plot widget in the dark capture comes from the earlier light-mode run, because the board restores its saved pages.*

### 3.4 Controls, messages and aids in context

![Controls in context](main-d5a6190/controls-in-context.png)
![Messages, circuit, aids](main-d5a6190/messages-circuit-aids.png)

- **Circuit on note pages:** still unreadable in dark mode. Only the board has the fix. *(Parked: out of scope for now.)*
- **Error box:** still `#b00020` in dark mode (2.6 : 1).
- **Aids (new):** consistent in both themes, and built from site variables.
- **Exam panel (new):** reuses the site `.btn` and `.difficulty-tag`, but adds its own icon button, chip, input and overlay z-index.

---

## 4. What is already in place, and what's missing

**Already in place since round 1 (it makes the migration cheaper):**
- `_data/engines.yml` holds every engine's `?v=`. One place to bump, and both `Post.html` and the board's `EngineLoader` read it.
- The board loads engine CSS and JS itself (`ui/engine-loader.js`). A token file only has to be in `Board.html` / `BoardBench.html` and `Post.html`.
- `ui/floating.js` (anchored, clamped trays) and the board's popover rules (`max-height`, scroll, sheets) are the shared popover the round-1 plan asked for. They only need to move.
- The aids rewrite is a working example of a feature styled only through variables.

**Still missing:**
- shared tokens beyond colour and space;
- one scale for touch and board sizes;
- one focus style;
- one set of active / hover / disabled rules;
- one icon registry (plot 16 icons, board 41, several duplicated, plus inline SVG in layouts);
- one colour source for the board.

**Parallel work status:**
- **#40 palette:** no change since Nov 23. H / I still lead, and the user still has to choose.
- **#52 icons:** proposals unchanged since Nov 23.
- **#93 board polish:** asks for `:focus-visible`, bigger touch targets and stacking fixes in the board.
- **#49 phase 3:** plans a shared `_includes/Head.html`, the natural place to load the token file.
- **Obsidian:** `build.mjs` still reads the literal `:root {` and `[data-theme="dark"] {` blocks of `style.css` and doubles 6 engine button classes. It now also mirrors the aids classes.

---

## 5. UI guidelines: what should guide future UI

**Why this comes first.** Tokens and shared classes fix today's drift. They don't stop the next feature from adding a 31st `board-*` class, because nothing written says what a Matephis control looks like or when to use which one. The identity already exists, in the site typography, the aids and the board controls, but nobody has written it down. The control mockups shown in chat during this audit were only sketches: they were drawn with the chat's own styles, not Matephis's, and they are not a proposal. The proposal is to write the rules once, show them on one page, and check every UI PR against them.

There are two artefacts:
- **`docs/ui-guidelines.md`**: the rules (§5.1–5.4). It is short, kept in the repo and reviewed like code.
- **`/ui/`**: an unlisted Jekyll page (`pages/ui.md`, kept out of the sitemap, `noindex`). It renders every shared component in every state, in both themes, at note-page scale and at board scale. It is the living reference and the baseline for `tools/cdp.mjs` before/after captures. `tools/specimen-main.js` from this audit is a throwaway version of it.

### 5.1 Principles

These are taken from what already works on the site, in the aids and in the board, not invented:

1. **Ink and red.** Neutral greys carry the UI. The accent (`--accent`, the Matephis red) marks the one thing that matters right now: focus, a selected tab, the hover of a primary action. Data colours (plot palettes, ink colours) belong to content, never to controls.
2. **Square and flat.** Radius 0 (`--radius: 0` is already the site value), 1 px lines and no gradients. A 2 px line is reserved for "this one": the aids rail and the tab underline. For shadows, see D1.
3. **Content first, quiet controls.** At rest, controls are transparent or outlined. They show themselves on hover, focus or selection. A note page should read as a page, not as an app.
4. **Same role, same look.** A secondary button looks the same on a note page, inside an engine and on the board. Only its size changes. A role that already has a component never gets a new class.
5. **One size unit.** Every control size comes from a token × `--mp-scale`. Touch (`pointer: coarse`) and the board (`--bu`) change the scale, never the design.
6. **No system-default UI.** No native checkbox, radio, select popup, range thumb, `title=` tooltip or browser focus ring is left as the browser draws it. Keep the native element wherever it can be styled (`appearance: none`), because it brings keyboard handling, labels, forms and accessibility for free. Replace it only where it can't be styled: the select popup and the `title` tooltip.
7. **Words where it matters.** Icon-only buttons are for well-known tools (pen, eraser, undo, play). Everything else gets a label, or at least a tooltip that also works on focus and long-press. Copy is in Italian, in sentence case, with imperative verbs as on the board ("Inserisci", "Annulla") and no full stop in labels.
8. **Accessible by default.** A visible `:focus-visible` ring. Contrast of 4.5 : 1 for text and 3 : 1 for control edges, in both themes. State is never shown by colour alone (fill, weight or icon change too). Everything is reachable from the keyboard. `prefers-reduced-motion` is respected.
9. **Motion only when it explains.** The board already disables UI transitions (`matephis-board.css:2`). Keep that: no decorative animation, state feedback in at most ~120 ms, and none under reduced motion.

### 5.2 Foundations

| Foundation | Rule | Token(s) |
|---|---|---|
| Type | Three roles. `--font-title` (Space Grotesk) for headings and panel titles. `--font` (Noto Sans) for text and control labels. `--font-plot` (Space Mono) for values, coordinates and numbers in engines. `--font-code` (Fira Code) for code only. **63 distinct font sizes become a 6-step scale.** | `--mp-text-xs … -xl` |
| Space | 4 px steps | `--mp-space-1 … -8` |
| Colour | UI roles only (layer 2, §6.1); components never name a palette colour | `--mp-surface`, `--mp-ink`, `--mp-line`, `--mp-accent`, `--mp-focus`, status roles |
| Lines | 1 px normal, 2 px selected/rail | `--mp-line-w`, `--mp-line-w-strong` |
| Size | Starts from the board's 40 px base, × scale | `--mp-control`, `--mp-icon`, `--mp-thumb`, `--mp-scale` |
| Layers | One z-index ladder; local layers inside `.board-root` | `--mp-z-*` |
| Elevation | D1 | `--mp-shadow-float` |

**One table of states** that every component follows:

| State | Look | Rule |
|---|---|---|
| Rest | transparent or 1 px outline | – |
| Hover | ink border or `bg2` fill | only inside `@media (hover: hover)`; **never changes the colours of a selected or primary control** |
| Pressed (`:active`) | one step darker than hover | – |
| Selected (`aria-pressed`, `aria-selected`, `:checked`) | D2 | declared **after** hover, so it always wins |
| Focus (`:focus-visible`) | 2 px accent line that **replaces** the control's own border (`outline-offset: -1px` over the 1 px border): one line, no gap. Text fields show it on any focus, since typing needs it. A slider shows it as a red bar thumb, with no box around the track | never `outline: none` without a replacement; **never two lines**: no ring around a border, no ring around a selected frame |
| Disabled | muted text, no hover, `cursor: default` | `:disabled` / `aria-disabled` |
| Error | danger-role border and message | text says what to do |

Specificity rule: base styles go in `:where()`, so state classes always win. This prevents the two board hover bugs in §3.2 by construction.

### 5.3 Component catalogue

Each component gets one entry in the guidelines: when to use it, its anatomy, its states, its accessibility, a do/don't pair, and the class it was promoted from. Most of them exist already, under `board-*`.

| Component | Use for | Not for | Comes from |
|---|---|---|---|
| `mp-btn` | an action with a verb | navigation (use a link) | `board-action-btn`, site `.btn`, engine buttons |
| `mp-btn--primary` | the one main action of a panel (at most one per group) | – | `board-action-primary` |
| `mp-icon-btn` | well-known tools; needs `aria-label` and a tooltip | anything users must read | `board-tool-btn`, engine icon buttons, `.exam-icon` |
| `mp-toggle` | a tool or mode that stays on (`aria-pressed`): pen, grid, snap | saved settings | `board-tool-btn.active` |
| `mp-switch` | a setting that applies at once: dark theme, pen only, HUD | choices in a form submitted later | **new**; replaces the board options checkboxes |
| `mp-checkbox` | picking several items in a list or a form | settings that apply at once | **new**; styled native input |
| `mp-seg` | 2–4 exclusive, short options, all visible | 5 or more options | `board-seg-btn` |
| `mp-select` | 5 or more options, or long labels | 2–4 options | **new**: a custom listbox on `floating.js` |
| `mp-range` | continuous values, with the value shown | a few discrete values | the plot slider styling |
| `mp-stepper` | small exact steps (speed 1×, pen size) | free numbers | `board-stepper` |
| `mp-field` | text and numbers | – | board field, search, `.exam-name` |
| `mp-tabs` | switching views inside one panel | actions | board underline tabs + physics tabs |
| `mp-chip` | tags that can be toggled or removed; set elements | actions | `board-chip`, sets chips, `.exam-chip` |
| `mp-popover` / `mp-sheet` | anchored menus / larger editors | confirmations that block everything | `board-popover` / `-sheet` + `floating.js` |
| `mp-tooltip` | naming icon buttons; shown on hover, focus and long-press | long help (use an aid or a popover) | **new**; replaces `title=` |
| `mp-message` | info, success, warning and error boxes | – | the error box, `.matephis-message` |
| `mp-swatch` | choosing an ink or plot colour | UI state (colours never style controls) | `board-quick-dot`, `plot-editor.js` swatches, `board-fn-swatch`. A square swatch; selected = one 2 px ink frame on the button; focus turns that frame red |

**Sliders** ([`mockup/sliders.html`](mockup/sliders.html); **decided 2026-12-06/07**, ready to build in PR 3b):
- **Look ("Righello").** An upright ink bar thumb on a 2 px track. The fill starts at zero when the range crosses zero. Ticks show when there are 24 steps or fewer. With a coarse pointer and on the board: a taller bar, a thicker track and a value bubble while dragging.
- **Layout is never a choice.** One width measurement inside the component decides it. Short names (`a`, `k`, `θ`) go on one row, with min/max under the track. Long names or a narrow panel stack label and value above the track; min/max go at the track ends in a wide panel, under it in a narrow one (the "mixed" rule).
- **Step buttons ("Nel valore").** Tapping the value opens a small bar under it. With a mouse, pen or keyboard, the value becomes a field at once, with `‹ ›` below. With touch, only `‹ › ⌨` appear, so the on-screen keyboard opens only on request. This is decided per tap, not per device, and the value stays the only copy. Rejected: buttons around the value or the track, a pair on every row, a bar that follows the thumb.
- **The value never leaves the range or changes its decimals.** Every path (drag, keys, `‹ ›`, typing, play) goes through one `set()`, which snaps to the step, clamps to [min, max] and rounds away float noise. The shown value always has the step's decimals (`step 0.01` → `1.20`, never `1.2`).
- **Typing.** The field accepts only what the slider can hold: digits, one separator (a comma becomes a point), at most the step's decimals, a minus only when min < 0, and no more characters than the longest bound. What you type stays as typed, and the thumb previews where it will land. Past min or max the text turns danger red and the thumb waits at the end. Enter or a click outside commits the snapped, clamped value. Esc restores the value from before editing. ↑/↓ step while typing.
- **Nothing moves while editing.** The value and its field share one box: the same width (the longest bound + padding), height, padding and 1 px border (transparent at rest, ink while typing, red on focus). Opening the field never resizes the row, the track or the panel. The `‹ ›` bar floats and takes no space.

**Choosing a control:**
- **On/off:** applies at once → switch. Picked in a list or a form → checkbox. A tool or mode in a toolbar → toggle button.
- **One of many:** up to 4 short options → segmented. More, or long labels → dropdown. In a rail → a group of toggle buttons.
- **A number:** continuous → range with a readout. Small exact steps → stepper. Anything else → field.

### 5.4 Process

1. **Check the catalogue.** If a component covers the need, use it and set its size through the scale. Don't add a class.
2. **If none fits,** open an issue labelled `ui` with the need, a sketch or screenshot, and why the existing components don't fit.
3. **Once agreed,** add the component to `matephis-ui.css`, write its catalogue entry and add it to `/ui/`, all in the PR of its first use.
4. **PR checklist** (for the PR template, on any PR that touches UI):
   - [ ] No hex, `rgb()` or px outside the token file, except 1 px lines.
   - [ ] Uses `mp-*` components, or adds one through steps 2–3.
   - [ ] Every state from §5.2: hover only inside `(hover: hover)`, selected beats hover, focus visible, disabled.
   - [ ] No double borders: focus replaces the border, a selected frame is one line, nothing is ringed twice.
   - [ ] Checked in light and dark.
   - [ ] Checked on a note page, with a coarse pointer, and on the board at 1920×1080 with touch and the largest UI size.
   - [ ] Keyboard path and accessible name.
   - [ ] If `style.css` variables or engine button classes changed: Obsidian plugin note (#45).
   - [ ] `/ui/` and board captures, before and after.
5. **Who decides.** You own the principles and the open decisions in §5.5. Sessions may add a component only through steps 2–3.

### 5.5 Decisions

D1–D4 were tested in the option tester ([`mockup/ui-options.html`](mockup/ui-options.html)) with the palette-rework colours, and **accepted as suggested on 2026-12-06**.

| # | Decision | Options | Status |
|---|---|---|---|
| D1 | Shadows | none anywhere / only on floating layers (popovers, sheets, board chrome) | **Decided: only on floating layers**, one token (`--mp-shadow-float`) |
| D2 | Selected state | inverted ink (board, draw) / accent fill (plot) / accent outline (physics) / red tint | **Decided: inverted ink** for toggles, segmented options, chips, switches and checkboxes. Tabs use the accent underline. The accent stays reserved for focus and primary hover |
| D3 | Round shapes | radius 0 everywhere / circles allowed for dots, slider thumbs and switch knobs (`50%` is used 9× today) | **Decided: radius 0 everywhere, colour swatches included** (revised 2026-12-07; earlier round dots were dropped). Slider thumbs are upright bars (a round thumb is 18 px wide and covers ticks and the exact position) |
| D4 | Switch shape | square track and knob / pill | **Decided: square** |
| D5 | Palette (#40) and icon set (#52) | decided in those issues | Palette decided in the palette session (2026-12-06: slightly cool greys; red, lake, pine, sunrise, lavender; status = names). Icons still open in #52 |
| D6 | Where the guidelines live | `docs/ui-guidelines.md` + `/ui/` / a README section / a wiki | **Decided: doc + unlisted `/ui/` page**, so the page doubles as the visual baseline |

---

## 6. Plan

### 6.1 How the palette (#40) and the icons (#52) plug in

**Colour in three layers:**

| Layer | Holds | Owner | File |
|---|---|---|---|
| 1. Palette | named raw colours for both themes, and the data palettes | **#40** | `palette.json` → generated `matephis-palette.css` + a JS module (as in the palette session's `palette-audit.html`) |
| 2. UI roles | `--mp-surface`, `--mp-ink`, `--mp-line`, `--mp-accent`, `--mp-focus`, `--mp-danger`, … made only of `var()` of layer 1; no hex | #53 | `matephis-tokens.css` |
| 3. Components | read only layer 2 | #53 | `matephis-ui.css`, engine CSS |

- **A palette change touches layer 1, and at most the role mapping in layer 2. It never touches a component.** So #40 can keep going now. Whatever palette you choose only has to export the names that layer 2 maps.
- **Canvas and SVG drawing** (board ink, plot, widget pictures, exports) read colours at runtime through the generated JS module or `getComputedStyle`, not hex copies. That removes `PLOT_SWATCHES` (`ui/plot-editor.js:12`), the zinc export greys and the 7 re-typed colours in `ink/surface.js`.
- **Order:** neither blocks the other. If #40 lands before PR 1, PR 1 maps the roles onto the new names. If it lands after, it replaces layer 1 and only the mapping is checked.

**Icons through one registry:**
- `assets/js/matephis-ui/icons/` exports `icon(name)`, which returns inline SVG with `stroke="currentColor"`. Its size comes from `--mp-icon` and its stroke width from `--mp-icon-stroke`. Components never embed SVG themselves.
- Names describe meaning (`play`, `undo`, `eraser`), not shape.
- The first step is a list mapping the 41 board icons, the 16 plot icons and the icons inlined in layouts to one set of names. Duplicates are dropped there.
- **#52 then only swaps the SVG files and picks the stroke width.** No component changes. #52 can design in parallel. The swap lands after PR 7.

### 6.2 Replacing system-default controls

![Board options, light](main-d5a6190/board-options--light.png)
![Playground selects](main-d5a6190/playground-select--light.png)

Native controls still on `main`:

| Where | Native element | Today | Becomes |
|---|---|---|---|
| Board options (`ui/options.js:84-177`) | 11 checkboxes, 1 range | browser look, tinted with `accent-color` (`matephis-board.css:986`, `:1007`) | `mp-switch` (they apply at once), `mp-range` |
| Board exercise menu (`ui/future-menus.js:968`) | 1 checkbox ("hide solutions") | browser look | `mp-switch` |
| Playground (`pages/playground.md:15-16`) | 2 `<select>` | browser look and popup | `mp-select` |
| Plot sliders (`plot-src/ui/slider-manager.js:256`), physics clock (`physics-src/core/clock.js:57`) | range | already styled in engine CSS | `mp-range` (same look, on tokens and scale) |
| Board UI | 33 `title=` tooltips | browser tooltip, mouse only | `mp-tooltip` |
| Most controls | focus | browser blue ring | the shared focus ring (PR 2) |

**How to build them:**
- **Checkbox, switch and range:** keep the `<input>` and restyle it with `appearance: none`. `options.js` keeps its `data-opt` logic. The switch is `<input type="checkbox" role="switch">`.
- **Toggle button:** `<button aria-pressed>`. A group uses roving `tabindex` and the arrow keys.
- **Dropdown:** a `<button aria-haspopup="listbox">` with a listbox placed by `floating.js`. It supports arrow keys, type-ahead, Esc, and closing on an outside tap. `select.js` upgrades `<select class="mp-select">` and keeps the native `<select>` hidden as the value holder, so code that reads `.value` or listens to `change` keeps working.
- **Tooltip:** one delegated module. It shows after ~500 ms of hover, on keyboard focus, and on a ~500 ms long-press on touch. Its text comes from `data-tip`, falling back to `aria-label`. There is no `title`.

### 6.3 Token file (unchanged in substance from round 1)

`assets/css/matephis-tokens.css` is layer 2. It holds `--mp-*` roles for:
- surfaces, ink, lines, accent, focus and status (success, warning, danger);
- plot chrome (axis, text, halo);
- `--mp-data-*` and `--mp-role-*`, mapped from the palette layer;
- the type scale, 4 px spacing, radius and the shadow token (D1);
- `--mp-control` / `--mp-icon` / `--mp-icon-stroke` / `--mp-thumb` × `--mp-scale`;
- one z-index ladder, motion with reduced-motion, and a focus ring.

Changes from round 1:
- **Absorb the newer site and board variables:** `--text-soft`, `--rule`, `--bu`, `--chrome-shadow`, `--side-tab-shadow`.
- **One scale:** on the board, `--mp-scale: calc(var(--bu) / 40px)`, so engines inside the board grow with the rail. Outside the board it stays 1 (1.25 with a coarse pointer, as today).
- **Add a version entry to `_data/engines.yml`** (`tokens: { css: "1.0" }`), so the token file is bumped like the engines.
- **Load it** in `Post.html`, `Board.html` and `BoardBench.html`, or once in `_includes/Head.html` if #49 lands first.
- **Board z-index:** the ladder becomes local layers inside `.board-root`. That fixes the trapped widget chrome in #93.

### 6.4 PR sequence

Each PR references #53. Engine and board PRs rebuild bundles, so they merge one at a time, with `?v=` bumped in `engines.yml`.

| # | PR | Scope | Notes / ordering |
|---|---|---|---|
| **0** | **UI guidelines + `/ui/` page** | `docs/ui-guidelines.md` (§5), `pages/ui.md` (unlisted) showing today's controls; PR template checklist; no CSS changes | **First.** Records D1–D6 and gives every later PR its checklist and its baseline captures |
| **A** | **Board hover/active fix** | `matephis-board.css` only: hover inside `@media (hover: hover)`, and active/primary declared after hover | Fixes the blank "Inserisci" and the tool losing its fill. Can go into #93's PR |
| C | Error box + difficulty tags in dark mode | `matephis-plot.css`, `style.css` | Independent |
| **1** | **Token file (layer 2) + aliases** | New `matephis-tokens.css`; `style.css` variables alias to it (keeping the `:root` and dark blocks for Obsidian); loaded in the 3 layouts; `engines.yml` entry; dark `--border` contrast fixed | Before the next board UI work. Maps onto #40's names if #40 is in by then |
| 2 | Focus ring + reduced motion | One `:focus-visible` rule for `.mp-*`, `.matephis-*`, `.board-root`, `.exam-*` (a 2 px red line over the border, no gap); replaces the 10 `outline: none` and removes the board colour dots' ring-plus-underline | Covers #93's focus item and part of #33–#35 |
| **3a** | **Promote the board controls** | New `matephis-ui.css`: `mp-btn`, `mp-icon-btn`, `mp-toggle`, `mp-tabs`, `mp-seg`, `mp-stepper`, `mp-chip`, `mp-field`, `mp-popover`, `mp-sheet`; board classes compose them; `floating.js` → `assets/js/matephis-ui/` | Visually a no-op; board class names stay as aliases |
| 3b | Custom checkbox, switch, range, tooltip | `mp-checkbox`, `mp-switch`, `mp-range`, `mp-tooltip` (+ `tooltip.js`); applied to the board options and the exercise menu | First visible change of native UI |
| 3c | Custom dropdown | `mp-select` + `select.js`; applied to the playground | Needs 3a (`floating.js`) |
| **4** | **Plot engine on tokens and the shared controls** | `matephis-plot.css` + `ui/theme.js` (reads `--mp-*`, removes `#181818` / `#e2e8f0` / `#666`); toolbar, play and slider use `mp-*` and `--mp-scale` | **Fixes the engine-in-board scale (§3.3)** |
| 5 | Physics on tokens | Speed, tabs, buttons → `mp-*`; `#7c3aed` → role | After 4 |
| 6 | Sets on tokens | Chips → `mp-chip` with status roles | After 5 |
| 7 | **One icon registry** | `assets/js/matephis-ui/icons/` used by plot, physics, board, exam and layouts; duplicates dropped | **#52's swap lands on this** |
| 8 | **One colour source for the board** | `plot-editor.js` swatches, `ink/palette.js`, widget pictures and exports read the palette module / `--mp-*` | **#40's JS side lands on this** |
| 9 | Site and leftovers | `.btn` and exam → `mp-btn`; search and exam input → `mp-field`; one lightbox; draw toolbar → `mp-icon-btn` (or via #49's port to the board ink) | Low priority |

**Parked:** the circuit engine (its dark mode on note pages, issue 2 below), as you asked. When it comes back, it follows the same pattern as PR 5.

**Implementation plan:** the lanes (UI, palette, icons), gates and sessions are in [`ui-implementation-plan.md`](implementation-plan.md).

**First steps, in order:**
1. **PR 0.** D1–D6 are settled; `/ui/` can start from the option tester.
2. **PR A.** A visible board bug, a few lines of CSS.
3. **PR 1**, then **PR 3a**, before #93 and further board UI add more `board-*` classes.

### 6.5 Risks, and why the board can regress

**Why the board is the risky part:**
- **Size.** 3,541 lines, about 30 control classes and 42 % of all CSS. Most unification changes touch it.
- **The cascade order matters.** States win today because of source order and `:not()` chains, and the two hover bugs in §3.2 show how fragile that is. Moving a rule into a shared file changes its order relative to the board's rules, and a selected state can quietly lose.
- **Its JavaScript uses the class names.** The board source has 36 `classList` / `querySelector` calls on `board-*` classes. Renaming a class breaks behaviour, not only looks. That is why classes become aliases and are never renamed until the JS moves.
- **Colours outside CSS.** Canvas ink, widget pictures (`ui/widget-pictures.js`) and PDF/SVG export hard-code hex. A token change updates the screen but leaves exports in the old colours, until PR 8.
- **Engines load on demand.** The token file must load before engine CSS in the board's loader. In the wrong order, widgets are unstyled only on the board.
- **Scale.** `--bu` runs from 40 to 88 px. A component checked at 40 px can overflow a tray at 88 px.
- **No automated visual tests.** Touch and the smartboard are tested by hand, and the board is used live in class, so students see a regression first.

**Mitigations:**
- Aliases first; PR 3a is visually a no-op.
- One board PR at a time.
- Captures of `/ui/` and the board with `tools/cdp.mjs`, before and after: 1280×800, 1920×1080 with touch, dark mode, and the largest UI size.
- A smartboard check before merging any board PR.
- Remove hex from the JS only after the colour source exists (PR 8).

**Other risks:**
- **Engine sizes on note pages.** `--mp-scale` stays 1 outside the board, and 1.25 with a coarse pointer, as today. Only widgets inside the board get bigger.
- **Obsidian plugin.** It needs the `:root {` / `[data-theme="dark"] {` blocks (PR 1 keeps them). When engines adopt `mp-*`, update its button list to `mp-btn` / `mp-icon-btn` and map `--mp-*` to Obsidian variables. Custom controls (3b, 3c) must also work under `.theme-dark`. Each of these is a manual rebuild in the separate repo (#45).
- **Caching.** Every touched asset gets its version bumped in `engines.yml`.

---

## 7. Proposed issues (not created)

New:
1. **UI guidelines and the `/ui/` reference page.** `docs/ui-guidelines.md` (principles, foundations, states, catalogue, process) and an unlisted specimen page; decides D1–D6. *Docs; first step of #53.*
2. **Board: hovering a primary button hides its label.** `.board-action-btn:hover:not(:disabled)` sets `color: var(--title)` over `.board-action-primary`'s `--title` fill (`matephis-board.css:1095` vs `:1679`). It affects "Inserisci", "Conferma funzione" and the other primary buttons, in both themes. *Bug, board; fits #93.*
3. **Replace native controls with custom ones.** Board options (11 checkboxes, 1 range), the exercise menu checkbox, the playground selects and the 33 `title=` tooltips → `mp-switch`, `mp-range`, `mp-select`, `mp-tooltip` (§6.2). *UI; PRs 3b and 3c.*
4. **Board copies the plot palette as hex.** `ui/plot-editor.js:12` `PLOT_SWATCHES` will drift when #40 changes the palette. *Belongs to #40; PR 8.*
5. **Engines inside the board don't scale with `--bu`.** Play, speed, tabs and sliders are 24–32 px next to 52–88 px board controls. *Board / engines; solved by PR 4.*

Parked:
- **Circuit dark mode fixed only on the board** (`matephis-board.css:1935-1960`). Not now, as you asked.

Still open from round 1, with nothing changed on `main`:
6. The error box is unreadable in dark mode.
7. Difficulty tags are not adapted to dark mode, and their tooltip only works on hover.
8. The engines' `#181818` halo doesn't match the `#121212` page.
9. Board hover overrides the active tool.
10. Most controls have no designed focus style (now also the board's ~30 classes and `.exam-name`).
11. There are two lightboxes.
12. The board ink palette is a separate palette.

---

## 8. Files

- `main-d5a6190/`:
  - specimen (light, dark), hover/focus sheet, controls in context, messages / circuit / aids;
  - board captures: base, Diagrams sheet (light, dark, touch 1080p), plot widget;
  - native controls: board options (light, dark), playground select.
- `mockup/`: the option tester (`ui-options.html`: components, D1–D4) and the slider options (`sliders.html`: four proposals plus a builder). Shared `mp-mockup.css` / `mp-mockup.js`; open through a local server so the site fonts load.
- `tools/`:
  - `inv.py`: value inventory;
  - `cdp.mjs`: headless Chrome capture, now with `dpr` and `touch` options;
  - `specimen.js` (round 1) and `specimen-main.js` (round 2);
  - `sheets.py` / `sheets-main.py`;
  - `board-diag.js` / `board-plot.js` / `board-opts.js`: board set-up steps.
