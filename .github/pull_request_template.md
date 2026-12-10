## What and why

<!-- One or two sentences. Link the issue: "Fixes #n". -->

## UI checklist

<!-- For any PR that touches UI (site, engines, board). Delete this section otherwise.
     Rules: docs/ui-guidelines.md · reference page: /ui/ -->

- [ ] Uses the catalogue (§4) or adds a component through §6; no new one-off class
- [ ] No hex, `rgb()` or px outside the token file, except 1 px lines
- [ ] Every state (§3): hover only inside `(hover: hover)`, selected beats hover, focus visible, disabled
- [ ] No double borders: focus replaces the border, a selected frame is one line, nothing is ringed twice
- [ ] Moves code **or** changes looks, not both
- [ ] Checked in light and dark
- [ ] Checked on a note page, with a coarse pointer, and on the board at 1920×1080 with touch and the largest UI size
- [ ] Keyboard path and accessible names
- [ ] `/ui/` and board captures, before and after (attached to the PR, not committed)
- [ ] Board PR: smartboard check; `?v=` bumped in `_data/engines.yml`
- [ ] `style.css` variables or engine button classes changed: Obsidian plugin note (#45)
