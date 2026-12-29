# La carta

A map of the site drawn as a hiking map, and a small piece of it beside every page. Prototype, on top of the
redesign prototype v5. Nothing here is used by the live site yet.

## What the drawing means

| On the map | In the site |
| --- | --- |
| Summit | a page of exercises |
| Contour line | a grade: black up to EE/F, red from F. From far away only T, EE, F and AD |
| Area inside the line of a grade | how many exercises have that grade or more. A wide foot is a long page, a tall top a hard one |
| Group of summits | a topic |
| Mark on low ground | theory, activity, questions, mock test |
| Solid trail | the order of study between topics |
| Thin dashed trail | from the start of a topic to one of its pages |
| Winding trail | the exercises of a page from the easiest to the hardest. The more they are, the longer it is; it turns red where it crosses the line of F |
| Straight line with ticks | two pages of different topics that link to each other in the text. Always there as a thin line; thicker and with ticks when you point at one of them or at its topic, or open it. Not drawn where a trail joins the two topics already |
| Full line on a winding trail | exercises you have marked as done, from the foot. The rest is dashed. A filled summit is a page with all of them done |
| Red ring | the page you come from |
| Line of dashes and dots | the border between Matematica and Fisica |

Black, red and the page: **no grey**, and nothing is made paler. What matters less is a thinner line, or is not drawn.
The map explains itself: no captions. On a dark page the lines are thinner and every other contour line is left out,
because light lines look heavier.

The scale under the map is also a control: slide along it and the ground of that grade fills, with the number of
exercises on each summit. The names of the topics that have none step back. Pressing a summit then opens the page at the first exercise of that grade.

Zooming in brings the detail: all the lines, the trails to the pages, low ground marks, names. Nothing fades with time,
only with the zoom. Pointing at a topic from far away shows its trails before you open it.

**Only what is drawn answers to a press.** A mountain is what its lowest line holds, a mark that a grade or a route
hides cannot be pressed, and the ground does nothing. The small map opens the whole one from its own button.

Nothing is said by hovering alone. With a finger: a topic opens with its trails and links; a mark without its name says
it at the first touch and opens at the second, as on the small map; on the scale and on the altimetry you slide.

The panel of a topic has its altimetry, one page after the other in the order of study: a line, full under the
exercises you have done. Point at a bar and a
red dot stands on that point of the trail, with the grade and the page. **Dall'inizio** shows the whole way from where
the study starts: the altimetry of every stage, and on the map the rest is only an outline.

## How it is made

- `luoghi.json`: where each topic stands and the order of study. **The only thing to edit by hand.** A new page finds
  its place by itself; a new topic needs one line here, or the build stops and says which one is missing.
- `sito.mjs`: reads topics, pages, grades and text links.
- `terreno.mjs`: summits, contour lines, trails, border. Same input, same map. No dependencies.
- `carta.mjs`: writes `carta.html`, `carta-dati.js` and the small map inside every page.
- `carta.js`, `carta-vista.js`, `carta.css`: what the browser gets.

```sh
node docs/carta/carta.mjs <a clean copy of the v5 prototype>
```

All the geometry is computed in the build. The small map is an SVG already in the page: no request, no library, and it
works without JavaScript. The full map is a canvas with real links over it, redrawn only when something moves.

## To move it into the site

1. `sito.mjs` reads the home of the prototype. In the site it should read the front matter of `_notes`, from the same
   place the new home takes it.
2. `carta.mjs` rewrites finished pages. In the site the small map is an include in the layout of a note, inside `.rel`,
   and the script goes with the others in `tools/build/`.
3. `_plugins/notes_graph_generator.rb` writes `/assets/notes-graph.json` for every page; the map does not need it.
4. In `v5.js` the block of the home must run only where there is a `.hero`: the build makes that one change.
