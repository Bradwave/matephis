# Implementation plan: new UI (#53) and palette (#40), with icons (#52)

Draft, 2026-12-07. It builds on [`audit.md`](audit.md): guidelines in §5, decisions D1–D6 in §5.5, PR list in §6.4 and risks in §6.5. The mockups are the reference for every visible change:
- [`mockup/ui-options.html`](mockup/ui-options.html): components and states;
- [`mockup/sliders.html`](mockup/sliders.html): the slider.

Adopted 2026-12-07; issues #95–#105 and #93 (order in the comment on #53). The guidelines are in [`docs/ui-guidelines.md`](../ui-guidelines.md).

## 1. Rules for the whole programme

1. **A PR either moves code or changes looks, never both.** Each of tokens, aliases and promoting the board controls lands first as a visual no-op, checked by before/after captures. The look changes (new palette, new controls, new icons) come in their own PRs, so a regression always points to one cause.
2. **One writer per hot file.**
   - `style.css`, `matephis-board.css` and the board source change in one PR at a time.
   - Board and engine PRs merge one at a time on current `main`, with `?v=` bumped in `_data/engines.yml` (the existing merge routine).
3. **The palette changes only layer 1. Components read only layer 2** (`--mp-*`). The palette can then move on its own, and the UI never names a colour.
4. **Every UI PR passes the §5.4 checklist:**
   - light and dark;
   - a coarse pointer;
   - the board at 1920×1080 with touch and the largest UI size;
   - the keyboard path;
   - no double borders;
   - captures of `/ui/` and the board, before and after;
   - a note for the Obsidian plugin if `style.css` variables or engine button classes change.
5. **Board PRs get a smartboard check before merge.** The board is used live in class.

## 2. Lanes and order

Three lanes run in parallel. They meet only at the marked gates.

```
UI lane       PR0 ─► PR1 tokens ─► PR2 focus ─► PR3a promote ─► PR3b controls+slider ─► PR3c dropdown ─► PR4 plot ─► PR5 physics ─► PR6 sets ─► PR9 site
                          │                         │                                          │
Palette lane  L1 palette ─┘──► P-switch (needs PR1) │                                          └─► P-data (engine data colours, with PR4–6)
                                                    └─► PR8 board colour source (needs PR3a + L1)
Icon lane     #52 design (now) ─────────────────────► PR7 registry (needs PR3a) ─► I-swap (#52 SVGs)
Fixes         PR A board hover/active, PR C error box: any time (A fits #93)
```

### Step by step

| Order | PR | What | Visible? | Needs | Lane / session |
|---|---|---|---|---|---|
| 1 | **PR 0** guidelines + `/ui/` | `docs/ui-guidelines.md` from audit §5; unlisted `pages/ui.md` built from the option tester (today's classes at first); PR-template checklist | no (new page only) | – | UI |
| 1 | **L1** palette layer 1 | `palette.json` → generated `matephis-palette.css` + JS module (both themes, slightly cool greys, red / lake / pine / sunrise / lavender with `-deep -soft -tint -wash`, status names, data palettes, `--diff-*`). **Loaded but unused.** | no | – | palette-rework |
| 1 | **PR A** | board hover inside `(hover: hover)`; active and primary after hover | bug fix | – | board |
| 2 | **PR 1** tokens | `matephis-tokens.css` (`--mp-*`) mapped to **today's** values; `style.css` variables alias to it (keep the `:root` / dark blocks for Obsidian); loaded in the 3 layouts; `engines.yml` entry | no | PR 0 | UI |
| 3 | **P-switch** | layer 2 maps onto L1: greys, accent, lake, status, difficulty chips, code colours. **This is the day the site changes colour.** | **yes** | PR 1, L1 | palette-rework |
| 3 | **PR 2** focus | one `:focus-visible` rule: a 2 px red line over the border, no gap; replaces the 10 `outline: none` | yes (small) | PR 1 | UI |
| 4 | **PR 3a** promote | `matephis-ui.css` with `mp-btn`, `-icon-btn`, `-toggle`, `-tabs`, `-seg`, `-stepper`, `-chip`, `-field`, `-popover`, `-sheet`; board classes compose them as aliases; `floating.js` → `assets/js/matephis-ui/` | no | PR 2 | UI (board) |
| 5 | **PR 3b** controls + slider | `mp-checkbox`, `mp-switch`, `mp-swatch` (square), `mp-tooltip`, and the **new slider** `mp-slider` (§3); applied to board options and the exercise menu | **yes** | PR 3a | UI (board) |
| 6 | **PR 3c** dropdown | `mp-select` + `select.js`; playground | yes | PR 3a | UI |
| 6 | **PR 7** icon registry | `icon(name)` used by plot, physics, board, exam and layouts; duplicates dropped; **same SVGs as today** | no | PR 3a | icon-rework |
| 6 | **PR 8** board colour source | `plot-editor.js` swatches, `ink/palette.js`, widget pictures and exports read the palette module; pens = site colours | **yes** (pens) | PR 3a, L1 | palette-rework (board) |
| 7 | **PR 4** plot | `matephis-plot.css` + `theme.js` on `--mp-*`; toolbar and play on `mp-*`; **slider-manager → `mp-slider`**; scales with `--mp-scale` in the board | yes | PR 3b | UI (engines) |
| 7 | **P-data** | note colour names (`red`, `blue`, …) and physics/sets defaults map to the new data palette | **yes** | P-switch, PR 4 | palette-rework |
| 8 | PR 5, PR 6 | physics, then sets, on tokens and `mp-*` | yes (small) | PR 4 | UI (engines) |
| 9 | **I-swap** | #52 replaces the SVG files and sets the stroke width | **yes** | PR 7 | icon-rework |
| 10 | PR 9, PR C | site leftovers (`.btn`, exam, search, one lightbox); error box and dark-mode tags | small | – | UI |
| after each of P-switch, 3b, 4 | Obsidian | `build.mjs` and the button list follow the tokens; manual rebuild | – | – | obsidian-plugin |

**What the user sees, in order:**
1. A board bug fixed (A).
2. The new palette (P-switch).
3. The new focus ring (PR 2).
4. New board options with the new slider (3b).
5. The dropdown (3c).
6. Board pens in site colours (8).
7. Plot widgets (4, P-data).
8. The new icons (I-swap).

Each of these is a separate PR that can be reverted on its own.

## 3. The new slider (`mp-slider`, PR 3b, reused in PR 4)

The spec is audit §5.3 "Sliders", and the behaviour reference is the mockup's Righello and Lavagna cards. It must hold these points:
- **`set()` is the only way to change the value.** Drag, keys, `‹ ›`, typing and play all go through it. It snaps to the step, clamps to [min, max] and rounds to the step's decimals.
- **The display always has the step's decimals.**
- **The field accepts only what the slider can hold:**
  - digits;
  - one separator, with a comma turned into a point;
  - at most the step's decimals;
  - a minus only if min < 0;
  - no more characters than the longest bound.
- **Typing keeps the text as typed and previews it on the thumb.** Out of range, the text turns red and the thumb waits at the end. Enter commits the clamped value, Esc restores the old one, and ↑/↓ step.
- **The value and the field share one fixed box.** Opening the field never resizes the row, the track or the panel.
- **Layout and min/max placement come from one measurement**, re-checked by a `ResizeObserver`.
- **Step buttons follow "Nel valore"**, decided per tap from `pointerType`.
- **Keep the native `<input type="range">`** for keyboard and screen readers, with `aria-valuetext` in the formatted value.
- **Unit tests** (vitest is already set up) cover snapping, clamping, decimals, input cleaning and the commit/Esc paths.

## 4. Issues to open before work starts (proposed, not created)

- **#53 children:**
  - PR 0 guidelines;
  - PR 1 tokens;
  - PR 2 focus;
  - PR 3a/3b/3c controls (3b names the slider spec);
  - the board hover bug (audit §7 issue 2).
- **#40 children:**
  - L1 palette files;
  - P-switch;
  - P-data;
  - PR 8 board colour source.
- **#52 child:** PR 7 registry; the swap stays on #52 itself.
- The rest of audit §7 as listed there.

## 5. Coordination

- **One coordinator** keeps the order above, opens the issues, starts one session per PR (each in its own worktree with a short brief) and runs the merge routine. The coordinator lets two sessions touch `style.css` or `matephis-board.css` at the same time only if their PRs are rebased one after the other.
- **Sessions that already hold context:**
  - **palette-rework** (L1, P-switch, P-data, PR 8);
  - **icon-rework** (#52 design, PR 7, I-swap);
  - **obsidian-plugin** (the syncs);
  - **this session** (the guidelines, the mockups, and reviews of UI PRs against §5).
- **Start now, in parallel:** PR 0, L1 and PR A. None of them touch the same files.
