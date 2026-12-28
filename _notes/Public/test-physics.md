---
title: Matephis Physics System
feed: hide
tags:
  - test
code: true
---

Questa pagina serve come test e documentazione per il sistema di diagrammi di fisica generati via codice (JSON). Tutti i diagrammi sono renderizzati da `matephis-physics.js`. Per provare una configurazione mentre la scrivi usa il [playground](/playground/).

Gli esempi su dinamica, energia, corpo rigido e orbite sono nella pagina [Forze, energia, rotazioni, orbite](/notes/test-physics-dinamica).

**Stato: fase 5 completa (viste e sistemi di riferimento).** Oltre alle fondamenta (finestra in metri, griglia e assi, parametri con slider, gradi e radianti) sono disponibili ambiente, corpi, collegamenti, vettori, riferimenti, scomposizioni, angoli e quote, posizionati gli uni rispetto agli altri con gli ancoraggi. In più: forze automatiche, risultante, coppie azione-reazione, diagramma di corpo libero, pulsanti per mostrare le soluzioni e oggetti trascinabili. In più: tempo e simulazione, con moto analitico o equazioni del moto, eventi, diagrammi del moto e traiettorie; moto lungo un percorso; grafici collegati, barre dell'energia e valori in tempo reale; scene viste dall'alto, strade e automobili, vettori perpendicolari al disegno e confronto tra scene; il risolutore delle equazioni di Newton, che fa muovere i corpi da soli e calcola tensioni, normali e attriti, e lo slittamento in curva; preset e macro per scrivere le scene più comuni in una riga; più viste della stessa scena e sistemi di riferimento in moto. Le opzioni previste dal progetto ma non ancora implementate (stili, valori casuali, vista obliqua…) producono un avviso invece di essere ignorate in silenzio.

## Documentazione opzioni JSON

### Opzioni globali

| Opzione | Tipo | Default | Descrizione |
| :--- | :--- | :--- | :--- |
| `xlim`, `ylim` | `[min, max]` | `[0, 10]`, altezza dal rapporto | Finestra del mondo in metri. Resta sempre tutta visibile. |
| `aspectRatio` | String/Number | `"16:9"` | Rapporto larghezza:altezza del diagramma. |
| `width`, `fullWidth`, `cssWidth`, `align`, `border`, `padding`, `caption` | | | Come nei grafici. |
| `grid` | Boolean/Number | `false` | Griglia ogni 1 m, oppure ogni N metri. |
| `axes` | Boolean/Object | `false` | Assi con frecce. Oggetto: `labels` (`["x (m)", "y (m)"]`), `numbers` (`true` o passo). |
| `angleUnit` | `"deg"`/`"rad"` | `"deg"` | Unità dei **numeri** scritti nei campi angolo. |
| `g` | Number | `9.81` | Accelerazione di gravità, usabile in tutte le espressioni. |
| `gravity` | `"uniform"`/`"universal"` | `"uniform"` | `"universal"`: al posto del peso, i corpi con massa si attraggono con $F = Gm_1m_2/r^2$ (vedi «Gravitazione e unità»). |
| `G` | Number | `6.674e-11` | Costante di gravitazione, usabile nelle espressioni. |
| `units` | Object | SI | Unità mostrate, per grandezza (vedi «Gravitazione e unità»). |
| `params` | Object | | Slider, come nei grafici, più `unit`, `label` e `random` (vedi sotto). |
| `seed` | Number | | Seme dei valori casuali: la stessa variante a ogni caricamento. |
| `animate` | Boolean/Array | | Pulsante play per gli slider, come nei grafici. |
| `objects` | Array | `[]` | Gli oggetti della scena. |
| `debug` | Boolean | `false` | Mostra id e coordinate degli oggetti e la scala (1 m = N px). |
| `labelHalo` | Boolean | `true` | Contorno attorno alle formule LaTeX, come quello dei testi semplici; `false` per toglierlo. |
| `plane` | `"vertical"`/`"horizontal"` | `"vertical"` | `"horizontal"`: la scena è vista dall'alto (vedi «Scene viste dall'alto»). |
| `outOfPlane` | `"symbols"`/`"hide"`/`"note"` | `"symbols"` | Vettori perpendicolari al disegno: simboli ⊙ ⊗, nascosti, o elencati sotto la scena. |
| `compare` | Array | | La scena ridisegnata, sbiadita, con altri valori dei parametri (vedi «Confronto»). |
| `magnitudes` | `"schematic"`/`"solve"` | `"schematic"` | `"solve"`: i corpi si muovono secondo la seconda legge di Newton (vedi «Risolutore»). Vale anche sul singolo corpo. |
| `preset` | String/Object | | Una scena pronta: `"atwood"` oppure `{ "name": "incline", "with": {...} }` (vedi «Preset e macro»). |
| `use` | String/Object/Array | | Una o più macro da `_data/physics-macros.json`: `{ "macro": "incline-fbd", "with": {...} }`. |
| `views` | Array | | Più viste della scena (vedi «Viste e sistemi di riferimento»); `columns`, `gap` per la disposizione. |
| `frames`, `frame` | Object, String | | Sistemi di riferimento con nome; `frame` è quello iniziale con una sola vista. |

### Oggetti

Tutte le lunghezze sono in metri, salvo dove è indicato «px».

| Tipo | Opzioni principali | Ancoraggi |
| :--- | :--- | :--- |
| `ground`, `ceiling` | `from`, `to` (default: tutta la larghezza, a quota `y`), `hatch`, `mu` | `start`, `end`, `center`, `surface(u)` |
| `wall` | `at` (piede), `height`, `side` (`left`/`right`: lato del materiale) | `start`, `end`, `center`, `surface(u)` |
| `slope` | `at` (vertice con l'angolo), `angle`, `length` o `height` o `width`, `flip`, `hatch` | `base`, `apex`, `foot`, `center`, `surface(u)` |
| `table` | `at` (spigolo in alto a sinistra), `width`, `height`, `edge` (`right`/`left`) | `left`, `right`, `edge`, `center`, `surface(u)` |
| `particle` | `at` o `on`, `radius` (px), `label` | `center` |
| `block` | `at` o `on` + `pos`, `size` `[w, h]`, `angle`, `label`, `mass` | `center`, `top`, `bottom`, `left`, `right`, `tl`, `tr`, `bl`, `br`, `surface(u)` |
| `ball` | `at` o `on` + `pos`, `radius`, `label`, `mass` | come `block` + `rim(angolo)` |
| `cart` | come `block` + `wheel` (raggio ruote) | come `block` + `axle(1)`, `axle(2)` |
| `rod` | `from` + `to`, oppure `at` + `length` + `angle`; `pivot` (`start`/`center`/`end`/0–1), `supports` (appoggi: `{ "at", "dir", "friction" }`), `showSupports`, `width` (px) | `start`, `end`, `center`, `pivot`, `point(u)` |
| `disk` | `at`, `radius`, `rotation` | `center`, `axle`, `rim(angolo)`, `top`, … |
| `pulley` | `at`, `radius`, `hangFrom` (punto a cui è fissata), `mass`, `inertia` | `axle`, `rim(angolo)`, `top`, … |
| `rope` | `from`, `to`, `over` (carrucole in ordine; `"p:cw"` forza il lato) | `start`, `end`, `point(u)` |
| `spring` | `from`, `to`, `coils`, `width` | `start`, `end`, `point(u)` |
| `pendulum` | `pivot`, `length`, `theta` (dalla verticale), `bob` (raggio), `angleLabel`, `support` | `pivot`, `bob`, `point(u)` |
| `hinge` | `at` | `center` |
| `force`, `velocity`, `acceleration`, `momentum`, `vector` | `on` (corpo), `at`, `dir` + `mag` oppure `vec`, `scale`, `showValue`, `tail: "tip"`, `decompose` | `tail`, `tip` |
| `frame` | `origin`, `angle` oppure `of` (id), `labels`, `length` | `origin` |
| `decompose` | `vector` (id), `frame`, `style` (`projection`/`tip-to-tail`), `labels`, `showAngle` (`x`/`y`/`true`), `angleLabel`, `fadeOriginal`, `showValue`, `showAxes` | |
| `angle` | `of` (piano, pendolo) oppure `points: [A, V, B]` oppure `at` + `from` + `to`; `radius` (px), `label`, `showValue` | `vertex` |
| `dimension` | `from`, `to`, `offset`, `label` (default: la distanza) | `start`, `end`, `center` |
| `com` | `of` (id o lista di id, pesati con `mass`) | |
| `path` | `points`, oppure `arc` `{center, radius, from, to}`, oppure `parametric` `{x, y, t: [t0, t1]}`, oppure `segments` (tratti: `{ "straight": L }`, `{ "turn": angolo, "radius": R }`) con `start` e `heading`; `smooth` (curva liscia per i punti), `mu`, `arrow` | `start`, `end`, `point(u)` |
| `moment` | `of` (forza o lista) oppure `on` (tutte le forze sul corpo) oppure `value`; `about` (default: il perno, o il centro di massa), `quantity: "L"` (momento angolare di `on`), `showValue`, `radius` (px) | `center` |
| `lever-arm` | `of` (forza), `about`, `showValue`, `line` | `foot` |
| `areas` | `of`, `about`, `intervals` oppure `span` + `every`, `showValue`, `colors` | |
| `energy-chart` | `of` + `from`, `to`, oppure `initial`, `work`, `final`; `bars`, `blank`, `equation`, `button`, `showValues`, `digits` | (vedi «Grafici, energia e valori») |
| `energy` | `of` (corpo o lista), `bars`, `total`, `zero`, `drag`, `unit`, `digits`, `size` | (vedi «Grafici, energia e valori») |
| `road` | `path` (o le chiavi di `path`), `width` (7), `lanes` (2), `mu` | `start`, `end`, `point(u)` |
| `car` | come `block`; `size` `[lunghezza, larghezza]` vista dall'alto, `[lunghezza, altezza]` di lato; `wheel` | come `cart` |
| `label` | `at`, `text`, `anchor`, `size` | |

Opzioni comuni: `id`, `label`, `color`, `fill`, `opacity`, `show` (espressione: l'oggetto compare solo se è vera), `hidden`, `layer`.

### Punti e ancoraggi

Un punto (`at`, `from`, `to`, `pivot`, …) può essere:

- `[x, y]` con numeri o espressioni: `["R*cos(alpha)", "R*sin(alpha)"]`;
- un ancoraggio: `"A"` (posizione di `A`), `"A.top"`, `"s.surface(0.6)"` (al 60% del piano), `"p.rim(90)"`;
- `{ "from": "A.top", "offset": [0, 0.5] }`: spostato di un vettore in metri; con `"local": true` lo spostamento è nel riferimento di `A`.

Un corpo con `"on": "s"` si appoggia alla superficie `s` (suolo, piano, tavolo o la faccia superiore di un altro blocco) in posizione `pos` (0–1 lungo la superficie, oppure metri con `"posUnit": "m"`) ed è ruotato come la superficie. L'ordine degli oggetti nella lista non conta.

Nelle espressioni `A.x` e `A.y` leggono la posizione di `A`, `A.angle` (radianti), `A.deg` e `A.rad` la sua rotazione; per un vettore `F.x`, `F.y` sono le componenti, `F.mag` (o `F.len`) il modulo e `F.angle` la direzione. Le forze automatiche si leggono con il loro id: `A.N.mag` è il modulo della normale su `A`. Quando c'è il tempo, `A.vx`, `A.vy`, `A.speed` danno la velocità di un corpo e `A.ax`, `A.ay`, `A.acc` la sua accelerazione, calcolate dal suo moto; `A.omega` e `A.alpha` la velocità e l'accelerazione angolare (rad/s, rad/s²). `A.F.work` e `A.F.power` sono il lavoro di una forza dall'inizio e la sua potenza; `M.z` è il valore di un momento con il segno (positivo in senso antiorario).

### Direzioni (`dir`)

| Valore | Direzione |
| :--- | :--- |
| `"up"`, `"down"`, `"left"`, `"right"` | assi del mondo |
| `"in"`, `"out"` | perpendicolare al disegno: entra nel foglio (⊗) o esce verso chi guarda (⊙) |
| `"normal"`, `"-normal"`, `"tangent"`, `"-tangent"` | riferimento del corpo: perpendicolare e parallela alla superficie su cui poggia (`tangent` sale lungo il piano) |
| `"tangent:F1"` | riferimento di un altro oggetto |
| `"toward:B"`, `"away:B"` | verso un punto / in direzione opposta |
| `"along:rope"` | lungo la fune, a partire dal corpo |
| `30`, `"alpha + 90°"`, `"pi/2"` | angolo dall'asse x (numeri in `angleUnit`, espressioni in radianti) |
| `[vx, vy]` | direzione di un vettore |

I vettori hanno moduli fisici (N, m/s, …): la scala è automatica per ogni tipo (il più lungo occupa poco più di un quarto della vista), oppure `forceScale` (m per N), `vectorScale: { "velocity": 0.2 }` o `scale` sul singolo vettore. Le etichette con un comando TeX (`"\\vec F"`) sono scritte in LaTeX anche senza `$`.

### Forze automatiche

Con `"forces": "auto"` su un corpo (`particle`, `block`, `ball`, `cart`, `rod`, `disk`, `pendulum`) compaiono da sole le forze dovute ai suoi collegamenti, con id `<corpo>.<nome>`:

| Nome | Forza | Quando | Modulo (indicativo) |
| :--- | :--- | :--- | :--- |
| `P` | peso | sempre, nel centro di massa | $mg$ |
| `N` | reazione normale | il corpo è appoggiato (`on`) | bilancia le altre forze perpendicolari alla superficie: $mg\cos\alpha$ da solo, di più con un corpo sopra o una spinta verso il basso; zero se il corpo viene sollevato; se il corpo accelera, $m\vec a$ meno le altre forze |
| `N_B` | spinta di un corpo `B` appoggiato sopra | `B` ha `"on"` uguale a questo corpo | opposta alla normale di `B` |
| `f` | attrito | `mu` (sul corpo o sulla superficie), `friction`, `moving` | statico: bilancia le altre forze lungo la superficie, al massimo $\mu N$; dinamico: $\mu N$ |
| `T`, `T1`, `T2` | tensione | una per ogni fune attaccata al corpo; il filo di un pendolo | dall'equilibrio della figura, anche con più funi; pendolo: $mg\cos\theta$, più $mv^2/L$ se si muove |
| `F_B` | spinta di un corpo `B` accanto | con il risolutore, tra corpi sulla stessa superficie | dalla soluzione |
| `f_B` | attrito di `B` su questo corpo | `B` è appoggiato sopra, con attrito | opposto all'attrito di `B` |
| `Fa` | resistenza dell'aria | `"air": { "b": … }` o `{ "k": … }` | $bv$ o $kv^2$, contro la velocità |
| `Fg`, `Fg_B` | attrazione gravitazionale | `"gravity": "universal"`, al posto di `P` | $Gm_1m_2/r^2$ |
| `R` | reazione del perno | asta con `pivot` | dall'equilibrio, o dal moto |
| `N1`, `f1`, … | reazioni degli appoggi | asta con `supports` | dall'equilibrio |
| `Fel`, `Fel1` | forza elastica | una per ogni molla attaccata (servono `k` e `rest`) | $k\,\lvert L - L_0\rvert$ |

Le direzioni seguono la geometria. Normale e attrito statico sono quelli che servono a dare al corpo la sua accelerazione (zero se è fermo); tensioni, perni e appoggi escono dall'equilibrio della figura. Se la figura non può essere in equilibrio (due pesi diversi su una carrucola) la tensione segue una regola da libro di testo, con un avviso se se ne mostra il valore: quello vero lo dà `"magnitudes": "solve"`. Opzioni del corpo:

- `"exclude": ["f"]` toglie alcune forze; `"override": { "N": { "label": "\\vec R" }, "*": { "hidden": true } }` cambia le opzioni di una forza o di tutte (`*`); `"add": [ {...} ]` aggiunge forze scritte a mano;
- `"friction": "static"` (default) / `"kinetic"` / `"none"`; per l'attrito dinamico `"moving"` indica il verso del moto (`up`, `down`, `left`, `right`). L'attrito statico non ha bisogno di indicazioni: il verso viene dalle altre forze;
- `"acc": [ax, ay]` è l'accelerazione (m/s²) di un corpo in una figura ferma: un'auto in una curva sopraelevata, un ascensore;
- `"applyAt": "physical"` (default) mette normale e attrito nel punto di contatto, la tensione nel punto della fune e la forza elastica nel punto della molla; `"center"` mette tutto nel centro di massa. Vale anche come opzione globale. Il peso è sempre nel centro di massa.

Le forze automatiche sono forze come le altre: si scompongono con `"vector": "A.P"` e si nascondono o si mostrano con i pulsanti.

### Risultante, coppie, corpo libero

| Tipo | Opzioni | Descrizione |
| :--- | :--- | :--- |
| `resultant` | `on`, `kind` (default `force`), `construction: "tip-to-tail"`, `showValue`, `label` | Somma dei vettori sul corpo, dal centro di massa. Se è nulla scrive $\vec R = 0$. |
| `pairs` | `between: ["A", "B"]` | Colora allo stesso modo le coppie azione e reazione tra due corpi. Per le forze scritte a mano indica chi la esercita con `"by": "B"`. |
| `fbd` | `of`, `shape` (`true`: disegna il corpo), `size` (px), `label`, `forces`, `button`, `click`, `scale` | Diagramma di corpo libero in un riquadro sotto la scena, con le forze visibili del corpo. `"forces": "all"` mostra anche quelle nascoste nella scena. `"button": true` aggiunge un pulsante «Mostra corpo libero di …» (o con il testo dato) e il riquadro parte nascosto. Con `"click": true` il riquadro compare e scompare facendo clic sul corpo (o con Invio dalla tastiera). I riquadri di una scena usano la stessa scala, così le forze restano confrontabili; `"scale": "own"` adatta un riquadro da solo. |

### Pulsanti e trascinamento

`"controls"` aggiunge pulsanti sotto la scena:

- `{ "type": "reveal", "label": "Mostra forze", "targets": ["A.*"] }` mostra gli oggetti con `"hidden": true` che corrispondono ai bersagli (id con `*`, oppure `"type:decompose"`); premuto di nuovo li nasconde. «Mostra» diventa «Nascondi» mentre è premuto.
- `{ "type": "toggle", "label": "Molla rigida", "param": "k", "on": 20, "off": 8 }` alterna un parametro tra due valori. Un parametro con `"slider": false` non ha lo slider: lo cambiano solo i pulsanti (o il trascinamento).

`"drag"` su un oggetto lo rende trascinabile e cambia un parametro come farebbe il suo slider:

- `"drag": "u"`: per un corpo appoggiato, la posizione lungo la superficie (il parametro va usato in `pos`); per un pendolo, l'angolo;
- `{ "param": "x", "axis": "x" }`, `{ "param": ["px", "py"] }`, `{ "param": "theta", "angle": true }`; `min` e `max` limitano il valore.

Una scena con oggetti trascinabili non si apre a schermo intero con un clic.

### Tempo e simulazione

Con `"time"` la scena ha un orologio: pulsanti avvia/pausa e ricomincia, uno slider per spostarsi nel tempo, il tempo attuale e la velocità di riproduzione (0.25×–2×). Il moto si scrive in due modi, anche insieme nella stessa scena:

- **analitico**: posizioni e angoli in funzione di `t`, per esempio `"at": ["v0*cos(a)*t", "v0*sin(a)*t - g*t^2/2"]`;
- **numerico**: variabili di stato e loro derivate, integrate con Runge-Kutta (RK4) a passo fisso: `"state": { "x": 1, "v": 0 }`, `"ode": { "x": "v", "v": "-k/m*x" }`.

`t` e le variabili di stato si usano in tutte le espressioni come parametri. Tutto il moto viene calcolato una volta all'apertura della pagina e di nuovo quando cambia uno slider: avviare e spostarsi nel tempo è immediato.

| Chiave di `time` | Default | Significato |
| :--- | :--- | :--- |
| `max` | 10 | durata (s), anche un'espressione |
| `dt` | 1/240 | passo di integrazione (s) |
| `speed` | 1 | velocità di riproduzione iniziale |
| `duration` | | secondi che impiega la riproduzione di tutto il moto; automatica (20 s) per i moti oltre i 5 minuti senza `speed` |
| `loop` | `false` | `true` ricomincia, `"bounce"` torna indietro |
| `autoplay` | `false` | parte da sola la prima volta che la scena è visibile |
| `stopWhen` | | condizione che termina il moto (`"y < 0"`) |

`"events"` cambia lo stato quando una condizione diventa vera, nell'istante esatto: `{ "when": "y < r", "set": { "vy": "-e*vy" } }` è un rimbalzo; `"stop": true` termina il moto, `"once": true` scatta una volta sola. L'orologio si ferma quando la scena esce dallo schermo.

| Tipo | Opzioni | Descrizione |
| :--- | :--- | :--- |
| `velocity`, `acceleration` | `on` senza `dir` né `vec` | velocità e accelerazione del corpo, calcolate dal suo moto |
| `ghosts` | `of`, `every` (s), `from`, `to`, `vectors` (`["velocity"]`), `labels: "t"`, `opacity`, `upTo` | copie del corpo a intervalli regolari: il diagramma del moto (stroboscopico) |
| `trace` | `of`, `window` (s), `width`, `dash`, `upTo` | traiettoria percorsa |

Un corpo con `"follow": "r"` si muove lungo il percorso `r` (`path`): `"s"` è la distanza percorsa in metri, un'espressione di `t` o una variabile di stato; `"orient": "tangent"` lo fa ruotare con la curva. Su un percorso chiuso (una circonferenza) fa il giro, su uno aperto si ferma alla fine. Velocità e accelerazione sono precise anche sulle curve: per archi e curve parametriche la posizione è calcolata esattamente, non sulla spezzata disegnata.

Con l'orologio fantasmi e traccia compaiono man mano (`"upTo": "now"`); senza `"time"` la scena è statica e li mostra tutti, utile per le figure degli esercizi. Le scale automatiche dei vettori usano il valore massimo su tutto il moto, così un vettore che cresce si allunga davvero.

### Grafici, energia e valori

`"readouts"` scrive sotto la scena una riga di valori che seguono il tempo e gli slider. Una stringa è un'espressione, con sé stessa come etichetta: `"t"`, `"A.speed"` (l'unità è indovinata per `t`, velocità, accelerazioni, lavoro e potenza). Un oggetto dà etichetta, unità e cifre: `{ "label": "N", "value": "A.N.mag", "unit": "N", "digits": 1 }`. I numeri da un milione in su sono scritti con le potenze di dieci; `"sci": true` lo chiede sempre. Con `"hidden": true` il valore parte nascosto e compare con un pulsante `reveal` (`"targets": ["type:readout"]`, o l'`id` del valore).

`"graphs"` disegna sotto la scena grafici del moto con il motore dei grafici:

| Chiave | Default | Significato |
| :--- | :--- | :--- |
| `y` | | espressione, o lista di espressioni (più curve) |
| `x` | `"t"` | asse orizzontale; un'altra espressione dà per esempio il piano delle fasi (`"x": "x", "y": "v"`) |
| `label`, `legend`, `axisLabels` | | titolo, nomi delle curve, nomi degli assi |
| `xlim`, `ylim`, `aspectRatio` | automatici | limiti (di default contengono tutto il moto) e proporzioni |
| `cursor` | `true` | con l'orologio, linea verticale e punti nell'istante attuale |
| `progressive` | `false` | disegna le curve solo fino all'istante attuale |
| `colors` | | colori delle curve |
| `position` | `"below"` | `"below"` sotto la scena; `"right"` a destra (sotto di nuovo se lo schermo è stretto); `"tabs"` sotto la scena in schede, un grafico alla volta (il titolo è il nome della scheda) |
| `plot` | | altre opzioni del motore dei grafici, passate così come sono |
| `fill` | | area tra una curva e l'asse dei tempi (l'impulso sotto $F(t)$, lo spostamento sotto $v(t)$): `true`, oppure `{ "curve": 0, "from", "to", "upTo": "now", "color", "opacity", "hatch", "signed" }` o una lista; con `"upTo": "now"` l'area si ferma all'istante attuale e cresce mentre il tempo scorre |

Le espressioni sono valutate su tutto il moto già calcolato, quindi leggono stato, parametri e valori degli oggetti (`A.speed`, `A.N.mag`). Nelle equazioni del moto (`ode`) invece si usano solo parametri e variabili di stato.

Un oggetto `energy` disegna in un riquadro le barre delle energie di un corpo o di un sistema (`"of": ["A", "B"]`): `K` cinetica (compresa quella di rotazione, se non si mostra `Kr` a parte), `Kr` cinetica di rotazione, `Ug` potenziale gravitazionale ($mgy$ del centro di massa, rispetto a `zero`; $-Gm_1m_2/r$ con la gravitazione universale), `Uel` elastica (le molle attaccate ai corpi, con `k` e `rest`), `W` lavoro delle forze scritte a mano dall'inizio, `Q` energia dissipata dall'inizio (attrito, resistenza dell'aria: $E_0 + W - E$), oppure barre libere `{ "label": "W", "value": "..." }`. `"total": true` aggiunge $E$, la somma di `K`, `Ug` e `Uel` tra quelle mostrate. Tutte le barre hanno la stessa scala, quella del valore più grande nel moto. Con `"drag": "h0"` (un parametro) il livello zero di $U_g$ è una linea tratteggiata che si trascina.

Un oggetto `energy-chart` è il diagramma lavoro-energia: energie iniziali, lavoro esterno, energie finali con la variazione di energia interna `Uint`. I valori si scrivono (`"initial": { "Ug": "m*g*h" }, "work": 0, "final": { "K": "…" }`) oppure si leggono dal moto di `of`, tra gli istanti `from` e `to` (`"now"` segue l'orologio). `Uint`, se manca, chiude il bilancio; se è scritta e i conti non tornano compare un avviso. `"blank": true` lascia le colonne vuote per gli studenti, `"equation": true` scrive l'equazione, `"button"` lo nasconde dietro un pulsante.

### Scene viste dall'alto

Con `"plane": "horizontal"` le coordinate sono quelle del terreno visto dall'alto e la gravità entra nel foglio. Peso e normale delle forze automatiche sono perpendicolari al disegno (⊗ e ⊙, $N = mg$); l'attrito sta nel piano: quello statico è la forza che serve al moto, $m\vec a$ meno le altre forze (in curva $mv^2/R$ verso il centro), quello dinamico (`"friction": "kinetic"`) è $\mu N$ contro la velocità. Un'automobile ha sempre l'attrito; il valore di $\mu$ viene dalla strada che segue o dal corpo. Con `"skid": true` su un corpo che segue un percorso, quando la forza necessaria supera $\mu m g$ il corpo slitta: prosegue dritto nella direzione della velocità che aveva, rallentato dall'attrito dinamico (`muK`, di default uguale a `mu`).

Una strada (`road`) è un percorso con una larghezza e delle corsie. Con `"follow"` un corpo la percorre lungo la linea di mezzo; `"offset"` lo sposta di lato (metri, positivo a sinistra del verso di percorrenza) e `s` si misura lungo la corsia, così la sua derivata è la velocità del corpo. Un'automobile (`car`) vista dall'alto ha `size` `[lunghezza, larghezza]`; nelle scene di lato è disegnata di profilo, su due ruote.

### Risolutore («magnitudes»: «solve»)

Con `"magnitudes": "solve"` i corpi con `"forces": "auto"` la cui posizione non dipende già dal tempo si muovono da soli secondo $\vec F = m\vec a$. Un corpo appoggiato o appeso ha una sola direzione di moto:

- appoggiato (`on`) su un suolo, un piano inclinato o un tavolo: lungo la superficie;
- appoggiato su un percorso curvo (`path`): lungo la curva, finché la normale non si annulla; poi vola. `"hold": true` lo tiene attaccato, `"side"` (`left`/`right`) sceglie il lato;
- appeso a una fune (senza `on`): lungo la fune.

Un corpo senza appoggi né funi cade o vola liberamente, anche attaccato a una molla (`"v0": [vx, vy]`). Un'asta o un disco con un perno ruota, con i corpi che porta (`omega0` è la velocità angolare iniziale). Una palla o un disco con attrito rotola, e slitta se l'attrito statico non basta; `"roll": false` lo impedisce, `inertia` è la forma (`sphere`, `hollow-sphere`, `disk`, `ring`) o un valore in kg·m². Corpi sulla stessa superficie si spingono quando si toccano; un blocco appoggiato su un altro è trascinato dall'attrito; un muro ferma chi lo tocca. Le carrucole con `mass` hanno inerzia, quelle fissate a un corpo si muovono con lui.

Le funi sono inestensibili e tese (una fune che dovrebbe spingere si allenta). A ogni istante il risolutore calcola accelerazioni, tensioni e attrito statico; la normale bilancia le forze perpendicolari alla superficie. Se l'attrito statico necessario supera $\mu_s N$ il corpo scivola e l'attrito diventa dinamico, $\mu_k N$ contro il moto (`mu` è $\mu_s$, `muK` è $\mu_k$, di default uguale). Un corpo che rallenta fino a fermarsi resta fermo se l'attrito statico basta. Le molle si allungano con il moto; le altre forze scritte a mano sul corpo possono dipendere dal tempo. `"v0"` dà la velocità iniziale lungo la direzione di moto. Il moto si ferma quando un corpo arriva alla fine della sua superficie, alla carrucola o al suolo.

Le forze automatiche prendono i valori della soluzione e si leggono nelle espressioni (`A.T.mag`, `A.f.mag`); `A.ax`, `A.ay`, `A.acc` danno l'accelerazione. Per un pendolo la tensione diventa $mg\cos\theta + mv^2/L$. Il risolutore non tratta gli urti (il moto si ferma quando due corpi si incontrano), i piani inclinati liberi di muoversi, i corpi che si ribaltano: quello che non sa risolvere resta schematico, con un avviso.

### Gravitazione e unità

Con `"gravity": "universal"` ogni corpo con `mass` attrae gli altri; quelli con `"forces": "auto"` e una posizione numerica si muovono (con `"magnitudes": "solve"`), gli altri restano fermi. Il moto si ferma quando due corpi con un raggio in metri si toccano. I conti sono sempre nel SI: `units` cambia solo come sono scritti tempo (orologio e grafici), quote, valori dei vettori, energie e i `readouts` di una sola proprietà (`"S.speed"`). Le grandezze sono `time`, `length`, `velocity`, `acceleration`, `force`, `momentum`, `energy`, `power`; il valore è un'unità nota (`"h"`, `"giorni"`, `"anni"`, `"km"`, `"UA"`, `"km/s"`, `"kJ"`, …) oppure `{ "label": "TJ", "value": 1e12 }`. Nei grafici le espressioni restano nel SI: si scrive `"S.speed/1000"`.

### Preset e macro

`"preset"` costruisce una scena completa; `"with"` ne cambia le opzioni. Un numero è il valore iniziale dello slider che il preset crea; una stringa è un'espressione messa al suo posto, senza slider (`"angle": "alpha"` con un parametro `alpha` della scena).

| Preset | Contenuto | Opzioni di `with` |
| :--- | :--- | :--- |
| `incline` | piano inclinato, blocco `A` con forze automatiche, peso scomposto | `angle`, `mu`, `mass`, `pos`, `solve` (il blocco si muove), `v0`, `decompose` |
| `spring-mass` | molla e blocco con le equazioni del moto, energia, grafico | `k`, `m`, `b` (smorzamento), `x0`, `time`, `energy`, `graph` |
| `pendulum` | pendolo con l'equazione completa | `length`, `theta0`, `mass`, `smallAngle` (confronto sbiadito), `forces`, `time` |
| `projectile` | moto parabolico, traccia, velocità con le componenti | `v0`, `angle`, `h`, `components`, `ghosts` |
| `atwood` | macchina di Atwood risolta | `m1`, `m2` |
| `table-pulley` | tavolo, carrucola e massa appesa, risolti | `m1`, `m2`, `mu` |
| `loop` | giro della morte da una rampa, con le energie | `h`, `radius`, `mass`, `energy` |
| `rolling` | sfera, cilindro e anello che rotolano in gara | `angle`, `mu`, `shapes` |
| `orbit` | satellite attorno alla Terra | `h` (km), `k` (velocità in multipli di quella circolare), `areas`, `view` (m) |
| `car-curve` | auto in curva vista dall'alto, con slittamento | `v`, `mu`, `radius`, `skid` |

Tutto ciò che il blocco scrive vince sul preset: le chiavi globali lo sostituiscono, i parametri si uniscono per nome (`"params": { "m1": { "max": 10 } }`), gli oggetti per `id` (`{ "id": "A", "mass": 5 }` cambia solo la massa del blocco; `{ "id": "A", "remove": true }` lo toglie); gli altri oggetti si aggiungono. Gli id degli oggetti dei preset si vedono con `"debug": true`.

Le macro sono pezzi di scena scritti nello stesso formato in `_data/physics-macros.json`, con segnaposto `${nome}`: `"use": { "macro": "incline-fbd", "with": { "alpha": 25 } }`. Un segnaposto che occupa tutta la stringa prende il valore così com'è (un numero resta un numero); `"defaults"` nella macro dà i valori che `with` non indica. Una macro può usare preset e altre macro. Il sito mette le macro nella pagina, quindi funzionano anche nel [playground](/playground/).

### Viste e sistemi di riferimento

`"views": [{ "view": "front" }, { "view": "top" }]` disegna la stessa scena più volte, una per vista, con gli stessi parametri, lo stesso orologio e gli stessi valori. Ogni vista accetta `title`, `xlim`, `ylim`, `aspectRatio`, `grid`, `axes`, `frame` e `id`. Le viste stanno affiancate (`"columns"`, di default 2) e una sotto l'altra sugli schermi stretti.

| `view` | A destra | In alto | Si guarda lungo |
| :--- | :--- | :--- | :--- |
| `front` | $+x$ | $+y$ | $-z$ |
| `side` | $-z$ | $+y$ | $-x$ |
| `top` | $+x$ | $-z$ | $-y$ |
| `oblique` | $+x$ | $+y$ | $z$ disegnato in basso a sinistra a 45°, dimezzato |

I punti possono avere tre coordinate, `[x, y, z]` (`z` esce dal foglio nella vista di fronte). Un oggetto con `"views": ["top"]` compare solo in quella vista (o nella vista con quell'`id`); le superfici (suolo, piani, tavoli) non si disegnano dall'alto, e gli angoli solo di fronte. Velocità e forze in tre dimensioni si proiettano; quelle perpendicolari alla vista diventano ⊙ o ⊗. Gli oggetti sono pensati per la vista di fronte: dall'alto un blocco mostra la sua profondità (`depth`, di default l'altezza) e le rotazioni nel piano di fronte non si vedono.

`"frames": { "terreno": null, "treno": "T" }` definisce sistemi di riferimento con un nome: `null` è il terreno, un id è il corpo a cui il riferimento è attaccato; `{ "of": "D", "rotate": true }` ruota anche con il corpo, `"fictitious": true` aggiunge a ogni corpo con forze automatiche la forza apparente $-m\vec a$ del riferimento (solo per riferimenti che non ruotano), `"label"` è il nome sul pulsante. Una vista con `"frame": "treno"` tiene fermo il corpo dove era all'inizio e fa muovere il resto; velocità e accelerazioni sono misurate in quel riferimento, tracce e fantasmi sono le posizioni nel riferimento a ogni istante. Con una sola vista, il pulsante `{ "type": "frame-toggle" }` passa da un riferimento all'altro (`"frame"` dice quello iniziale).

### Confronto

`"compare": [{ "mu": 0 }, { "mu": 0.4, "label": "strada bagnata" }]` ridisegna la scena per ogni gruppo di valori (in unità dello slider), sbiadita e senza etichette, sotto la scena principale e con le sue stesse scale. Con il tempo ogni gruppo ha la sua simulazione e tutte seguono lo stesso orologio, che dura fino alla fine della più lunga. Sotto la scena una riga dice cosa è sbiadito (il testo di `label`, oppure i valori). I grafici disegnano anche le curve dei gruppi confrontati, tratteggiate, e i valori (`readouts`) li aggiungono tra parentesi (`"compare": false` su un valore lo esclude).

### Valori casuali

Un parametro con `"random": true` prende a ogni caricamento un valore a caso tra `min` e `max`, sul passo `step`; `"random": [20, 40]` restringe l'intervallo, `"random": [1, 2, 5]` sceglie tra questi valori. Sotto la scena compaiono il numero della variante e il pulsante «Nuovi valori». `"seed": 42` fissa la variante; `?seed=42` nell'indirizzo della pagina dà a tutti le stesse varianti (diverse per ogni scena della pagina). Valori e forze risolte danno la soluzione, da nascondere dietro un pulsante (esempio 46).

### Gradi e radianti

Dentro il programma gli angoli sono sempre in radianti, e ogni espressione è valutata in radianti:

- `30°` vale `30·π/180` in qualunque espressione (anche nei grafici): `sin(30°) = 0.5`. Funziona anche `º`.
- `deg(x)` converte da radianti a gradi, `rad(x)` da gradi a radianti.
- Un parametro con `"unit": "deg"` ha lo slider in gradi (`min`, `max`, `val` in gradi) ma vale in radianti nelle espressioni: `sin(alpha)` è giusto senza conversioni.
- `angleUnit` vale solo per i numeri scritti direttamente in un campo angolo (`"angle": 30`). Le stringhe sono espressioni: `"pi/6"`, `"30°"`, `"alpha"`.
- Un parametro che sembra un angolo (`alpha`, `theta`, …) con `max` oltre 7 e senza `unit` produce un avviso.

---

## 1. Griglia, assi e finestra del mondo

La finestra `xlim` × `ylim` è sempre tutta visibile e 1 m ha la stessa lunghezza sui due assi: l'asse con spazio in più viene allargato.

```json
{
  "xlim": [-1, 9],
  "ylim": [-1, 4],
  "grid": true,
  "axes": { "labels": ["x (m)", "y (m)"], "numbers": true }
}
```

```physics
{
  "xlim": [-1, 9],
  "ylim": [-1, 4],
  "grid": true,
  "axes": { "labels": ["x (m)", "y (m)"], "numbers": true }
}
```

## 2. Oggetti e riferimenti

`B` è posizionato rispetto ad `A` con `A.x` e `A.y`; l'etichetta è posizionata rispetto a `B` con `from` e `offset`. L'ordine degli oggetti nella lista non conta.

```json
{
  "xlim": [0, 10], "ylim": [0, 4], "grid": true,
  "objects": [
    { "type": "label", "at": { "from": "B", "offset": [0, 0.7] }, "text": "B = A + (4 m, 1.5 m)" },
    { "id": "B", "type": "particle", "at": ["A.x + 4", "A.y + 1.5"], "label": "B", "color": "blue" },
    { "id": "A", "type": "particle", "at": [2, 1], "label": "A" }
  ]
}
```

```physics
{
  "xlim": [0, 10], "ylim": [0, 4], "grid": true,
  "objects": [
    { "type": "label", "at": { "from": "B", "offset": [0, 0.7] }, "text": "B = A + (4 m, 1.5 m)" },
    { "id": "B", "type": "particle", "at": ["A.x + 4", "A.y + 1.5"], "label": "B", "color": "blue" },
    { "id": "A", "type": "particle", "at": [2, 1], "label": "A" }
  ]
}
```

## 3. Angoli in gradi con lo slider

`alpha` ha `"unit": "deg"`: lo slider va da 0° a 360°, ma `cos(alpha)` riceve radianti. `R` ha un'unità solo descrittiva.

```json
{
  "xlim": [-3, 3], "ylim": [-3, 3], "aspectRatio": "1:1", "grid": true, "axes": true,
  "params": {
    "alpha": { "min": 0, "max": 360, "step": 5, "val": 30, "unit": "deg" },
    "R": { "min": 0.5, "max": 2.5, "step": 0.1, "val": 2, "unit": "m" }
  },
  "objects": [
    { "id": "P", "type": "particle", "at": ["R*cos(alpha)", "R*sin(alpha)"], "label": "P" },
    { "type": "label", "at": [0, -2.6], "text": "$x = R\\cos\\alpha$, $y = R\\sin\\alpha$" }
  ]
}
```

```physics
{
  "xlim": [-3, 3], "ylim": [-3, 3], "aspectRatio": "1:1", "grid": true, "axes": true,
  "params": {
    "alpha": { "min": 0, "max": 360, "step": 5, "val": 30, "unit": "deg" },
    "R": { "min": 0.5, "max": 2.5, "step": 0.1, "val": 2, "unit": "m" }
  },
  "objects": [
    { "id": "P", "type": "particle", "at": ["R*cos(alpha)", "R*sin(alpha)"], "label": "P" },
    { "type": "label", "at": [0, -2.6], "text": "$x = R\\cos\\alpha$, $y = R\\sin\\alpha$" }
  ]
}
```

## 4. Moto con `animate`

Finché non arriva l'orologio della simulazione, il tempo può essere un parametro animato. `g` è sempre disponibile; `show` nasconde la pallina quando sarebbe sotto il suolo.

```json
{
  "xlim": [0, 10], "ylim": [0, 5], "grid": true, "axes": true,
  "animate": ["t"],
  "params": {
    "t": { "min": 0, "max": 1.4, "step": 0.01, "val": 0, "unit": "s", "loop": "bounce" },
    "v0": { "min": 5, "max": 12, "val": 9, "unit": "m/s", "label": "v₀" },
    "a": { "min": 10, "max": 80, "val": 45, "unit": "deg" }
  },
  "objects": [
    { "type": "particle", "radius": 7,
      "at": ["v0*cos(a)*t", "v0*sin(a)*t - g*t^2/2"],
      "show": "v0*sin(a)*t - g*t^2/2 >= 0" }
  ]
}
```

```physics
{
  "xlim": [0, 10], "ylim": [0, 5], "grid": true, "axes": true,
  "animate": ["t"],
  "params": {
    "t": { "min": 0, "max": 1.4, "step": 0.01, "val": 0, "unit": "s", "loop": "bounce" },
    "v0": { "min": 5, "max": 12, "val": 9, "unit": "m/s", "label": "v₀" },
    "a": { "min": 10, "max": 80, "val": 45, "unit": "deg" }
  },
  "objects": [
    { "type": "particle", "radius": 7,
      "at": ["v0*cos(a)*t", "v0*sin(a)*t - g*t^2/2"],
      "show": "v0*sin(a)*t - g*t^2/2 >= 0" }
  ]
}
```

## 5. Gradi nei grafici

Il simbolo `°` e `"unit": "deg"` funzionano anche nei blocchi `matephis`, perché il parser e gli slider sono condivisi.

```json
{
  "xlim": [0, 360], "ylim": [-1.5, 1.5], "aspectRatio": "2:1", "xStep": 30,
  "params": { "phi": { "min": 0, "max": 360, "step": 5, "val": 0, "unit": "deg" } },
  "data": [ { "fn": "sin(x° + phi)", "label": "sin(x° + φ)" } ]
}
```

```matephis
{
  "xlim": [0, 360], "ylim": [-1.5, 1.5], "aspectRatio": "2:1", "xStep": 30,
  "params": { "phi": { "min": 0, "max": 360, "step": 5, "val": 0, "unit": "deg" } },
  "data": [ { "fn": "sin(x° + phi)", "label": "sin(x° + φ)" } ]
}
```

## 6. Modalità debug

`"debug": true` mostra per ogni oggetto con `id` la posizione, il riferimento (`t`, `n`) e la scala in basso a destra; passando sopra il punto compare l'elenco degli ancoraggi disponibili.

```json
{
  "xlim": [0, 8], "ylim": [0, 4.5], "debug": true,
  "objects": [
    { "id": "s", "type": "slope", "at": [0.5, 0.3], "angle": 30, "length": 7 },
    { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1, 0.6] },
    { "id": "c", "type": "cart", "at": [1.5, 3.5], "size": [1.2, 0.5] }
  ]
}
```

```physics
{
  "xlim": [0, 8], "ylim": [0, 4.5], "debug": true,
  "objects": [
    { "id": "s", "type": "slope", "at": [0.5, 0.3], "angle": 30, "length": 7 },
    { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1, 0.6] },
    { "id": "c", "type": "cart", "at": [1.5, 3.5], "size": [1.2, 0.5] }
  ]
}
```

## 7. Piano inclinato e diagramma di corpo libero

Il blocco è appoggiato sul piano con `on` e `pos`; le forze usano le direzioni del piano (`normal`, `-tangent`). Il peso è scomposto lungo il piano con `decompose`, che mostra anche l'angolo tra il peso e la sua componente perpendicolare.

```physics
{
  "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.11,
  "objects": [
    { "type": "ground", "y": 0.3 },
    { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": 30, "length": 8.6 },
    { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1.6, 0.9] },
    { "id": "P", "type": "force", "on": "A", "dir": "down", "mag": 20, "label": "\\vec P" },
    { "id": "N", "type": "force", "on": "A", "dir": "normal", "mag": "20*cos(30°)", "label": "\\vec N" },
    { "id": "f", "type": "force", "on": "A", "at": "A.bottom", "dir": "-tangent", "mag": 6, "label": "\\vec f_a" },
    { "type": "decompose", "vector": "P", "frame": "s", "showAngle": "y", "angleLabel": "\\alpha" },
    { "type": "angle", "of": "s", "label": "\\alpha" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.11,
>   "objects": [
>     { "type": "ground", "y": 0.3 },
>     { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": 30, "length": 8.6 },
>     { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1.6, 0.9] },
>     { "id": "P", "type": "force", "on": "A", "dir": "down", "mag": 20, "label": "\\vec P" },
>     { "id": "N", "type": "force", "on": "A", "dir": "normal", "mag": "20*cos(30°)", "label": "\\vec N" },
>     { "id": "f", "type": "force", "on": "A", "at": "A.bottom", "dir": "-tangent", "mag": 6, "label": "\\vec f_a" },
>     { "type": "decompose", "vector": "P", "frame": "s", "showAngle": "y", "angleLabel": "\\alpha" },
>     { "type": "angle", "of": "s", "label": "\\alpha" }
>   ]
> }
> ```

## 8. Tavolo e carrucola

La fune parte dal lato destro del blocco, passa sulla carrucola (`over`) e scende fino al secondo blocco: i tratti sono tangenti alla carrucola. Le tensioni usano `along:rope`, cioè la direzione della fune a partire dal corpo.

```physics
{
  "xlim": [0, 7], "ylim": [0, 4],
  "objects": [
    { "type": "ground", "y": 0.2 },
    { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
    { "id": "A", "type": "block", "on": "t", "pos": 0.45, "size": [1, 0.6], "label": "$m_1$" },
    { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
    { "id": "B", "type": "block", "at": [5.6, 1.5], "size": [0.6, 0.6], "label": "$m_2$" },
    { "id": "rope", "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] },
    { "type": "force", "on": "A", "at": "A.right", "dir": "along:rope", "mag": 8, "label": "\\vec T" },
    { "type": "force", "on": "B", "at": "B.top", "dir": "along:rope", "mag": 8, "label": "\\vec T" },
    { "type": "force", "on": "B", "dir": "down", "mag": 12, "label": "\\vec P_2" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 4],
>   "objects": [
>     { "type": "ground", "y": 0.2 },
>     { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
>     { "id": "A", "type": "block", "on": "t", "pos": 0.45, "size": [1, 0.6], "label": "$m_1$" },
>     { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
>     { "id": "B", "type": "block", "at": [5.6, 1.5], "size": [0.6, 0.6], "label": "$m_2$" },
>     { "id": "rope", "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] },
>     { "type": "force", "on": "A", "at": "A.right", "dir": "along:rope", "mag": 8, "label": "\\vec T" },
>     { "type": "force", "on": "B", "at": "B.top", "dir": "along:rope", "mag": 8, "label": "\\vec T" },
>     { "type": "force", "on": "B", "dir": "down", "mag": 12, "label": "\\vec P_2" }
>   ]
> }
> ```

## 9. Macchina di Atwood

La carrucola è appesa al soffitto con `hangFrom`; la fune la avvolge per mezzo giro.

```physics
{
  "xlim": [0, 6], "ylim": [0, 5], "aspectRatio": "6:5", "forceScale": 0.14,
  "objects": [
    { "type": "ceiling", "from": [1.8, 4.8], "to": [4.2, 4.8] },
    { "id": "p", "type": "pulley", "at": [3, 4.0], "radius": 0.35, "hangFrom": [3, 4.8] },
    { "id": "A", "type": "block", "at": [2.65, 2.7], "size": [0.6, 0.6], "label": "$m_1$" },
    { "id": "B", "type": "block", "at": [3.35, 2.0], "size": [0.6, 0.8], "label": "$m_2$" },
    { "type": "rope", "from": "A.top", "to": "B.top", "over": ["p"] },
    { "type": "force", "on": "A", "at": "A.top", "dir": "up", "mag": 7, "label": "\\vec T" },
    { "type": "force", "on": "A", "at": "A.bottom", "dir": "down", "mag": 6, "label": "\\vec P_1" },
    { "type": "force", "on": "B", "at": "B.top", "dir": "up", "mag": 7, "label": "\\vec T" },
    { "type": "force", "on": "B", "at": "B.bottom", "dir": "down", "mag": 8, "label": "\\vec P_2" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 6], "ylim": [0, 5], "aspectRatio": "6:5", "forceScale": 0.14,
>   "objects": [
>     { "type": "ceiling", "from": [1.8, 4.8], "to": [4.2, 4.8] },
>     { "id": "p", "type": "pulley", "at": [3, 4.0], "radius": 0.35, "hangFrom": [3, 4.8] },
>     { "id": "A", "type": "block", "at": [2.65, 2.7], "size": [0.6, 0.6], "label": "$m_1$" },
>     { "id": "B", "type": "block", "at": [3.35, 2.0], "size": [0.6, 0.8], "label": "$m_2$" },
>     { "type": "rope", "from": "A.top", "to": "B.top", "over": ["p"] },
>     { "type": "force", "on": "A", "at": "A.top", "dir": "up", "mag": 7, "label": "\\vec T" },
>     { "type": "force", "on": "A", "at": "A.bottom", "dir": "down", "mag": 6, "label": "\\vec P_1" },
>     { "type": "force", "on": "B", "at": "B.top", "dir": "up", "mag": 7, "label": "\\vec T" },
>     { "type": "force", "on": "B", "at": "B.bottom", "dir": "down", "mag": 8, "label": "\\vec P_2" }
>   ]
> }
> ```

## 10. Pendolo con slider

`theta` si misura dalla verticale (positivo: massa a destra). Il riferimento del pendolo è tangente (`t`) e radiale verso il perno (`n`): la tensione usa `normal` e il peso è scomposto in quel riferimento.

```physics
{
  "xlim": [0, 8], "ylim": [0, 5],
  "params": { "theta": { "min": -60, "max": 60, "step": 1, "val": 30, "unit": "deg", "label": "θ" } },
  "objects": [
    { "id": "p", "type": "pendulum", "pivot": [4, 4.7], "length": 3, "theta": "theta", "angleLabel": "\\theta" },
    { "id": "P", "type": "force", "on": "p", "dir": "down", "mag": 10, "label": "\\vec P" },
    { "type": "force", "on": "p", "dir": "normal", "mag": "10*cos(theta)", "label": "\\vec T" },
    { "type": "decompose", "vector": "P", "frame": "p" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8], "ylim": [0, 5],
>   "params": { "theta": { "min": -60, "max": 60, "step": 1, "val": 30, "unit": "deg", "label": "θ" } },
>   "objects": [
>     { "id": "p", "type": "pendulum", "pivot": [4, 4.7], "length": 3, "theta": "theta", "angleLabel": "\\theta" },
>     { "id": "P", "type": "force", "on": "p", "dir": "down", "mag": 10, "label": "\\vec P" },
>     { "type": "force", "on": "p", "dir": "normal", "mag": "10*cos(theta)", "label": "\\vec T" },
>     { "type": "decompose", "vector": "P", "frame": "p" }
>   ]
> }
> ```

## 11. Molla e forza elastica

Il blocco si sposta con lo slider `x` (posizione in metri lungo il suolo con `posUnit`); la forza elastica è data per componenti con `vec`. La quota misura lo spostamento dalla posizione di equilibrio.

```physics
{
  "xlim": [0, 7], "ylim": [0, 2.6],
  "params": { "x": { "min": -1.2, "max": 1.2, "step": 0.05, "val": 0.8, "unit": "m" }, "k": { "min": 5, "max": 20, "val": 10, "unit": "N/m" } },
  "objects": [
    { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
    { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.8 },
    { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "label": "$m$" },
    { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9 },
    { "type": "force", "on": "A", "vec": ["-k*x", 0], "label": "\\vec F_{el}", "showValue": true, "show": "abs(x) > 0.01" },
    { "type": "path", "points": [[3.5, 0.5], [3.5, 2.2]], "dash": "4 4" },
    { "type": "dimension", "from": [3.5, 1.7], "to": ["3.5 + x", 1.7], "offset": 0.25, "label": "$x$", "show": "abs(x) > 0.05" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 2.6],
>   "params": { "x": { "min": -1.2, "max": 1.2, "step": 0.05, "val": 0.8, "unit": "m" }, "k": { "min": 5, "max": 20, "val": 10, "unit": "N/m" } },
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
>     { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.8 },
>     { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "label": "$m$" },
>     { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9 },
>     { "type": "force", "on": "A", "vec": ["-k*x", 0], "label": "\\vec F_{el}", "showValue": true, "show": "abs(x) > 0.01" },
>     { "type": "path", "points": [[3.5, 0.5], [3.5, 2.2]], "dash": "4 4" },
>     { "type": "dimension", "from": [3.5, 1.7], "to": ["3.5 + x", 1.7], "offset": 0.25, "label": "$x$", "show": "abs(x) > 0.05" }
>   ]
> }
> ```

## 12. Asta incernierata e disco

L'asta ha il perno all'inizio (`pivot`); le forze si applicano a punti dell'asta (`r.end`, `r.point(0.5)`). Il disco mostra la rotazione con un raggio marcato.

```physics
{
  "xlim": [0, 9], "ylim": [0, 4],
  "objects": [
    { "type": "hinge", "at": [1, 2] },
    { "id": "r", "type": "rod", "from": [1, 2], "to": [5, 2.8], "pivot": "start" },
    { "type": "force", "on": "r", "at": "r.end", "dir": "down", "mag": 5, "label": "\\vec F" },
    { "type": "force", "on": "r", "at": "r.point(0.5)", "dir": "down", "mag": 8, "label": "\\vec P" },
    { "type": "angle", "at": "r.start", "from": "right", "to": "toward:r.end", "radius": 46 },
    { "id": "d", "type": "disk", "at": [7.3, 2], "radius": 0.9, "rotation": 40, "label": "disco" },
    { "type": "velocity", "at": "d.rim(130)", "dir": 220, "mag": 1, "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 4],
>   "objects": [
>     { "type": "hinge", "at": [1, 2] },
>     { "id": "r", "type": "rod", "from": [1, 2], "to": [5, 2.8], "pivot": "start" },
>     { "type": "force", "on": "r", "at": "r.end", "dir": "down", "mag": 5, "label": "\\vec F" },
>     { "type": "force", "on": "r", "at": "r.point(0.5)", "dir": "down", "mag": 8, "label": "\\vec P" },
>     { "type": "angle", "at": "r.start", "from": "right", "to": "toward:r.end", "radius": 46 },
>     { "id": "d", "type": "disk", "at": [7.3, 2], "radius": 0.9, "rotation": 40, "label": "disco" },
>     { "type": "velocity", "at": "d.rim(130)", "dir": 220, "mag": 1, "label": "\\vec v" }
>   ]
> }
> ```

## 13. Moto parabolico: traiettoria e componenti

La traiettoria è un `path` parametrico in `t`; le velocità in tre istanti sono scomposte sugli assi con la scorciatoia `"decompose": true`.

```physics
{
  "xlim": [0, 10], "ylim": [0, 4.2], "grid": true,
  "params": { "v0": { "min": 6, "max": 11, "val": 9, "unit": "m/s", "label": "v₀" }, "a": { "min": 20, "max": 70, "val": 45, "unit": "deg" } },
  "objects": [
    { "type": "ground", "from": [0, 0], "to": [10, 0] },
    { "type": "path", "parametric": { "x": "v0*cos(a)*t", "y": "v0*sin(a)*t - g*t^2/2", "t": [0, "2*v0*sin(a)/g"] }, "dash": "5 4" },
    { "type": "velocity", "at": [0, 0], "vec": ["v0*cos(a)", "v0*sin(a)"], "label": "\\vec v_0", "decompose": true, "scale": 0.16 },
    { "type": "velocity", "at": ["v0*cos(a)*0.9", "v0*sin(a)*0.9 - g*0.81/2"], "vec": ["v0*cos(a)", "v0*sin(a) - g*0.9"], "scale": 0.16 },
    { "type": "particle", "at": ["v0*cos(a)*0.9", "v0*sin(a)*0.9 - g*0.81/2"], "radius": 4 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 10], "ylim": [0, 4.2], "grid": true,
>   "params": { "v0": { "min": 6, "max": 11, "val": 9, "unit": "m/s", "label": "v₀" }, "a": { "min": 20, "max": 70, "val": 45, "unit": "deg" } },
>   "objects": [
>     { "type": "ground", "from": [0, 0], "to": [10, 0] },
>     { "type": "path", "parametric": { "x": "v0*cos(a)*t", "y": "v0*sin(a)*t - g*t^2/2", "t": [0, "2*v0*sin(a)/g"] }, "dash": "5 4" },
>     { "type": "velocity", "at": [0, 0], "vec": ["v0*cos(a)", "v0*sin(a)"], "label": "\\vec v_0", "decompose": true, "scale": 0.16 },
>     { "type": "velocity", "at": ["v0*cos(a)*0.9", "v0*sin(a)*0.9 - g*0.81/2"], "vec": ["v0*cos(a)", "v0*sin(a) - g*0.9"], "scale": 0.16 },
>     { "type": "particle", "at": ["v0*cos(a)*0.9", "v0*sin(a)*0.9 - g*0.81/2"], "radius": 4 }
>   ]
> }
> ```

## 14. Riferimenti personalizzati, angoli e centro di massa

Un `frame` disegna una coppia di assi ruotati; `decompose` usa quegli assi. L'angolo tra tre punti si indica con `points`; `com` segna il centro di massa pesato.

```physics
{
  "xlim": [0, 9], "ylim": [0, 4],
  "objects": [
    { "id": "F1", "type": "frame", "origin": [2, 1.2], "angle": 20, "labels": ["x'", "y'"], "length": 1.9 },
    { "id": "F", "type": "force", "at": [2, 1.2], "dir": 65, "mag": 10, "label": "\\vec F" },
    { "type": "decompose", "vector": "F", "frame": "F1", "showAngle": "x", "angleLabel": "\\varphi" },
    { "id": "A", "type": "ball", "at": [5.5, 1], "radius": 0.35, "mass": 1, "label": "1" },
    { "id": "B", "type": "ball", "at": [8, 2.8], "radius": 0.5, "mass": 3, "label": "3" },
    { "type": "com", "of": ["A", "B"], "label": "CM" },
    { "type": "angle", "points": ["B", "A", [8, 1]], "showValue": true }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 4],
>   "objects": [
>     { "id": "F1", "type": "frame", "origin": [2, 1.2], "angle": 20, "labels": ["x'", "y'"], "length": 1.9 },
>     { "id": "F", "type": "force", "at": [2, 1.2], "dir": 65, "mag": 10, "label": "\\vec F" },
>     { "type": "decompose", "vector": "F", "frame": "F1", "showAngle": "x", "angleLabel": "\\varphi" },
>     { "id": "A", "type": "ball", "at": [5.5, 1], "radius": 0.35, "mass": 1, "label": "1" },
>     { "id": "B", "type": "ball", "at": [8, 2.8], "radius": 0.5, "mass": 3, "label": "3" },
>     { "type": "com", "of": ["A", "B"], "label": "CM" },
>     { "type": "angle", "points": ["B", "A", [8, 1]], "showValue": true }
>   ]
> }
> ```

## 15. Forze automatiche, pulsanti e corpo libero

Il blocco ha `"forces": "auto"`: peso, normale e attrito (c'è `mu`) sono generati e nascosti con `override`. I pulsanti mostrano forze, scomposizione e risultante; il riquadro sotto è il diagramma di corpo libero. Si può trascinare il blocco lungo il piano; con un'inclinazione oltre $\arctan\mu \approx 31°$ l'attrito statico non basta più e la risultante non è nulla.

```physics
{
  "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.09,
  "params": {
    "u": { "min": 0.25, "max": 0.85, "step": 0.01, "val": 0.5, "label": "posizione" },
    "alpha": { "min": 10, "max": 40, "step": 1, "val": 25, "unit": "deg", "label": "α" }
  },
  "controls": [
    { "type": "reveal", "label": "Mostra forze", "targets": ["A.*"] },
    { "type": "reveal", "label": "Mostra scomposizione", "targets": ["type:decompose"] },
    { "type": "reveal", "label": "Mostra risultante", "targets": ["R"] }
  ],
  "objects": [
    { "type": "ground", "y": 0.3 },
    { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 7.2 },
    { "id": "A", "type": "block", "on": "s", "pos": "u", "size": [1.4, 0.8], "mass": 2, "mu": 0.6,
      "forces": "auto", "override": { "*": { "hidden": true } }, "drag": "u" },
    { "type": "decompose", "vector": "A.P", "frame": "s", "hidden": true },
    { "id": "R", "type": "resultant", "on": "A", "hidden": true },
    { "type": "angle", "of": "s", "label": "\\alpha" },
    { "type": "fbd", "of": "A", "label": "Corpo libero del blocco" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.09,
>   "params": {
>     "u": { "min": 0.25, "max": 0.85, "step": 0.01, "val": 0.5, "label": "posizione" },
>     "alpha": { "min": 10, "max": 40, "step": 1, "val": 25, "unit": "deg", "label": "α" }
>   },
>   "controls": [
>     { "type": "reveal", "label": "Mostra forze", "targets": ["A.*"] },
>     { "type": "reveal", "label": "Mostra scomposizione", "targets": ["type:decompose"] },
>     { "type": "reveal", "label": "Mostra risultante", "targets": ["R"] }
>   ],
>   "objects": [
>     { "type": "ground", "y": 0.3 },
>     { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 7.2 },
>     { "id": "A", "type": "block", "on": "s", "pos": "u", "size": [1.4, 0.8], "mass": 2, "mu": 0.6,
>       "forces": "auto", "override": { "*": { "hidden": true } }, "drag": "u" },
>     { "type": "decompose", "vector": "A.P", "frame": "s", "hidden": true },
>     { "id": "R", "type": "resultant", "on": "A", "hidden": true },
>     { "type": "angle", "of": "s", "label": "\\alpha" },
>     { "type": "fbd", "of": "A", "label": "Corpo libero del blocco" }
>   ]
> }
> ```

## 16. Blocchi impilati: azione e reazione

Il blocco $m$ è appoggiato su $M$: $M$ riceve da $m$ la spinta $\vec N'_B$, e `pairs` colora allo stesso modo le due forze della coppia. Nella scena le forze sono nascoste; ogni diagramma di corpo libero ha il suo pulsante (`"button": true`) e mostra tutte le forze del corpo (`"forces": "all"`), con la sua forma (`"shape": true`).

```physics
{
  "xlim": [0, 8], "ylim": [0, 3.6], "forceScale": 0.035,
  "objects": [
    { "id": "g", "type": "ground", "y": 0.3 },
    { "id": "A", "type": "block", "on": "g", "pos": 0.45, "size": [2.6, 1], "mass": 5, "label": "$M$",
      "forces": "auto", "override": { "*": { "hidden": true } } },
    { "id": "B", "type": "block", "on": "A", "size": [1.2, 0.7], "mass": 2, "label": "$m$",
      "forces": "auto", "override": { "*": { "hidden": true } } },
    { "type": "pairs", "between": ["A", "B"] },
    { "type": "fbd", "of": "A", "shape": true, "forces": "all", "button": true, "label": "Corpo libero di M" },
    { "type": "fbd", "of": "B", "shape": true, "forces": "all", "button": true, "label": "Corpo libero di m" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8], "ylim": [0, 3.6], "forceScale": 0.035,
>   "objects": [
>     { "id": "g", "type": "ground", "y": 0.3 },
>     { "id": "A", "type": "block", "on": "g", "pos": 0.45, "size": [2.6, 1], "mass": 5, "label": "$M$",
>       "forces": "auto", "override": { "*": { "hidden": true } } },
>     { "id": "B", "type": "block", "on": "A", "size": [1.2, 0.7], "mass": 2, "label": "$m$",
>       "forces": "auto", "override": { "*": { "hidden": true } } },
>     { "type": "pairs", "between": ["A", "B"] },
>     { "type": "fbd", "of": "A", "shape": true, "forces": "all", "button": true, "label": "Corpo libero di M" },
>     { "type": "fbd", "of": "B", "shape": true, "forces": "all", "button": true, "label": "Corpo libero di m" }
>   ]
> }
> ```

## 17. Pendolo trascinabile e risultante

Si trascina la massa: `"drag": "theta"` cambia l'angolo come lo slider. Peso e tensione sono automatici; la risultante è tangente alla traiettoria e vale $mg\sin\theta$.

```physics
{
  "xlim": [0, 8], "ylim": [0, 5],
  "params": { "theta": { "min": -60, "max": 60, "step": 1, "val": 35, "unit": "deg", "label": "θ" } },
  "objects": [
    { "id": "p", "type": "pendulum", "pivot": [4, 4.7], "length": 3, "theta": "theta", "angleLabel": "\\theta",
      "mass": 1, "forces": "auto", "drag": "theta" },
    { "type": "resultant", "on": "p", "showValue": true }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8], "ylim": [0, 5],
>   "params": { "theta": { "min": -60, "max": 60, "step": 1, "val": 35, "unit": "deg", "label": "θ" } },
>   "objects": [
>     { "id": "p", "type": "pendulum", "pivot": [4, 4.7], "length": 3, "theta": "theta", "angleLabel": "\\theta",
>       "mass": 1, "forces": "auto", "drag": "theta" },
>     { "type": "resultant", "on": "p", "showValue": true }
>   ]
> }
> ```

## 18. Molla con forza automatica e pulsante

La forza elastica è generata dalla molla (`k` e `rest`). Il blocco si trascina lungo il suolo; il pulsante cambia la costante elastica.

```physics
{
  "xlim": [0, 7], "ylim": [0, 2.6],
  "params": {
    "x": { "min": -1.2, "max": 1.2, "step": 0.05, "val": 0.8, "unit": "m" },
    "k": { "min": 5, "max": 25, "val": 8, "unit": "N/m" }
  },
  "controls": [ { "type": "toggle", "label": "Molla rigida", "param": "k", "on": 20, "off": 8 } ],
  "objects": [
    { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
    { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.8 },
    { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "label": "$m$",
      "forces": "auto", "exclude": ["P", "N"], "override": { "Fel": { "showValue": true } }, "drag": "x" },
    { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
    { "type": "path", "points": [[3.5, 0.5], [3.5, 2.2]], "dash": "4 4" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 2.6],
>   "params": {
>     "x": { "min": -1.2, "max": 1.2, "step": 0.05, "val": 0.8, "unit": "m" },
>     "k": { "min": 5, "max": 25, "val": 8, "unit": "N/m" }
>   },
>   "controls": [ { "type": "toggle", "label": "Molla rigida", "param": "k", "on": 20, "off": 8 } ],
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
>     { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.8 },
>     { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "label": "$m$",
>       "forces": "auto", "exclude": ["P", "N"], "override": { "Fel": { "showValue": true } }, "drag": "x" },
>     { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
>     { "type": "path", "points": [[3.5, 0.5], [3.5, 2.2]], "dash": "4 4" }
>   ]
> }
> ```

## 19. Tavolo e carrucola con forze automatiche

Le tensioni seguono la fune e valgono, in modo indicativo, il peso della massa appesa; con `"applyAt": "center"` le forze partono tutte dal centro dei blocchi.

```physics
{
  "xlim": [0, 7], "ylim": [0, 4], "applyAt": "center", "forceScale": 0.025,
  "objects": [
    { "type": "ground", "y": 0.2 },
    { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
    { "id": "A", "type": "block", "on": "t", "pos": 0.45, "size": [1, 0.6], "mass": 3, "label": "$m_1$", "forces": "auto" },
    { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
    { "id": "B", "type": "block", "at": [5.6, 1.5], "size": [0.6, 0.6], "mass": 2, "label": "$m_2$", "forces": "auto" },
    { "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 4], "applyAt": "center", "forceScale": 0.025,
>   "objects": [
>     { "type": "ground", "y": 0.2 },
>     { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
>     { "id": "A", "type": "block", "on": "t", "pos": 0.45, "size": [1, 0.6], "mass": 3, "label": "$m_1$", "forces": "auto" },
>     { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
>     { "id": "B", "type": "block", "at": [5.6, 1.5], "size": [0.6, 0.6], "mass": 2, "label": "$m_2$", "forces": "auto" },
>     { "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] }
>   ]
> }
> ```

## 20. Moto parabolico con orologio

Moto analitico in $t$; velocità e accelerazione della pallina sono calcolate dal suo moto, la traccia compare man mano. `stopWhen` ferma il moto quando la pallina torna al suolo.

```physics
{
  "xlim": [0, 10], "ylim": [0, 4.5], "grid": true,
  "params": {
    "v0": { "min": 5, "max": 10, "val": 8, "unit": "m/s", "label": "v₀" },
    "a": { "min": 15, "max": 75, "val": 50, "unit": "deg", "label": "α" }
  },
  "time": { "max": 3, "stopWhen": "v0*sin(a)*t - g*t^2/2 < 0" },
  "objects": [
    { "type": "ground", "from": [0, 0], "to": [10, 0] },
    { "id": "B", "type": "ball", "radius": 0.15, "at": ["v0*cos(a)*t", "v0*sin(a)*t - g*t^2/2"] },
    { "type": "trace", "of": "B" },
    { "type": "velocity", "on": "B", "label": "\\vec v", "decompose": true },
    { "type": "acceleration", "on": "B", "label": "\\vec g" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 10], "ylim": [0, 4.5], "grid": true,
>   "params": {
>     "v0": { "min": 5, "max": 10, "val": 8, "unit": "m/s", "label": "v₀" },
>     "a": { "min": 15, "max": 75, "val": 50, "unit": "deg", "label": "α" }
>   },
>   "time": { "max": 3, "stopWhen": "v0*sin(a)*t - g*t^2/2 < 0" },
>   "objects": [
>     { "type": "ground", "from": [0, 0], "to": [10, 0] },
>     { "id": "B", "type": "ball", "radius": 0.15, "at": ["v0*cos(a)*t", "v0*sin(a)*t - g*t^2/2"] },
>     { "type": "trace", "of": "B" },
>     { "type": "velocity", "on": "B", "label": "\\vec v", "decompose": true },
>     { "type": "acceleration", "on": "B", "label": "\\vec g" }
>   ]
> }
> ```

## 21. Pallina che rimbalza (equazioni del moto ed eventi)

Lo stato è integrato numericamente; l'evento inverte la velocità verticale, moltiplicata per il coefficiente di restituzione $e$, nell'istante esatto dell'urto.

```physics
{
  "xlim": [0, 6], "ylim": [0, 4],
  "params": { "e": { "min": 0.75, "max": 1, "step": 0.05, "val": 0.85 } },
  "state": { "x": 0.5, "y": 3.5, "vx": 1.1, "vy": 0 },
  "ode": { "x": "vx", "y": "vy", "vx": "0", "vy": "-g" },
  "events": [ { "when": "y < 0.2", "set": { "vy": "-e*vy" } } ],
  "time": { "max": 4.5, "loop": true },
  "objects": [
    { "type": "ground", "from": [0, 0], "to": [6, 0] },
    { "id": "B", "type": "ball", "radius": 0.2, "at": ["x", "y"] },
    { "type": "trace", "of": "B" },
    { "type": "velocity", "on": "B", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 6], "ylim": [0, 4],
>   "params": { "e": { "min": 0.75, "max": 1, "step": 0.05, "val": 0.85 } },
>   "state": { "x": 0.5, "y": 3.5, "vx": 1.1, "vy": 0 },
>   "ode": { "x": "vx", "y": "vy", "vx": "0", "vy": "-g" },
>   "events": [ { "when": "y < 0.2", "set": { "vy": "-e*vy" } } ],
>   "time": { "max": 4.5, "loop": true },
>   "objects": [
>     { "type": "ground", "from": [0, 0], "to": [6, 0] },
>     { "id": "B", "type": "ball", "radius": 0.2, "at": ["x", "y"] },
>     { "type": "trace", "of": "B" },
>     { "type": "velocity", "on": "B", "label": "\\vec v" }
>   ]
> }
> ```

## 22. Pendolo: grandi oscillazioni e approssimazione

Il pendolo pieno segue l'equazione $\ddot\theta = -\frac{g}{L}\sin\theta$; quello trasparente l'approssimazione delle piccole oscillazioni $\theta_0\cos(\sqrt{g/L}\,t)$. Con un angolo iniziale grande si separano.

```physics
{
  "xlim": [0, 8], "ylim": [0, 5],
  "params": {
    "th0": { "min": 5, "max": 170, "step": 5, "val": 60, "unit": "deg", "label": "θ₀" },
    "L": { "min": 1, "max": 3.5, "step": 0.1, "val": 3, "unit": "m" }
  },
  "state": { "theta": "th0", "omega": 0 },
  "ode": { "theta": "omega", "omega": "-g/L*sin(theta)" },
  "time": { "max": 12, "loop": true },
  "objects": [
    { "type": "pendulum", "pivot": [4, 4.6], "length": "L", "theta": "th0*cos(sqrt(g/L)*t)", "opacity": 0.35, "showVertical": false },
    { "id": "p", "type": "pendulum", "pivot": [4, 4.6], "length": "L", "theta": "theta" },
    { "type": "velocity", "on": "p", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8], "ylim": [0, 5],
>   "params": {
>     "th0": { "min": 5, "max": 170, "step": 5, "val": 60, "unit": "deg", "label": "θ₀" },
>     "L": { "min": 1, "max": 3.5, "step": 0.1, "val": 3, "unit": "m" }
>   },
>   "state": { "theta": "th0", "omega": 0 },
>   "ode": { "theta": "omega", "omega": "-g/L*sin(theta)" },
>   "time": { "max": 12, "loop": true },
>   "objects": [
>     { "type": "pendulum", "pivot": [4, 4.6], "length": "L", "theta": "th0*cos(sqrt(g/L)*t)", "opacity": 0.35, "showVertical": false },
>     { "id": "p", "type": "pendulum", "pivot": [4, 4.6], "length": "L", "theta": "theta" },
>     { "type": "velocity", "on": "p", "label": "\\vec v" }
>   ]
> }
> ```

## 23. Moto circolare uniforme

Velocità tangente e accelerazione centripeta, calcolate dal moto; la durata è un periodo.

```physics
{
  "xlim": [-3, 3], "ylim": [-3, 3], "aspectRatio": "1:1",
  "params": { "w": { "min": 0.5, "max": 3, "step": 0.1, "val": 1.2, "unit": "rad/s", "label": "ω" }, "R": { "min": 1, "max": 2.5, "val": 2, "unit": "m" } },
  "time": { "max": "2*pi/w", "loop": true },
  "objects": [
    { "type": "path", "arc": { "center": [0, 0], "radius": "R" }, "dash": "3 5" },
    { "type": "particle", "at": [0, 0], "radius": 3 },
    { "id": "P", "type": "ball", "radius": 0.12, "at": ["R*cos(w*t)", "R*sin(w*t)"] },
    { "type": "velocity", "on": "P", "label": "\\vec v" },
    { "type": "acceleration", "on": "P", "label": "\\vec a_c" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3, 3], "ylim": [-3, 3], "aspectRatio": "1:1",
>   "params": { "w": { "min": 0.5, "max": 3, "step": 0.1, "val": 1.2, "unit": "rad/s", "label": "ω" }, "R": { "min": 1, "max": 2.5, "val": 2, "unit": "m" } },
>   "time": { "max": "2*pi/w", "loop": true },
>   "objects": [
>     { "type": "path", "arc": { "center": [0, 0], "radius": "R" }, "dash": "3 5" },
>     { "type": "particle", "at": [0, 0], "radius": 3 },
>     { "id": "P", "type": "ball", "radius": 0.12, "at": ["R*cos(w*t)", "R*sin(w*t)"] },
>     { "type": "velocity", "on": "P", "label": "\\vec v" },
>     { "type": "acceleration", "on": "P", "label": "\\vec a_c" }
>   ]
> }
> ```

## 24. Diagramma del moto (statico)

Senza `"time"` la scena è una figura: le copie del carrello ogni 0.5 s mostrano un moto uniformemente accelerato: gli spostamenti crescono ogni volta della stessa quantità, e così la velocità. Il carrello stesso è nascosto.

```physics
{
  "xlim": [0, 10], "ylim": [0, 2.5],
  "objects": [
    { "id": "g", "type": "ground", "from": [0, 0.3], "to": [10, 0.3] },
    { "id": "C", "type": "cart", "on": "g", "pos": "0.6 + 1.2*t + 0.8*t^2", "posUnit": "m", "size": [0.6, 0.3], "hidden": true },
    { "type": "ghosts", "of": "C", "every": 0.5, "from": 0, "to": 2.5, "vectors": ["velocity"], "labels": "t", "opacity": 0.7 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 10], "ylim": [0, 2.5],
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0, 0.3], "to": [10, 0.3] },
>     { "id": "C", "type": "cart", "on": "g", "pos": "0.6 + 1.2*t + 0.8*t^2", "posUnit": "m", "size": [0.6, 0.3], "hidden": true },
>     { "type": "ghosts", "of": "C", "every": 0.5, "from": 0, "to": 2.5, "vectors": ["velocity"], "labels": "t", "opacity": 0.7 }
>   ]
> }
> ```

## 25. Oscillatore smorzato

Molla con attrito viscoso: $\ddot x = -\frac{k}{m}x - \frac{b}{m}\dot x$. La forza elastica è automatica e segue il moto.

```physics
{
  "xlim": [0, 7], "ylim": [0, 2.4],
  "params": {
    "k": { "min": 5, "max": 30, "val": 12, "unit": "N/m" },
    "b": { "min": 0, "max": 3, "step": 0.1, "val": 0.6, "unit": "kg/s" },
    "m": { "min": 0.5, "max": 3, "val": 1, "unit": "kg" }
  },
  "state": { "x": 1, "v": 0 },
  "ode": { "x": "v", "v": "-k/m*x - b/m*v" },
  "time": { "max": 15 },
  "objects": [
    { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
    { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.6 },
    { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "mass": "m",
      "forces": "auto", "exclude": ["P", "N"] },
    { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
    { "type": "velocity", "on": "A", "label": "\\vec v" },
    { "type": "path", "points": [[3.5, 0.5], [3.5, 2.1]], "dash": "4 4" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 2.4],
>   "params": {
>     "k": { "min": 5, "max": 30, "val": 12, "unit": "N/m" },
>     "b": { "min": 0, "max": 3, "step": 0.1, "val": 0.6, "unit": "kg/s" },
>     "m": { "min": 0.5, "max": 3, "val": 1, "unit": "kg" }
>   },
>   "state": { "x": 1, "v": 0 },
>   "ode": { "x": "v", "v": "-k/m*x - b/m*v" },
>   "time": { "max": 15 },
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0.5, 0.5], "to": [7, 0.5] },
>     { "id": "w", "type": "wall", "at": [0.5, 0.5], "height": 1.6 },
>     { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "mass": "m",
>       "forces": "auto", "exclude": ["P", "N"] },
>     { "type": "spring", "from": [0.5, 0.8], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
>     { "type": "velocity", "on": "A", "label": "\\vec v" },
>     { "type": "path", "points": [[3.5, 0.5], [3.5, 2.1]], "dash": "4 4" }
>   ]
> }
> ```

## 26. Oscillatore: grafici, energia e valori

Massa e molla senza attrito. Il grafico della posizione è a destra della scena (sotto, su schermi stretti); energie e piano delle fasi sono in schede. Sotto la scena: i valori del momento e le barre dell'energia, con la stessa scala per tutto il moto. Il cursore dei grafici segue il tempo.

```physics
{
  "xlim": [0, 7], "ylim": [0, 1.8],
  "params": {
    "k": { "min": 5, "max": 30, "val": 12, "unit": "N/m" },
    "m": { "min": 0.5, "max": 3, "val": 1, "unit": "kg" }
  },
  "state": { "x": 1, "v": 0 },
  "ode": { "x": "v", "v": "-k/m*x" },
  "time": { "max": 8, "loop": true },
  "objects": [
    { "id": "g", "type": "ground", "from": [0.5, 0.4], "to": [7, 0.4] },
    { "type": "wall", "at": [0.5, 0.4], "height": 1.2 },
    { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "mass": "m" },
    { "type": "spring", "from": [0.5, 0.7], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
    { "type": "energy", "of": "A", "bars": ["K", "Uel"], "total": true }
  ],
  "readouts": ["t", { "label": "x", "value": "x", "unit": "m" }, { "label": "v", "value": "v", "unit": "m/s" }],
  "graphs": [
    { "y": "x", "label": "Posizione", "axisLabels": ["t (s)", "x (m)"], "position": "right" },
    { "y": ["0.5*m*v^2", "0.5*k*x^2", "0.5*m*v^2 + 0.5*k*x^2"], "legend": ["K", "U", "E"],
      "label": "Energie", "axisLabels": ["t (s)", "E (J)"], "position": "tabs" },
    { "x": "x", "y": "v", "label": "Piano delle fasi", "axisLabels": ["x (m)", "v (m/s)"], "aspectRatio": 1.6, "position": "tabs" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 1.8],
>   "params": {
>     "k": { "min": 5, "max": 30, "val": 12, "unit": "N/m" },
>     "m": { "min": 0.5, "max": 3, "val": 1, "unit": "kg" }
>   },
>   "state": { "x": 1, "v": 0 },
>   "ode": { "x": "v", "v": "-k/m*x" },
>   "time": { "max": 8, "loop": true },
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0.5, 0.4], "to": [7, 0.4] },
>     { "type": "wall", "at": [0.5, 0.4], "height": 1.2 },
>     { "id": "A", "type": "block", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [0.8, 0.6], "mass": "m" },
>     { "type": "spring", "from": [0.5, 0.7], "to": "A.left", "coils": 9, "k": "k", "rest": 2.6 },
>     { "type": "energy", "of": "A", "bars": ["K", "Uel"], "total": true }
>   ],
>   "readouts": ["t", { "label": "x", "value": "x", "unit": "m" }, { "label": "v", "value": "v", "unit": "m/s" }],
>   "graphs": [
>     { "y": "x", "label": "Posizione", "axisLabels": ["t (s)", "x (m)"], "position": "right" },
>     { "y": ["0.5*m*v^2", "0.5*k*x^2", "0.5*m*v^2 + 0.5*k*x^2"], "legend": ["K", "U", "E"],
>       "label": "Energie", "axisLabels": ["t (s)", "E (J)"], "position": "tabs" },
>     { "x": "x", "y": "v", "label": "Piano delle fasi", "axisLabels": ["x (m)", "v (m/s)"], "aspectRatio": 1.6, "position": "tabs" }
>   ]
> }
> ```

## 27. Lancio verso l'alto con attrito dell'aria

Con l'attrito dell'aria l'energia meccanica diminuisce: la barra $Q$ è l'energia persa. Il livello zero di $U_g$ (linea tratteggiata) si trascina con il mouse: cambia $U_g$ ma non le differenze.

```physics
{
  "xlim": [0, 6], "ylim": [0, 4.5], "aspectRatio": "4:3",
  "params": {
    "v0": { "min": 4, "max": 10, "step": 0.5, "val": 8, "unit": "m/s" },
    "c": { "min": 0, "max": 0.1, "step": 0.005, "val": 0.03, "unit": "kg/m", "label": "attrito dell'aria" },
    "h0": { "min": 0, "max": 4, "step": 0.1, "val": 0, "unit": "m", "label": "livello zero" }
  },
  "state": { "y": 0.2, "v": "v0" },
  "ode": { "y": "v", "v": "-g - c/0.5*v*abs(v)" },
  "time": { "max": 4, "stopWhen": "y < 0.2" },
  "objects": [
    { "type": "ground", "y": 0 },
    { "id": "A", "type": "ball", "at": [2, "y"], "radius": 0.2, "mass": 0.5 },
    { "type": "velocity", "on": "A", "label": "\\vec v" },
    { "type": "trace", "of": "A", "dash": "2 4" },
    { "type": "energy", "of": "A", "bars": ["K", "Ug", "Q"], "total": true, "drag": "h0" }
  ],
  "readouts": ["t", { "label": "v", "value": "A.speed", "digits": 1 }, { "label": "h", "value": "A.y", "unit": "m", "digits": 2 }]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 6], "ylim": [0, 4.5], "aspectRatio": "4:3",
>   "params": {
>     "v0": { "min": 4, "max": 10, "step": 0.5, "val": 8, "unit": "m/s" },
>     "c": { "min": 0, "max": 0.1, "step": 0.005, "val": 0.03, "unit": "kg/m", "label": "attrito dell'aria" },
>     "h0": { "min": 0, "max": 4, "step": 0.1, "val": 0, "unit": "m", "label": "livello zero" }
>   },
>   "state": { "y": 0.2, "v": "v0" },
>   "ode": { "y": "v", "v": "-g - c/0.5*v*abs(v)" },
>   "time": { "max": 4, "stopWhen": "y < 0.2" },
>   "objects": [
>     { "type": "ground", "y": 0 },
>     { "id": "A", "type": "ball", "at": [2, "y"], "radius": 0.2, "mass": 0.5 },
>     { "type": "velocity", "on": "A", "label": "\\vec v" },
>     { "type": "trace", "of": "A", "dash": "2 4" },
>     { "type": "energy", "of": "A", "bars": ["K", "Ug", "Q"], "total": true, "drag": "h0" }
>   ],
>   "readouts": ["t", { "label": "v", "value": "A.speed", "digits": 1 }, { "label": "h", "value": "A.y", "unit": "m", "digits": 2 }]
> }
> ```

## 28. Moto lungo una curva (`follow`)

Il blocco segue la circonferenza con $s = v_0 t + \tfrac12 a t^2$ e ruota con la curva. L'accelerazione, scomposta nel riferimento del blocco, ha una parte tangenziale costante e una centripeta $v^2/R$ che cresce: il grafico si disegna man mano.

```physics
{
  "xlim": [-3.2, 3.2], "ylim": [-2.7, 2.7], "aspectRatio": "4:3",
  "params": {
    "v0": { "min": 0, "max": 3, "step": 0.1, "val": 0.5, "unit": "m/s" },
    "a": { "min": 0, "max": 1, "step": 0.05, "val": 0.4, "unit": "m/s²", "label": "a tangenziale" }
  },
  "time": { "max": 4, "loop": true },
  "objects": [
    { "id": "r", "type": "path", "arc": { "center": [0, 0], "radius": 2.2 }, "dash": "3 5" },
    { "type": "particle", "at": [0, 0], "radius": 3 },
    { "id": "C", "type": "block", "size": [0.6, 0.35], "follow": "r", "s": "v0*t + a*t^2/2", "orient": "tangent" },
    { "type": "velocity", "on": "C", "label": "\\vec v" },
    { "id": "ac", "type": "acceleration", "on": "C", "label": "\\vec a" },
    { "type": "decompose", "vector": "ac", "frame": "C", "labels": ["$a_t$", "$a_c$"] }
  ],
  "readouts": [{ "label": "v", "value": "C.speed", "digits": 2 }, { "label": "a", "value": "C.acc", "digits": 2 }],
  "graphs": [
    { "y": ["C.speed^2/2.2", "a"], "legend": ["a_c = v²/R", "a_t"], "label": "Accelerazione", "axisLabels": ["t (s)", "a (m/s²)"], "progressive": true, "position": "right" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3.2, 3.2], "ylim": [-2.7, 2.7], "aspectRatio": "4:3",
>   "params": {
>     "v0": { "min": 0, "max": 3, "step": 0.1, "val": 0.5, "unit": "m/s" },
>     "a": { "min": 0, "max": 1, "step": 0.05, "val": 0.4, "unit": "m/s²", "label": "a tangenziale" }
>   },
>   "time": { "max": 4, "loop": true },
>   "objects": [
>     { "id": "r", "type": "path", "arc": { "center": [0, 0], "radius": 2.2 }, "dash": "3 5" },
>     { "type": "particle", "at": [0, 0], "radius": 3 },
>     { "id": "C", "type": "block", "size": [0.6, 0.35], "follow": "r", "s": "v0*t + a*t^2/2", "orient": "tangent" },
>     { "type": "velocity", "on": "C", "label": "\\vec v" },
>     { "id": "ac", "type": "acceleration", "on": "C", "label": "\\vec a" },
>     { "type": "decompose", "vector": "ac", "frame": "C", "labels": ["$a_t$", "$a_c$"] }
>   ],
>   "readouts": [{ "label": "v", "value": "C.speed", "digits": 2 }, { "label": "a", "value": "C.acc", "digits": 2 }],
>   "graphs": [
>     { "y": ["C.speed^2/2.2", "a"], "legend": ["a_c = v²/R", "a_t"], "label": "Accelerazione", "axisLabels": ["t (s)", "a (m/s²)"], "progressive": true, "position": "right" }
>   ]
> }
> ```

## 29. Valori delle forze nelle espressioni

Le forze automatiche si leggono nelle espressioni: `A.N.mag` è il modulo della normale su `A`, `A.f.mag` quello dell'attrito. I valori partono nascosti e compaiono con il pulsante.

```physics
{
  "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.09,
  "params": { "alpha": { "min": 5, "max": 40, "val": 20, "unit": "deg", "label": "α" } },
  "controls": [{ "type": "reveal", "label": "Mostra i valori", "targets": ["type:readout"] }],
  "objects": [
    { "type": "ground", "y": 0.3 },
    { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 7.2 },
    { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1.4, 0.8], "mass": 2, "mu": 0.6, "forces": "auto" },
    { "type": "angle", "of": "s", "label": "\\alpha" }
  ],
  "readouts": [
    { "label": "P", "value": "A.P.mag", "unit": "N", "digits": 1, "hidden": true },
    { "label": "N", "value": "A.N.mag", "unit": "N", "digits": 1, "hidden": true },
    { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1, "hidden": true }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 5], "forceScale": 0.09,
>   "params": { "alpha": { "min": 5, "max": 40, "val": 20, "unit": "deg", "label": "α" } },
>   "controls": [{ "type": "reveal", "label": "Mostra i valori", "targets": ["type:readout"] }],
>   "objects": [
>     { "type": "ground", "y": 0.3 },
>     { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 7.2 },
>     { "id": "A", "type": "block", "on": "s", "pos": 0.5, "size": [1.4, 0.8], "mass": 2, "mu": 0.6, "forces": "auto" },
>     { "type": "angle", "of": "s", "label": "\\alpha" }
>   ],
>   "readouts": [
>     { "label": "P", "value": "A.P.mag", "unit": "N", "digits": 1, "hidden": true },
>     { "label": "N", "value": "A.N.mag", "unit": "N", "digits": 1, "hidden": true },
>     { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1, "hidden": true }
>   ]
> }
> ```

## 30. Auto in curva vista dall'alto

Con `"plane": "horizontal"` la scena è vista dall'alto: peso e normale sono perpendicolari al foglio (⊗ entra, ⊙ esce) e l'attrito è la forza centripeta che serve per curvare, $m v^2/R$. Aumentando la velocità o diminuendo $\mu$ la forza necessaria supera $\mu m g$: con `"skid": true` la macchina slitta e prosegue dritta.

```physics
{
  "plane": "horizontal",
  "xlim": [-18, 18], "ylim": [-18, 18], "aspectRatio": "1:1",
  "params": {
    "v": { "min": 5, "max": 20, "step": 0.5, "val": 10, "unit": "m/s" },
    "mu": { "min": 0.2, "max": 1, "step": 0.05, "val": 0.8, "label": "μ" }
  },
  "time": { "max": 12, "loop": true },
  "objects": [
    { "id": "r", "type": "road", "width": 7, "lanes": 2, "mu": "mu", "path": { "arc": { "center": [0, 0], "radius": 12 } } },
    { "type": "particle", "at": [0, 0], "radius": 3 },
    { "id": "C", "type": "car", "follow": "r", "s": "v*t", "orient": "tangent", "offset": -1.75, "mass": 1200, "forces": "auto", "skid": true },
    { "type": "velocity", "on": "C", "label": "\\vec v" },
    { "type": "label", "at": [0, -3], "text": "Serve più attrito di μmg: la macchina slitta", "show": "v^2/13.75 > mu*g", "color": "red" }
  ],
  "readouts": [
    { "label": "f (necessaria)", "value": "C.f.mag", "unit": "N", "digits": 0 },
    { "label": "μmg (massima)", "value": "mu*1200*g", "unit": "N", "digits": 0 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "plane": "horizontal",
>   "xlim": [-18, 18], "ylim": [-18, 18], "aspectRatio": "1:1",
>   "params": {
>     "v": { "min": 5, "max": 20, "step": 0.5, "val": 10, "unit": "m/s" },
>     "mu": { "min": 0.2, "max": 1, "step": 0.05, "val": 0.8, "label": "μ" }
>   },
>   "time": { "max": 12, "loop": true },
>   "objects": [
>     { "id": "r", "type": "road", "width": 7, "lanes": 2, "mu": "mu", "path": { "arc": { "center": [0, 0], "radius": 12 } } },
>     { "type": "particle", "at": [0, 0], "radius": 3 },
>     { "id": "C", "type": "car", "follow": "r", "s": "v*t", "orient": "tangent", "offset": -1.75, "mass": 1200, "forces": "auto", "skid": true },
>     { "type": "velocity", "on": "C", "label": "\\vec v" },
>     { "type": "label", "at": [0, -3], "text": "Serve più attrito di μmg: la macchina slitta", "show": "v^2/13.75 > mu*g", "color": "red" }
>   ],
>   "readouts": [
>     { "label": "f (necessaria)", "value": "C.f.mag", "unit": "N", "digits": 0 },
>     { "label": "μmg (massima)", "value": "mu*1200*g", "unit": "N", "digits": 0 }
>   ]
> }
> ```

## 31. Blocco tirato su un tavolo, visto dall'alto

L'attrito statico bilancia la forza $\vec F$ nel piano del tavolo. Con `"outOfPlane": "note"` peso e normale non sono disegnati ma elencati sotto la scena.

```physics
{
  "plane": "horizontal", "outOfPlane": "note",
  "xlim": [0, 8], "ylim": [0, 4.5], "forceScale": 0.12,
  "params": { "F": { "min": 0, "max": 15, "val": 8, "unit": "N" } },
  "objects": [
    { "type": "path", "points": [[0.5, 0.5], [7.5, 0.5], [7.5, 4], [0.5, 4], [0.5, 0.5]], "dash": "2 4" },
    { "id": "A", "type": "block", "at": [4, 2.2], "size": [1.4, 1], "mass": 2, "mu": 0.5, "forces": "auto",
      "add": [{ "id": "F", "dir": 30, "mag": "F", "label": "\\vec F" }] }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "plane": "horizontal", "outOfPlane": "note",
>   "xlim": [0, 8], "ylim": [0, 4.5], "forceScale": 0.12,
>   "params": { "F": { "min": 0, "max": 15, "val": 8, "unit": "N" } },
>   "objects": [
>     { "type": "path", "points": [[0.5, 0.5], [7.5, 0.5], [7.5, 4], [0.5, 4], [0.5, 0.5]], "dash": "2 4" },
>     { "id": "A", "type": "block", "at": [4, 2.2], "size": [1.4, 1], "mass": 2, "mu": 0.5, "forces": "auto",
>       "add": [{ "id": "F", "dir": 30, "mag": "F", "label": "\\vec F" }] }
>   ]
> }
> ```

## 32. Confronto: con e senza attrito dell'aria

`"compare"` ridisegna la scena, sbiadita, con altri valori dei parametri e lo stesso orologio: qui la traiettoria senza attrito dell'aria.

```physics
{
  "xlim": [0, 22], "ylim": [0, 9],
  "params": {
    "v0": { "min": 10, "max": 20, "step": 0.5, "val": 16, "unit": "m/s" },
    "a": { "min": 20, "max": 70, "val": 50, "unit": "deg", "label": "α" },
    "c": { "min": 0, "max": 0.03, "step": 0.001, "val": 0.012, "unit": "kg/m", "label": "attrito dell'aria" }
  },
  "state": { "x": 0.5, "y": 0.2, "vx": "v0*cos(a)", "vy": "v0*sin(a)" },
  "ode": { "x": "vx", "y": "vy", "vx": "-c/0.4*vx*sqrt(vx^2 + vy^2)", "vy": "-g - c/0.4*vy*sqrt(vx^2 + vy^2)" },
  "time": { "max": 4, "stopWhen": "y < 0.2" },
  "compare": [{ "c": 0, "label": "senza attrito dell'aria" }],
  "objects": [
    { "type": "ground", "y": 0 },
    { "id": "B", "type": "ball", "at": ["x", "y"], "radius": 0.2 },
    { "type": "trace", "of": "B" },
    { "type": "velocity", "on": "B", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 22], "ylim": [0, 9],
>   "params": {
>     "v0": { "min": 10, "max": 20, "step": 0.5, "val": 16, "unit": "m/s" },
>     "a": { "min": 20, "max": 70, "val": 50, "unit": "deg", "label": "α" },
>     "c": { "min": 0, "max": 0.03, "step": 0.001, "val": 0.012, "unit": "kg/m", "label": "attrito dell'aria" }
>   },
>   "state": { "x": 0.5, "y": 0.2, "vx": "v0*cos(a)", "vy": "v0*sin(a)" },
>   "ode": { "x": "vx", "y": "vy", "vx": "-c/0.4*vx*sqrt(vx^2 + vy^2)", "vy": "-g - c/0.4*vy*sqrt(vx^2 + vy^2)" },
>   "time": { "max": 4, "stopWhen": "y < 0.2" },
>   "compare": [{ "c": 0, "label": "senza attrito dell'aria" }],
>   "objects": [
>     { "type": "ground", "y": 0 },
>     { "id": "B", "type": "ball", "at": ["x", "y"], "radius": 0.2 },
>     { "type": "trace", "of": "B" },
>     { "type": "velocity", "on": "B", "label": "\\vec v" }
>   ]
> }
> ```

## 33. Spazio di frenata: asciutto e bagnato

Due frenate con la stessa velocità iniziale: la macchina sbiadita frena su strada bagnata. Lo spazio di frenata è $v_0^2/(2\mu g)$. I valori e il grafico mostrano anche la frenata confrontata, tra parentesi e tratteggiata.

```physics
{
  "xlim": [0, 46], "ylim": [0, 8],
  "params": {
    "v0": { "min": 10, "max": 18, "step": 1, "val": 15, "unit": "m/s" },
    "mu": { "min": 0.5, "max": 1, "step": 0.05, "val": 0.8, "label": "μ (asciutto)" }
  },
  "state": { "x": 0, "v": "v0" },
  "ode": { "x": "v", "v": "-mu*g" },
  "time": { "max": 8, "stopWhen": "v < 0" },
  "compare": [{ "mu": 0.4, "label": "strada bagnata, μ = 0.4" }],
  "objects": [
    { "id": "g", "type": "ground", "from": [0, 1], "to": [46, 1] },
    { "id": "C", "type": "car", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [4.2, 1.3] },
    { "type": "velocity", "on": "C", "label": "\\vec v" }
  ],
  "readouts": [{ "label": "spazio di frenata", "value": "x", "unit": "m", "digits": 1 }, { "label": "v", "value": "v", "unit": "m/s", "digits": 1 }],
  "graphs": [{ "y": "v", "label": "Velocità", "axisLabels": ["t (s)", "v (m/s)"] }]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 46], "ylim": [0, 8],
>   "params": {
>     "v0": { "min": 10, "max": 18, "step": 1, "val": 15, "unit": "m/s" },
>     "mu": { "min": 0.5, "max": 1, "step": 0.05, "val": 0.8, "label": "μ (asciutto)" }
>   },
>   "state": { "x": 0, "v": "v0" },
>   "ode": { "x": "v", "v": "-mu*g" },
>   "time": { "max": 8, "stopWhen": "v < 0" },
>   "compare": [{ "mu": 0.4, "label": "strada bagnata, μ = 0.4" }],
>   "objects": [
>     { "id": "g", "type": "ground", "from": [0, 1], "to": [46, 1] },
>     { "id": "C", "type": "car", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [4.2, 1.3] },
>     { "type": "velocity", "on": "C", "label": "\\vec v" }
>   ],
>   "readouts": [{ "label": "spazio di frenata", "value": "x", "unit": "m", "digits": 1 }, { "label": "v", "value": "v", "unit": "m/s", "digits": 1 }],
>   "graphs": [{ "y": "v", "label": "Velocità", "axisLabels": ["t (s)", "v (m/s)"] }]
> }
> ```

## 34. Macchina di Atwood (risolta)

Con `"magnitudes": "solve"` le masse si muovono da sole secondo la seconda legge di Newton: $a = \frac{m_1 - m_2}{m_1 + m_2}\,g$ e $T = \frac{2 m_1 m_2}{m_1 + m_2}\,g$. Il moto si ferma quando una massa tocca il suolo o la carrucola.

```physics
{
  "xlim": [0, 6], "ylim": [0, 5], "magnitudes": "solve", "forceScale": 0.035,
  "params": {
    "m1": { "min": 0.5, "max": 5, "step": 0.1, "val": 3, "unit": "kg", "label": "m₁" },
    "m2": { "min": 0.5, "max": 5, "step": 0.1, "val": 2, "unit": "kg", "label": "m₂" }
  },
  "time": { "max": 3 },
  "objects": [
    { "type": "ground", "y": 0.3 },
    { "type": "ceiling", "y": 4.9, "from": [2.2, 4.9], "to": [3.8, 4.9] },
    { "id": "p", "type": "pulley", "at": [3, 4.3], "radius": 0.4, "hangFrom": [3, 4.9] },
    { "id": "A", "type": "block", "at": [2.6, 2.4], "size": [0.6, 0.6], "mass": "m1", "label": "$m_1$", "forces": "auto" },
    { "id": "B", "type": "block", "at": [3.4, 2.4], "size": [0.6, 0.6], "mass": "m2", "label": "$m_2$", "forces": "auto" },
    { "type": "rope", "from": "A.top", "to": "B.top", "over": ["p"] }
  ],
  "readouts": [
    { "label": "a", "value": "abs(A.ay)", "unit": "m/s²", "digits": 2 },
    { "label": "T", "value": "A.T.mag", "unit": "N", "digits": 1 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 6], "ylim": [0, 5], "magnitudes": "solve", "forceScale": 0.035,
>   "params": {
>     "m1": { "min": 0.5, "max": 5, "step": 0.1, "val": 3, "unit": "kg", "label": "m₁" },
>     "m2": { "min": 0.5, "max": 5, "step": 0.1, "val": 2, "unit": "kg", "label": "m₂" }
>   },
>   "time": { "max": 3 },
>   "objects": [
>     { "type": "ground", "y": 0.3 },
>     { "type": "ceiling", "y": 4.9, "from": [2.2, 4.9], "to": [3.8, 4.9] },
>     { "id": "p", "type": "pulley", "at": [3, 4.3], "radius": 0.4, "hangFrom": [3, 4.9] },
>     { "id": "A", "type": "block", "at": [2.6, 2.4], "size": [0.6, 0.6], "mass": "m1", "label": "$m_1$", "forces": "auto" },
>     { "id": "B", "type": "block", "at": [3.4, 2.4], "size": [0.6, 0.6], "mass": "m2", "label": "$m_2$", "forces": "auto" },
>     { "type": "rope", "from": "A.top", "to": "B.top", "over": ["p"] }
>   ],
>   "readouts": [
>     { "label": "a", "value": "abs(A.ay)", "unit": "m/s²", "digits": 2 },
>     { "label": "T", "value": "A.T.mag", "unit": "N", "digits": 1 }
>   ]
> }
> ```

## 35. Tavolo e carrucola con attrito (risolto)

Con poco attrito il sistema accelera: $a = \frac{m_2 - \mu m_1}{m_1 + m_2}\,g$. Se $\mu m_1 \geq m_2$ l'attrito statico basta e il blocco resta fermo: allora $f = T = m_2 g$.

```physics
{
  "xlim": [0, 7], "ylim": [0, 4], "magnitudes": "solve", "forceScale": 0.07,
  "params": { "mu": { "min": 0, "max": 0.8, "step": 0.05, "val": 0.2, "label": "μ" } },
  "time": { "max": 3 },
  "objects": [
    { "type": "ground", "y": 0.2 },
    { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
    { "id": "A", "type": "block", "on": "t", "pos": 0.3, "size": [1, 0.6], "mass": 2, "mu": "mu", "label": "$m_1$", "forces": "auto" },
    { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
    { "id": "B", "type": "block", "at": [5.6, 1.6], "size": [0.6, 0.6], "mass": 1, "label": "$m_2$", "forces": "auto" },
    { "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] }
  ],
  "readouts": [
    { "label": "a", "value": "A.ax", "unit": "m/s²", "digits": 2 },
    { "label": "T", "value": "A.T.mag", "unit": "N", "digits": 2 },
    { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 2 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 7], "ylim": [0, 4], "magnitudes": "solve", "forceScale": 0.07,
>   "params": { "mu": { "min": 0, "max": 0.8, "step": 0.05, "val": 0.2, "label": "μ" } },
>   "time": { "max": 3 },
>   "objects": [
>     { "type": "ground", "y": 0.2 },
>     { "id": "t", "type": "table", "at": [0.5, 2.5], "width": 4.5, "height": 2.3 },
>     { "id": "A", "type": "block", "on": "t", "pos": 0.3, "size": [1, 0.6], "mass": 2, "mu": "mu", "label": "$m_1$", "forces": "auto" },
>     { "id": "p", "type": "pulley", "at": { "from": "t.edge", "offset": [0.3, 0] }, "radius": 0.3, "hangFrom": "t.edge" },
>     { "id": "B", "type": "block", "at": [5.6, 1.6], "size": [0.6, 0.6], "mass": 1, "label": "$m_2$", "forces": "auto" },
>     { "type": "rope", "from": "A.right", "to": "B.top", "over": ["p"] }
>   ],
>   "readouts": [
>     { "label": "a", "value": "A.ax", "unit": "m/s²", "digits": 2 },
>     { "label": "T", "value": "A.T.mag", "unit": "N", "digits": 2 },
>     { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 2 }
>   ]
> }
> ```

## 36. Lancio in salita su un piano inclinato

Il blocco sale rallentando con $a = g(\sin\alpha + \mu\cos\alpha)$; quando si ferma, se $\mu \geq \tan\alpha$ resta fermo, altrimenti torna giù con $a = g(\sin\alpha - \mu\cos\alpha)$. L'attrito cambia verso con il moto.

```physics
{
  "xlim": [0, 9], "ylim": [0, 5], "magnitudes": "solve", "forceScale": 0.08,
  "params": {
    "v0": { "min": 0, "max": 6, "step": 0.5, "val": 4, "unit": "m/s" },
    "mu": { "min": 0, "max": 0.9, "step": 0.05, "val": 0.3, "label": "μ" },
    "alpha": { "min": 10, "max": 35, "val": 25, "unit": "deg", "label": "α" }
  },
  "time": { "max": 4 },
  "objects": [
    { "type": "ground", "y": 0.3 },
    { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 8.4 },
    { "id": "A", "type": "block", "on": "s", "pos": 0.15, "size": [0.9, 0.5], "mass": 2, "mu": "mu", "v0": "v0", "forces": "auto" },
    { "type": "velocity", "on": "A", "label": "\\vec v" },
    { "type": "angle", "of": "s", "label": "\\alpha" }
  ],
  "readouts": [
    { "label": "v", "value": "A.speed", "digits": 2 },
    { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 5], "magnitudes": "solve", "forceScale": 0.08,
>   "params": {
>     "v0": { "min": 0, "max": 6, "step": 0.5, "val": 4, "unit": "m/s" },
>     "mu": { "min": 0, "max": 0.9, "step": 0.05, "val": 0.3, "label": "μ" },
>     "alpha": { "min": 10, "max": 35, "val": 25, "unit": "deg", "label": "α" }
>   },
>   "time": { "max": 4 },
>   "objects": [
>     { "type": "ground", "y": 0.3 },
>     { "id": "s", "type": "slope", "at": [0.4, 0.3], "angle": "alpha", "length": 8.4 },
>     { "id": "A", "type": "block", "on": "s", "pos": 0.15, "size": [0.9, 0.5], "mass": 2, "mu": "mu", "v0": "v0", "forces": "auto" },
>     { "type": "velocity", "on": "A", "label": "\\vec v" },
>     { "type": "angle", "of": "s", "label": "\\alpha" }
>   ],
>   "readouts": [
>     { "label": "v", "value": "A.speed", "digits": 2 },
>     { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1 }
>   ]
> }
> ```

## 37. Auto che accelera in curva e slitta

L'accelerazione serve sia per curvare ($v^2/R$) sia per aumentare la velocità ($a$): quando supera $\mu g$ l'attrito non basta più. Con `"skid": true` da quel momento l'auto prosegue dritta e l'attrito diventa dinamico.

```physics
{
  "plane": "horizontal",
  "xlim": [-26, 26], "ylim": [-26, 26], "aspectRatio": "1:1",
  "params": {
    "a": { "min": 0.5, "max": 3, "step": 0.1, "val": 1.5, "unit": "m/s²", "label": "a tangenziale" },
    "mu": { "min": 0.2, "max": 1, "step": 0.05, "val": 0.6, "label": "μ" }
  },
  "time": { "max": 10 },
  "objects": [
    { "id": "r", "type": "road", "width": 7, "mu": "mu", "path": { "arc": { "center": [0, 0], "radius": 18 } } },
    { "id": "C", "type": "car", "follow": "r", "s": "a*t^2/2", "orient": "tangent", "mass": 1200, "forces": "auto", "skid": true },
    { "type": "trace", "of": "C", "dash": "2 4" },
    { "type": "velocity", "on": "C", "label": "\\vec v" }
  ],
  "readouts": [
    { "label": "v", "value": "C.speed", "digits": 1 },
    { "label": "f", "value": "C.f.mag", "unit": "N", "digits": 0 },
    { "label": "μmg", "value": "mu*1200*g", "unit": "N", "digits": 0 }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "plane": "horizontal",
>   "xlim": [-26, 26], "ylim": [-26, 26], "aspectRatio": "1:1",
>   "params": {
>     "a": { "min": 0.5, "max": 3, "step": 0.1, "val": 1.5, "unit": "m/s²", "label": "a tangenziale" },
>     "mu": { "min": 0.2, "max": 1, "step": 0.05, "val": 0.6, "label": "μ" }
>   },
>   "time": { "max": 10 },
>   "objects": [
>     { "id": "r", "type": "road", "width": 7, "mu": "mu", "path": { "arc": { "center": [0, 0], "radius": 18 } } },
>     { "id": "C", "type": "car", "follow": "r", "s": "a*t^2/2", "orient": "tangent", "mass": 1200, "forces": "auto", "skid": true },
>     { "type": "trace", "of": "C", "dash": "2 4" },
>     { "type": "velocity", "on": "C", "label": "\\vec v" }
>   ],
>   "readouts": [
>     { "label": "v", "value": "C.speed", "digits": 1 },
>     { "label": "f", "value": "C.f.mag", "unit": "N", "digits": 0 },
>     { "label": "μmg", "value": "mu*1200*g", "unit": "N", "digits": 0 }
>   ]
> }
> ```

## 38. Preset: macchina di Atwood in una riga

`"preset"` costruisce una scena completa da un nome: qui la macchina di Atwood risolta, con slider, forze e valori.

```physics
{ "preset": "atwood" }
```

> [!DETAILS] Codice JSON
> ```json
> { "preset": "atwood" }
> ```

## 39. Preset modificato

`"with"` cambia le opzioni del preset (un numero è il valore iniziale dello slider); gli oggetti scritti nel blocco si uniscono a quelli del preset per `id` (qui il blocco `A` cambia etichetta e dimensioni) oppure si aggiungono.

```physics
{
  "preset": { "name": "incline", "with": { "angle": 35, "mu": 0.3, "solve": true, "pos": 0.85 } },
  "caption": "Il blocco parte fermo in alto e scivola: μ < tan α.",
  "objects": [
    { "id": "A", "label": "A", "size": [1, 0.6] },
    { "type": "velocity", "on": "A", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": { "name": "incline", "with": { "angle": 35, "mu": 0.3, "solve": true, "pos": 0.85 } },
>   "caption": "Il blocco parte fermo in alto e scivola: μ < tan α.",
>   "objects": [
>     { "id": "A", "label": "A", "size": [1, 0.6] },
>     { "type": "velocity", "on": "A", "label": "\\vec v" }
>   ]
> }
> ```

## 40. Preset: pendolo e piccole oscillazioni

Il pendolo con l'equazione completa e, sbiadito, quello delle piccole oscillazioni $\theta_0\cos(\sqrt{g/L}\,t)$.

```physics
{
  "preset": { "name": "pendulum", "with": { "theta0": 70, "smallAngle": true } },
  "caption": "Sbiadito: l'approssimazione delle piccole oscillazioni, che a 70° anticipa sempre di più."
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": { "name": "pendulum", "with": { "theta0": 70, "smallAngle": true } },
>   "caption": "Sbiadito: l'approssimazione delle piccole oscillazioni, che a 70° anticipa sempre di più."
> }
> ```

## 41. Macro

`"use"` inserisce una macro scritta in `_data/physics-macros.json`, con i valori dei segnaposto `${...}`. La macro `incline-fbd` usa a sua volta il preset `incline` e aggiunge i pulsanti per le forze e il diagramma di corpo libero.

```physics
{ "use": { "macro": "incline-fbd", "with": { "alpha": 25 } } }
```

> [!DETAILS] Codice JSON
> ```json
> { "use": { "macro": "incline-fbd", "with": { "alpha": 25 } } }
> ```

## 42. Pendolo conico: due viste

`"views"` disegna la stessa scena da più lati: di fronte la pallina oscilla avanti e indietro, dall'alto gira in cerchio, in prospettiva (vista obliqua) si vede il cono. Il peso visto dall'alto entra nel foglio (⊗), mentre la tensione mostra la sua componente orizzontale, la forza centripeta. Le coordinate sono `[x, y, z]`: `z` esce dal foglio nella vista di fronte.

```physics
{
  "views": [
    { "view": "front", "title": "Di fronte", "xlim": [-2.2, 2.2], "ylim": [-2.6, 0.4] },
    { "view": "top", "title": "Dall'alto", "xlim": [-2.2, 2.2], "ylim": [-2.2, 2.2] },
    { "view": "oblique", "title": "In prospettiva", "xlim": [-2.6, 2.2], "ylim": [-3.4, 0.4] }
  ],
  "forceScale": 0.06,
  "params": {
    "L": { "min": 1, "max": 2.5, "step": 0.1, "val": 2, "unit": "m" },
    "th": { "min": 10, "max": 60, "val": 35, "unit": "deg", "label": "θ" }
  },
  "time": { "max": "2*pi*sqrt(L*cos(th)/g)", "loop": true },
  "objects": [
    { "type": "ceiling", "y": 0, "from": [-0.6, 0], "to": [0.6, 0] },
    { "id": "O", "type": "particle", "at": [0, 0, 0], "radius": 3 },
    { "type": "path", "points": [[0, 0, 0], "B"] },
    { "type": "path", "points": [[0, 0, 0], [0, "-L*cos(th)", 0]], "dash": "3 4", "views": ["front"] },
    { "id": "B", "type": "ball", "radius": 0.12, "mass": 1,
      "at": ["L*sin(th)*cos(sqrt(g/(L*cos(th)))*t)", "-L*cos(th)", "-L*sin(th)*sin(sqrt(g/(L*cos(th)))*t)"] },
    { "type": "trace", "of": "B", "dash": "2 4" },
    { "id": "P", "type": "force", "on": "B", "dir": "down", "mag": "g", "label": "\\vec P" },
    { "id": "T", "type": "force", "on": "B", "dir": "toward:O", "mag": "g/cos(th)", "label": "\\vec T" },
    { "type": "velocity", "on": "B", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "views": [
>     { "view": "front", "title": "Di fronte", "xlim": [-2.2, 2.2], "ylim": [-2.6, 0.4] },
>     { "view": "top", "title": "Dall'alto", "xlim": [-2.2, 2.2], "ylim": [-2.2, 2.2] },
>     { "view": "oblique", "title": "In prospettiva", "xlim": [-2.6, 2.2], "ylim": [-3.4, 0.4] }
>   ],
>   "forceScale": 0.06,
>   "params": {
>     "L": { "min": 1, "max": 2.5, "step": 0.1, "val": 2, "unit": "m" },
>     "th": { "min": 10, "max": 60, "val": 35, "unit": "deg", "label": "θ" }
>   },
>   "time": { "max": "2*pi*sqrt(L*cos(th)/g)", "loop": true },
>   "objects": [
>     { "type": "ceiling", "y": 0, "from": [-0.6, 0], "to": [0.6, 0] },
>     { "id": "O", "type": "particle", "at": [0, 0, 0], "radius": 3 },
>     { "type": "path", "points": [[0, 0, 0], "B"] },
>     { "type": "path", "points": [[0, 0, 0], [0, "-L*cos(th)", 0]], "dash": "3 4", "views": ["front"] },
>     { "id": "B", "type": "ball", "radius": 0.12, "mass": 1,
>       "at": ["L*sin(th)*cos(sqrt(g/(L*cos(th)))*t)", "-L*cos(th)", "-L*sin(th)*sin(sqrt(g/(L*cos(th)))*t)"] },
>     { "type": "trace", "of": "B", "dash": "2 4" },
>     { "id": "P", "type": "force", "on": "B", "dir": "down", "mag": "g", "label": "\\vec P" },
>     { "id": "T", "type": "force", "on": "B", "dir": "toward:O", "mag": "g/cos(th)", "label": "\\vec T" },
>     { "type": "velocity", "on": "B", "label": "\\vec v" }
>   ]
> }
> ```

## 43. Pallina che cade in un treno: due riferimenti

La stessa caduta vista da terra (una parabola) e dal treno (una caduta verticale). Nel riferimento del treno il treno sta fermo e il terreno scorre; la velocità è misurata nel riferimento della vista.

```physics
{
  "frames": { "terreno": null, "treno": { "of": "T", "label": "treno" } },
  "views": [
    { "frame": "terreno", "title": "Visto da terra" },
    { "frame": "treno", "title": "Visto dal treno" }
  ],
  "xlim": [0, 10], "ylim": [0, 5],
  "time": { "max": 0.85 },
  "objects": [
    { "type": "ground", "from": [-20, 0.3], "to": [40, 0.3] },
    { "id": "T", "type": "cart", "at": ["2.5 + 5*t", 1.3], "size": [4, 1.6], "wheel": 0.3 },
    { "id": "B", "type": "ball", "radius": 0.15, "at": ["3 + 5*t", "4.6 - g*t^2/2"] },
    { "type": "trace", "of": "B", "dash": "2 4" },
    { "type": "velocity", "on": "B", "label": "\\vec v" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "frames": { "terreno": null, "treno": { "of": "T", "label": "treno" } },
>   "views": [
>     { "frame": "terreno", "title": "Visto da terra" },
>     { "frame": "treno", "title": "Visto dal treno" }
>   ],
>   "xlim": [0, 10], "ylim": [0, 5],
>   "time": { "max": 0.85 },
>   "objects": [
>     { "type": "ground", "from": [-20, 0.3], "to": [40, 0.3] },
>     { "id": "T", "type": "cart", "at": ["2.5 + 5*t", 1.3], "size": [4, 1.6], "wheel": 0.3 },
>     { "id": "B", "type": "ball", "radius": 0.15, "at": ["3 + 5*t", "4.6 - g*t^2/2"] },
>     { "type": "trace", "of": "B", "dash": "2 4" },
>     { "type": "velocity", "on": "B", "label": "\\vec v" }
>   ]
> }
> ```

## 44. Riferimento accelerato e forza apparente

Una cassa ferma rispetto al terreno, su un camion che accelera (senza attrito). Il pulsante cambia riferimento: dal camion la cassa accelera all'indietro, e con `"fictitious": true` compare la forza apparente $-m\vec a_{camion}$.

```physics
{
  "frames": { "terreno": null, "camion": { "of": "C", "fictitious": true } },
  "controls": [{ "type": "frame-toggle" }],
  "xlim": [0, 12], "ylim": [0, 4.5], "forceScale": 0.08,
  "params": { "a": { "min": 0.5, "max": 4, "step": 0.5, "val": 2, "unit": "m/s²" } },
  "time": { "max": 2 },
  "objects": [
    { "type": "ground", "from": [-20, 0.3], "to": [40, 0.3] },
    { "id": "C", "type": "cart", "at": ["4 + a*t^2/2", 1.3], "size": [6, 1.4], "wheel": 0.35 },
    { "id": "B", "type": "block", "at": [4, 2.4], "size": [0.9, 0.8], "mass": 2, "forces": "auto", "label": "m" },
    { "type": "acceleration", "on": "B", "label": "\\vec a" }
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "frames": { "terreno": null, "camion": { "of": "C", "fictitious": true } },
>   "controls": [{ "type": "frame-toggle" }],
>   "xlim": [0, 12], "ylim": [0, 4.5], "forceScale": 0.08,
>   "params": { "a": { "min": 0.5, "max": 4, "step": 0.5, "val": 2, "unit": "m/s²" } },
>   "time": { "max": 2 },
>   "objects": [
>     { "type": "ground", "from": [-20, 0.3], "to": [40, 0.3] },
>     { "id": "C", "type": "cart", "at": ["4 + a*t^2/2", 1.3], "size": [6, 1.4], "wheel": 0.35 },
>     { "id": "B", "type": "block", "at": [4, 2.4], "size": [0.9, 0.8], "mass": 2, "forces": "auto", "label": "m" },
>     { "type": "acceleration", "on": "B", "label": "\\vec a" }
>   ]
> }
> ```

## 45. Strada a tratti: rettilineo, curva, rettilineo

`"segments"` costruisce un percorso o una strada con tratti che si raccordano: `{ "straight": 20 }`, `{ "turn": 90, "radius": 12 }` (a sinistra se l'angolo è positivo). Sui rettilinei l'attrito è zero, in curva vale $mv^2/R$: oltre $\mu m g$ l'auto slitta.

```physics
{
  "plane": "horizontal",
  "xlim": [-4, 46], "ylim": [-4, 28],
  "params": {
    "v": { "min": 5, "max": 20, "step": 0.5, "val": 9, "unit": "m/s" },
    "mu": { "min": 0.3, "max": 1, "step": 0.05, "val": 0.7, "label": "μ" }
  },
  "time": { "max": 7 },
  "objects": [
    { "id": "r", "type": "road", "width": 7, "mu": "mu", "start": [0, 0], "heading": 0,
      "segments": [{ "straight": 20 }, { "turn": 90, "radius": 12 }, { "straight": 14 }] },
    { "id": "C", "type": "car", "follow": "r", "s": "v*t", "orient": "tangent", "offset": -1.75, "mass": 1200, "forces": "auto", "skid": true },
    { "type": "trace", "of": "C", "dash": "2 4" }
  ],
  "readouts": [{ "label": "f", "value": "C.f.mag", "unit": "N", "digits": 0 }, { "label": "μmg", "value": "mu*1200*g", "unit": "N", "digits": 0 }]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "plane": "horizontal",
>   "xlim": [-4, 46], "ylim": [-4, 28],
>   "params": {
>     "v": { "min": 5, "max": 20, "step": 0.5, "val": 9, "unit": "m/s" },
>     "mu": { "min": 0.3, "max": 1, "step": 0.05, "val": 0.7, "label": "μ" }
>   },
>   "time": { "max": 7 },
>   "objects": [
>     { "id": "r", "type": "road", "width": 7, "mu": "mu", "start": [0, 0], "heading": 0,
>       "segments": [{ "straight": 20 }, { "turn": 90, "radius": 12 }, { "straight": 14 }] },
>     { "id": "C", "type": "car", "follow": "r", "s": "v*t", "orient": "tangent", "offset": -1.75, "mass": 1200, "forces": "auto", "skid": true },
>     { "type": "trace", "of": "C", "dash": "2 4" }
>   ],
>   "readouts": [{ "label": "f", "value": "C.f.mag", "unit": "N", "digits": 0 }, { "label": "μmg", "value": "mu*1200*g", "unit": "N", "digits": 0 }]
> }
> ```

## 46. Esercizio con valori casuali

I parametri con `"random"` cambiano a ogni caricamento: sotto la scena c'è il numero della variante e un pulsante per averne un'altra. Con `?seed=42` nell'indirizzo tutti vedono le stesse varianti; la soluzione è nascosta dietro un pulsante.

```physics
{
  "preset": { "name": "incline", "with": { "decompose": false } },
  "params": {
    "angle": { "min": 15, "max": 35, "step": 1, "random": true },
    "mass": { "min": 1, "max": 6, "step": 0.5, "random": true },
    "mu": { "val": 0.8 }
  },
  "controls": [{ "type": "reveal", "label": "Mostra la soluzione", "targets": ["type:readout"] }],
  "readouts": [
    { "label": "N", "value": "A.N.mag", "unit": "N", "digits": 1, "hidden": true },
    { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1, "hidden": true }
  ],
  "caption": "Calcola la normale e l'attrito statico che tengono fermo il blocco."
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": { "name": "incline", "with": { "decompose": false } },
>   "params": {
>     "angle": { "min": 15, "max": 35, "step": 1, "random": true },
>     "mass": { "min": 1, "max": 6, "step": 0.5, "random": true },
>     "mu": { "val": 0.8 }
>   },
>   "controls": [{ "type": "reveal", "label": "Mostra la soluzione", "targets": ["type:readout"] }],
>   "readouts": [
>     { "label": "N", "value": "A.N.mag", "unit": "N", "digits": 1, "hidden": true },
>     { "label": "f", "value": "A.f.mag", "unit": "N", "digits": 1, "hidden": true }
>   ],
>   "caption": "Calcola la normale e l'attrito statico che tengono fermo il blocco."
> }
> ```

## 47. Diagrammi di corpo libero con un clic

Con `"click": true` il diagramma di corpo libero di un corpo compare e scompare facendo clic sul corpo.

```physics
{
  "xlim": [0, 9], "ylim": [0, 4], "forceScale": 0.08,
  "objects": [
    { "id": "g", "type": "ground", "y": 0.4 },
    { "id": "A", "type": "block", "on": "g", "pos": 0.3, "size": [1.6, 1], "mass": 3, "label": "A", "forces": "auto" },
    { "id": "B", "type": "block", "on": "A", "size": [0.9, 0.7], "mass": 1, "label": "B", "forces": "auto" },
    { "id": "C", "type": "ball", "on": "g", "pos": 0.75, "radius": 0.5, "mass": 2, "label": "C", "forces": "auto" },
    { "type": "fbd", "of": "A", "click": true, "label": "A" },
    { "type": "fbd", "of": "B", "click": true, "label": "B" },
    { "type": "fbd", "of": "C", "click": true, "label": "C" }
  ],
  "caption": "Fai clic su un corpo (o premi Invio dopo averlo raggiunto con Tab) per il suo diagramma di corpo libero."
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 9], "ylim": [0, 4], "forceScale": 0.08,
>   "objects": [
>     { "id": "g", "type": "ground", "y": 0.4 },
>     { "id": "A", "type": "block", "on": "g", "pos": 0.3, "size": [1.6, 1], "mass": 3, "label": "A", "forces": "auto" },
>     { "id": "B", "type": "block", "on": "A", "size": [0.9, 0.7], "mass": 1, "label": "B", "forces": "auto" },
>     { "id": "C", "type": "ball", "on": "g", "pos": 0.75, "radius": 0.5, "mass": 2, "label": "C", "forces": "auto" },
>     { "type": "fbd", "of": "A", "click": true, "label": "A" },
>     { "type": "fbd", "of": "B", "click": true, "label": "B" },
>     { "type": "fbd", "of": "C", "click": true, "label": "C" }
>   ],
>   "caption": "Fai clic su un corpo (o premi Invio dopo averlo raggiunto con Tab) per il suo diagramma di corpo libero."
> }
> ```

## 48. Impulso: area che cresce nel tempo

Una spinta che dura poco agisce sul carrello. Con `"fill": { "upTo": "now" }` l'area sotto $F(t)$ si colora fino all'istante attuale: è l'impulso, che lo stato `J` integra insieme al moto e che coincide con la quantità di moto del carrello.

```physics
{
  "xlim": [0, 4], "ylim": [0, 1.2],
  "params": { "F0": { "val": 2, "min": 0.5, "max": 4, "unit": "N", "label": "F_max" } },
  "state": { "x": 0.5, "v": 0, "J": 0 },
  "ode": { "x": "v", "v": "F0*exp(-((t-1)/0.3)^2)/0.5", "J": "F0*exp(-((t-1)/0.3)^2)" },
  "time": { "max": 2.5 },
  "objects": [
    { "id": "g", "type": "ground", "y": 0.3 },
    { "id": "A", "type": "cart", "on": "g", "pos": "x", "posUnit": "m", "size": [0.5, 0.25], "mass": 0.5 },
    { "type": "velocity", "on": "A", "label": "\\vec v" }
  ],
  "readouts": [ { "label": "J", "value": "J", "unit": "N·s", "digits": 3 }, { "label": "p", "value": "0.5*v", "unit": "kg·m/s", "digits": 3 } ],
  "graphs": [ { "y": "F0*exp(-((t-1)/0.3)^2)", "label": "Forza", "axisLabels": ["t (s)", "F (N)"], "fill": { "upTo": "now", "hatch": true }, "position": "right" } ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 4], "ylim": [0, 1.2],
>   "params": { "F0": { "val": 2, "min": 0.5, "max": 4, "unit": "N", "label": "F_max" } },
>   "state": { "x": 0.5, "v": 0, "J": 0 },
>   "ode": { "x": "v", "v": "F0*exp(-((t-1)/0.3)^2)/0.5", "J": "F0*exp(-((t-1)/0.3)^2)" },
>   "time": { "max": 2.5 },
>   "objects": [
>     { "id": "g", "type": "ground", "y": 0.3 },
>     { "id": "A", "type": "cart", "on": "g", "pos": "x", "posUnit": "m", "size": [0.5, 0.25], "mass": 0.5 },
>     { "type": "velocity", "on": "A", "label": "\\vec v" }
>   ],
>   "readouts": [ { "label": "J", "value": "J", "unit": "N·s", "digits": 3 }, { "label": "p", "value": "0.5*v", "unit": "kg·m/s", "digits": 3 } ],
>   "graphs": [ { "y": "F0*exp(-((t-1)/0.3)^2)", "label": "Forza", "axisLabels": ["t (s)", "F (N)"], "fill": { "upTo": "now", "hatch": true }, "position": "right" } ]
> }
> ```

## 49. Avvisi

Chiavi scritte male (con suggerimento), opzioni e tipi non ancora implementati, riferimenti e ancoraggi inesistenti e angoli sospetti finiscono nel riquadro sotto il diagramma.

```physics
{
  "xlin": [0, 10],
  "styles": {},
  "params": { "theta": { "min": 0, "max": 90, "val": 30 } },
  "objects": [
    { "type": "partcle", "at": [1, 1] },
    { "type": "person", "at": [7, 1] },
    { "id": "A", "type": "block", "at": [3, 1] },
    { "type": "label", "at": "A.tpo", "text": "?" },
    { "type": "particle", "at": [5, 2], "raduis": 4 },
    { "type": "label", "at": "Z", "text": "?" }
  ]
}
```

## 50. Errore nel JSON

Un JSON non valido mostra un errore al posto del diagramma.

```physics
{
  "xlim": [0, 10],
  "objects": [ { "type": "particle", "at": [1, 1] }, ]
}
```
