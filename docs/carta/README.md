# La carta

A map of the site drawn as a hiking map, and a small piece of it in every page. Prototype, on top of the
redesign prototype v5. Nothing here is used by the live site yet.

## What the drawing means

| On the map | In the site |
| --- | --- |
| Summit | a page of exercises |
| Contour line | a grade, in pale ink: black up to EE/F, red from F. From far away only T, EE, F and AD |
| Area inside the line of a grade | how many exercises have that grade or more. A wide foot is a long page, a tall top a hard one |
| Group of summits | a topic |
| Mark on low ground | theory, activity, questions, mock test |
| Solid trail | the order of study between topics |
| Thin dashed trail | from the start of a topic to one of its pages |
| Winding trail | the exercises of a page from the easiest to the hardest. The more they are, the longer it is; it turns red where it crosses the line of F |
| Straight line on square pylons | a cableway: an idea that two distant topics share and that no trail shows. Chosen by hand in `luoghi.json`, with the sentence that says why. Few, or it means nothing |
| Full line on a winding trail | exercises you have marked as done, from the foot. The rest is dashed. A filled summit is a page with all of them done |
| Red ring with a red label | you. **Sei qui** is the page you come from, **Riprendi** the exercise you stopped at. The first time, **Si parte da qui** |
| Crosses | every two hundred units and without end, past the drawn land too. They give the eye a still ground while you drag |
| Line of dashes and dots | the border between Matematica and Fisica |

Three levels, and only one is loud. The ground (contour lines, crosses) is the same ink made pale. The trails are full
ink and always there: they are what the map is about. Solid red is kept for you and for what you select.

Names have no outline, no background and no gap in the lines behind them: each one has a place that is already free.
The place is chosen once, when the map opens (`settle` in `carta.js`), by trying every zoom: it is the side of the mark
that stays clear of trails, marks and other names from the farthest. **A name then never changes side.** Zooming in
only brings more names; a page that finds its place free late shows late. Under a name stands how many exercises the
page has, or what the page is. Where you are, neither.

The map explains itself: no captions.

The map stands in a frame, the thin pale line of the site's dividers, with the scale as its bottom strip and the open topic as its side. The
small map has the same frame. The opening view keeps room for the outermost names, so that the frame cuts none on a desktop.

The scale under the map has the letters and the colours of the difficulty tags of the site, each colour as a line; the one you
choose becomes the whole tag. It is also a control: slide along it and the ground of that grade fills, with the number of
exercises on each summit. The names of the topics that have none step back. Pressing a summit then opens the page at the first exercise of that grade.

Zooming in brings the detail: all the lines, the marks on low ground with their trails, names. Nothing fades with time,
only with the zoom.

**Only what is drawn answers to a press.** A mountain is what its lowest line holds, a mark that a grade or a route
hides cannot be pressed, and the ground does nothing. The small map opens the whole one from its own button,
and there an X in the bar goes back to the page, where you were reading. Opened from the home there is no X.

Nothing is said by hovering alone. With a finger: a topic opens with its trails and links; a mark without its name says
it at the first touch and opens at the second, as on the small map; on the scale and on the altimetry you slide.

The panel of a topic has its altimetry, one page after the other in the order of study: pale, and full under the
exercises you have done. Point at a bar and a red dot stands on that point of the trail, with the grade and the page.
Below, the way that leads there (Equazioni → Disequazioni, Geometria analitica → **Funzioni**) and where you can go from
there. **Percorso** draws that way on the map, with the altimetry of all its topics, and the rest steps back.

The small map stands at the end of a page, after the pages of the same topic. It names the page you are on and the related ones, always inside its border. A name that finds
no room is left out and its mark says it below when you point at it. The line under it is the next page in the order of study.

## How it is made

- `luoghi.json`: where each topic stands, the order of study and the cableways. **The only thing to edit by hand.** A new page finds
  its place by itself; a new topic needs its position and at least one route here, or the build stops and says which one is missing.
- `sito.mjs`: reads topics, pages, grades and text links.
- `terreno.mjs`: summits, contour lines, trails, border. Same input, same map. No dependencies.
- `carta.mjs`: writes `carta.html`, `carta-dati.js` and the small map inside every page.
- `carta.js`, `carta-vista.js`, `carta.css`: what the browser gets.

```sh
node docs/carta/carta.mjs <a clean copy of the v5 prototype>
```

All the geometry is computed in the build. The small map is an SVG already in the page: no request, no library, and it
works without JavaScript. The full map is an SVG too, with real links over it: one
drawing language, and the colours come from the style sheet. Moving changes one `transform`, and nothing runs while nothing moves. It was a canvas:
in the same test (phone screen, processor slowed four times, drawing without a graphics card) a zoom went from 67 to 26 ms
per frame and a drag from 75 to 19.

The map grows without being drawn again. Measured on the prototype: a new topic moves none of the 61 pages already
there, a new page of 40 exercises moves only the small marks of its own topic, and when a page goes from 16 to 120
exercises its neighbours make room (17 pages move). The build takes about a second and a half.

## To move it into the site

1. `sito.mjs` reads the home of the prototype. In the site it should read the front matter of `_notes`, from the same
   place the new home takes it.
2. `carta.mjs` rewrites finished pages. In the site the small map is an include in the layout of a note, inside `.rel`,
   and the script goes with the others in `tools/build/`.
3. `_plugins/notes_graph_generator.rb` writes `/assets/notes-graph.json` for every page; the map does not need it.
4. In `v5.js` the block of the home must run only where there is a `.hero`: the build makes that one change.
