---
title: Esercizi sullo studio parziale di funzione
feed: show
plot: true
sets: true
tags:
  - esercizi
  - funzioni
---

Esercitazione mirata allo studio parziale di funzione, divisa in due sezioni:

1. Lettura di grafici, diagrammi a frecce e dynagraph: riconoscere quali rappresentazioni descrivono una funzione e ricavarne visivamente le proprietà principali.
2. Studio parziale di funzione a partire dalla formula $f(x)$: dominio, intersezioni con gli assi, segno, parità, iniettività e funzione inversa (con la notazione $\text{OUT} = f(\text{IN})$), immagine, comportamento ai margini del dominio per le funzioni fratte e grafico approssimato.

La teoria di riferimento è nelle pagine su [[le funzioni]] e [[funzioni reali di variabile reale]]. Per il significato dei gradi di difficoltà consulta la [[scala di difficoltà degli esercizi]].

Per i grafici nel piano cartesiano e i dynagraph su $\mathbb{R}$, il codominio sottinteso è $\mathbb{R}$ (salvo diversa indicazione). Una funzione iniettiva ma non suriettiva su $\mathbb{R}$ diventa invertibile restringendo il codominio alla sua immagine $\operatorname{im} f$. Nei grafici cartesiani, i pallini agli estremi delimitano il dominio o indicano un buco (pieno = punto incluso, vuoto = punto escluso); in assenza di estremi la curva prosegue con lo stesso andamento oltre i bordi.

## Sezione 1 — Riconoscere funzioni e leggerne le proprietà

In ciascun esercizio sono proposte tre rappresentazioni (curve nel piano cartesiano, diagrammi insiemistici a frecce oppure dynagraph). Per ciascuna:

- stabilisci se rappresenta una funzione (giustificando la risposta);
- se si tratta di una funzione, determina dominio e immagine;
- stabilisci se è iniettiva e/o suriettiva;
- stabilisci se è invertibile (eventualmente restringendo il codominio all'immagine) e, in caso affermativo, traccia il grafico dell'inversa (o descrivine le frecce);
- stabilisci se è pari, dispari o né pari né dispari (quando gli insiemi sono numerici).

1. **[E]** **Tre curve nel piano cartesiano (curve su $\mathbb{R}$ e simmetrie).** Analizza le tre curve in figura.
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-3.9, 3.9], "ylim": [-3.9, 3.9], "aspectRatio": 1 },
	  "plots": [
	    { "data": [ { "parametric": ["t^2 - 1", "t"], "domain": [-2.3, 2.3], "color": "red1" } ] },
	    { "data": [ { "fn": "x^3/4 + x/2", "color": "red1" } ] },
	    { "data": [ { "fn": "x^2 - 2", "color": "red1" } ] }
	  ]
	}
	```
	1. Curva 1. [sol: Non è una funzione: ogni retta verticale con $x > -1$ interseca la curva in due punti (ad esempio $(0, 1)$ e $(0, -1)$).]
	2. Curva 2. [sol: Funzione; $\operatorname{dom} = \mathbb{R}$, $\operatorname{im} = \mathbb{R}$; iniettiva e suriettiva (biiettiva), quindi invertibile su $\mathbb{R}$ (il grafico di $f^{-1}$ è simmetrico rispetto a $y = x$, passa per $(-3, -2)$, $(0, 0)$ e $(3, 2)$); dispari (simmetrica rispetto all'origine).]
	3. Curva 3. [sol: Funzione; $\operatorname{dom} = \mathbb{R}$, $\operatorname{im} = [-2, +\infty)$; non iniettiva, non suriettiva, non invertibile; pari (simmetrica rispetto all'asse $y$).]

	> [!DETAILS] Verifica grafica dell'inversa (Curva 2)
	> In rosso il grafico di $f$, in blu il grafico dell'inversa $f^{-1}$, tratteggiata la bisettrice $y = x$.
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "320px",
	>   "xlim": [-3.9, 3.9],
	>   "ylim": [-3.9, 3.9],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$y = x$" },
	>     { "fn": "x^3/4 + x/2", "color": "red1", "label": "$f$" },
	>     { "parametric": ["t^3/4 + t/2", "t"], "domain": [-2.5, 2.5], "color": "blue", "label": "$f^{-1}$" }
	>   ]
	> }
	> ```

2. **[EE]** **Tre curve nel piano cartesiano (domini limitati e curve chiuse).** Analizza le tre curve in figura; nelle prime due i pallini indicano gli estremi del dominio.
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-4.4, 4.4], "ylim": [-4.4, 4.4], "aspectRatio": 1 },
	  "plots": [
	    { "data": [
	      { "type": "interpolation", "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "smoothness": 0, "color": "red1" },
	      { "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "fn": "sqrt(4 - x^2)", "domain": [-2, 2], "color": "red1" },
	      { "points": [[-2, 0], [2, 0]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "parametric": ["2*cos(t)", "3*sin(t)"], "domain": [0, 6.2832], "color": "red1" }
	    ] }
	  ]
	}
	```
	1. Curva 1. [sol: Funzione; $\operatorname{dom} = [-3, 3]$, $\operatorname{im} = [-2, 4]$; iniettiva, non suriettiva in $\mathbb{R}$; invertibile restringendo il codominio a $[-2, 4]$ (il grafico di $f^{-1}$ è la spezzata per $(-2, -3)$, $(0, -1)$, $(1, 1)$ e $(4, 3)$); né pari né dispari.]
	2. Curva 2. [sol: Funzione; $\operatorname{dom} = [-2, 2]$, $\operatorname{im} = [0, 2]$; non iniettiva, non suriettiva, non invertibile; pari.]
	3. Curva 3. [sol: Non è una funzione: ogni retta verticale con $-2 < x < 2$ interseca l'ellisse in due punti (ad esempio $(0, 3)$ e $(0, -3)$).]

	> [!DETAILS] Verifica grafica dell'inversa (Curva 1)
	> In rosso la spezzata $f$, in blu la spezzata inversa $f^{-1}$ ottenuta scambiando le coordinate dei vertici.
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "320px",
	>   "xlim": [-4.4, 4.4],
	>   "ylim": [-4.4, 4.4],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$y = x$" },
	>     { "type": "interpolation", "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "smoothness": 0, "color": "red1", "label": "$f$" },
	>     { "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "radius": 3.5, "fillColor": "red1" },
	>     { "type": "interpolation", "points": [[-2, -3], [0, -1], [1, 1], [4, 3]], "smoothness": 0, "color": "blue", "label": "$f^{-1}$" },
	>     { "points": [[-2, -3], [0, -1], [1, 1], [4, 3]], "radius": 3.5, "fillColor": "blue" }
	>   ]
	> }
	> ```

3. **[EE/F]** **Tre curve nel piano cartesiano (salti, semirette e iperboli).** Analizza le tre curve in figura; fai particolare attenzione ai pallini in $x = 0$ nella prima curva e al punto iniziale della seconda.
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-4.4, 4.4], "ylim": [-4.4, 4.4], "aspectRatio": 1 },
	  "plots": [
	    { "data": [
	      { "fn": "x + 1", "domain": [-3, 0], "color": "red1" },
	      { "fn": "x - 1", "domain": [0, 3], "color": "red1" },
	      { "points": [[-3, -2], [0, 1], [0, -1], [3, 2]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "fn": "sqrt(x + 2) - 1", "domain": [-2, 4.5], "color": "red1" },
	      { "points": [[-2, -1]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "fn": "-2/x", "color": "red1" }
	    ] }
	  ]
	}
	```
	1. Curva 1. [sol: Non è una funzione: in $x = 0$ entrambi i pallini sono pieni, quindi a $0$ risultano associati due valori ($1$ e $-1$).]
	2. Curva 2. [sol: Funzione; $\operatorname{dom} = [-2, +\infty)$, $\operatorname{im} = [-1, +\infty)$; iniettiva, non suriettiva in $\mathbb{R}$; invertibile restringendo il codominio a $[-1, +\infty)$ (il grafico di $f^{-1}$ è un ramo di parabola crescente che parte da $(-1, -2)$ e passa per $(0, -1)$ e $(1, 2)$); né pari né dispari.]
	3. Curva 3. [sol: Funzione; $\operatorname{dom} = \mathbb{R} \setminus \lbrace 0 \rbrace$, $\operatorname{im} = \mathbb{R} \setminus \lbrace 0 \rbrace$; iniettiva, non suriettiva in $\mathbb{R}$ (manca $0$); invertibile restringendo il codominio a $\mathbb{R} \setminus \lbrace 0 \rbrace$, e il grafico di $f^{-1}$ *coincide* con quello di $f$ perché la curva è già simmetrica rispetto a $y = x$; dispari.]

	> [!DETAILS] Verifica grafica dell'inversa (Curva 2)
	> In rosso $f$, in blu $f^{-1}$ (il ramo di parabola simmetrico rispetto a $y = x$). Per la Curva 3, $f^{-1}$ coincide con $f$.
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "320px",
	>   "xlim": [-4.4, 4.4],
	>   "ylim": [-4.4, 4.4],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$y = x$" },
	>     { "fn": "sqrt(x + 2) - 1", "domain": [-2, 4.5], "color": "red1", "label": "$f$" },
	>     { "points": [[-2, -1]], "radius": 3.5, "fillColor": "red1" },
	>     { "fn": "(x + 1)^2 - 2", "domain": [-1, 2], "color": "blue", "label": "$f^{-1}$" },
	>     { "points": [[-1, -2]], "radius": 3.5, "fillColor": "blue" }
	>   ]
	> }
	> ```

4. **[F]** **Tre curve nel piano cartesiano (funzione a tratti iniettiva, tratti costanti e cubica suriettiva).** Analizza le tre curve in figura; nelle prime due i pallini indicano gli estremi (pieno incluso, vuoto escluso).
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-3.9, 3.9], "ylim": [-3.9, 3.9], "aspectRatio": 1 },
	  "plots": [
	    { "data": [
	      { "fn": "x + 3", "domain": [-3, 0], "color": "red1" },
	      { "fn": "x - 3", "domain": [0, 3], "color": "red1" },
	      { "points": [[-3, 0], [0, -3]], "radius": 4, "fillColor": "red1" },
	      { "points": [[0, 3], [3, 0]], "radius": 4, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "red1", "strokeWidth": 2 }
	    ] },
	    { "data": [
	      { "type": "interpolation", "points": [[-3, -2], [-1, -2], [1, 2], [3, 2]], "smoothness": 0, "color": "red1" },
	      { "points": [[-3, -2], [3, 2]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "fn": "x^3 - 3*x", "color": "red1" }
	    ] }
	  ]
	}
	```
	1. Curva 1. [sol: Funzione (in $x = 0$ c'è un solo pallino pieno); $\operatorname{dom} = [-3, 3)$, $\operatorname{im} = [-3, 3)$; iniettiva (nonostante il salto e non essendo monotona su tutto il dominio, i due tratti hanno immagini disgiunte $[0, 3)$ e $[-3, 0)$), non suriettiva in $\mathbb{R}$; invertibile restringendo il codominio a $[-3, 3)$ (il grafico di $f^{-1}$ è formato dai due segmenti da $(-3, 0)$ pieno a $(0, 3)$ vuoto e da $(0, -3)$ pieno a $(3, 0)$ vuoto — *coincide* con $f$!); né pari né dispari (dominio non simmetrico).]
	2. Curva 2. [sol: Funzione; $\operatorname{dom} = [-3, 3]$, $\operatorname{im} = [-2, 2]$; non iniettiva (sui tratti costanti infiniti ingressi hanno la stessa uscita $-2$ oppure $2$), non suriettiva in $\mathbb{R}$, non invertibile; dispari (simmetrica rispetto all'origine).]
	3. Curva 3. [sol: Funzione; $\operatorname{dom} = \mathbb{R}$, $\operatorname{im} = \mathbb{R}$; non iniettiva (le rette orizzontali con $-2 < y < 2$ tagliano il grafico in tre punti), suriettiva su $\mathbb{R}$, non invertibile; dispari (simmetrica rispetto all'origine).]

5. **[F+]** **Tre curve nel piano cartesiano (asintoto orizzontale, curva a otto e retta con un buco).** Analizza le tre curve in figura; nella prima la curva si avvicina all'asse $x$ senza mai toccarlo, nella terza c'è un pallino vuoto in $(1, 2)$.
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-4.4, 4.4], "ylim": [-2.9, 4.9], "aspectRatio": 1 },
	  "plots": [
	    { "data": [
	      { "fn": "4 / (x^2 + 1)", "color": "red1" },
	      { "points": [[0, 4]], "radius": 3.5, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "parametric": ["3*sin(t)", "2*sin(2*t) + 1"], "domain": [0, 6.2832], "color": "red1" }
	    ] },
	    { "data": [
	      { "fn": "x + 1", "color": "red1" },
	      { "points": [[1, 2]], "radius": 4.5, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "red1", "strokeWidth": 2 }
	    ] }
	  ]
	}
	```
	1. Curva 1. [sol: Funzione; $\operatorname{dom} = \mathbb{R}$, $\operatorname{im} = (0, 4]$ (attenzione: $0$ è escluso perché la curva non tocca mai l'asse $x$, mentre $4$ è raggiunto in $x = 0$); non iniettiva, non suriettiva in $\mathbb{R}$, non invertibile; pari.]
	2. Curva 2. [sol: Non è una funzione: ogni retta verticale con $-3 < x < 3$ e $x \neq 0$ interseca la curva in due punti.]
	3. Curva 3. [sol: Funzione (il buco indica semplicemente che $1$ è escluso dal dominio); $\operatorname{dom} = \mathbb{R} \setminus \lbrace 1 \rbrace$, $\operatorname{im} = \mathbb{R} \setminus \lbrace 2 \rbrace$; iniettiva, non suriettiva in $\mathbb{R}$ (manca $2$); invertibile restringendo il codominio a $\mathbb{R} \setminus \lbrace 2 \rbrace$ (il grafico di $f^{-1}$ è la retta $y = x - 1$ con un pallino vuoto in $(2, 1)$); né pari né dispari.]

	> [!DETAILS] Verifica grafica dell'inversa (Curva 3)
	> In rosso $f$ (con buco in $(1, 2)$), in blu $f^{-1}$ (con buco simmetrico in $(2, 1)$).
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "320px",
	>   "xlim": [-3.9, 4.4],
	>   "ylim": [-3.9, 4.4],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$y = x$" },
	>     { "fn": "x + 1", "color": "red1", "label": "$f$" },
	>     { "points": [[1, 2]], "radius": 4.5, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "red1", "strokeWidth": 2 },
	>     { "fn": "x - 1", "color": "blue", "label": "$f^{-1}$" },
	>     { "points": [[2, 1]], "radius": 4.5, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "blue", "strokeWidth": 2 }
	>   ]
	> }
	> ```

6. **[E]** **Tre rappresentazioni insiemistiche.** Analizza ciascuna delle tre relazioni tra insiemi finiti rappresentate dai diagrammi a frecce. Per quelle tra insiemi numerici simmetrici rispetto a $0$, stabilisci anche la parità.
	1. Relazione $r_1$ da $A$ in $B$.
		```sets
		{
		  "sets": [
		    { "id": "A", "elements": ["a", "b", "c", "d"], "order": "given" },
		    { "id": "B", "elements": ["1", "2", "3"], "order": "given" }
		  ],
		  "maps": [
		    { "id": "r1", "label": "r_1", "from": "A", "to": "B", "pairs": { "a": "1", "b": ["2", "3"], "c": "2" } }
		  ]
		}
		```
		[sol: Non è una funzione: all'elemento $b$ sono associati due elementi ($2$ e $3$) e all'elemento $d$ non è associato alcun elemento.]
	2. Relazione $r_2$ da $A$ in $B$.
		```sets
		{
		  "sets": [
		    { "id": "A", "elements": ["-2", "-1", "0", "1", "2"], "order": "given" },
		    { "id": "B", "elements": ["-2", "-1", "0", "1", "2"], "order": "given" }
		  ],
		  "maps": [
		    { "id": "r2", "label": "r_2", "from": "A", "to": "B", "pairs": { "-2": "2", "-1": "1", "0": "0", "1": "-1", "2": "-2" } }
		  ]
		}
		```
		[sol: Funzione; $\operatorname{dom} = \lbrace -2, -1, 0, 1, 2 \rbrace$, $\operatorname{im} = B$; iniettiva e suriettiva (biiettiva), quindi invertibile ($r_2^{-1}$ si ottiene invertendo le frecce e coincide con $r_2$: $x \mapsto -x$); dispari.]
	3. Relazione $r_3$ da $A$ in $B$.
		```sets
		{
		  "sets": [
		    { "id": "A", "elements": ["-2", "-1", "0", "1", "2"], "order": "given" },
		    { "id": "B", "elements": ["0", "1", "2", "3", "4"], "order": "given" }
		  ],
		  "maps": [
		    { "id": "r3", "label": "r_3", "from": "A", "to": "B", "pairs": { "-2": "4", "-1": "1", "0": "0", "1": "1", "2": "4" } }
		  ]
		}
		```
		[sol: Funzione; $\operatorname{dom} = \lbrace -2, -1, 0, 1, 2 \rbrace$, $\operatorname{im} = \lbrace 0, 1, 4 \rbrace$; non iniettiva ($-1$ e $1$ vanno entrambi in $1$, $-2$ e $2$ in $4$), non suriettiva ($2$ e $3$ non sono raggiunti), non invertibile; pari.]

7. **[EE/F]** **Tre dynagraph.** Trascina il punto sulla retta superiore di ciascun dynagraph per osservare il comportamento delle frecce e rispondi a tutte le richieste.
	1. Dynagraph 1 (da $[-2, 2]$ in $[-2, 2]$).
		```sets
		{
		  "dynagraph": { "ticks": 1 },
		  "sets": [
		    { "id": "X", "label": "[-2, 2]", "interval": "[-2, 2]" },
		    { "id": "Y", "label": "[-2, 2]", "interval": "[-2, 2]" }
		  ],
		  "maps": [
		    { "id": "g1", "label": "g_1", "from": "X", "to": "Y", "expr": "-x^3/4" }
		  ],
		  "params": { "p": { "min": -2, "max": 2, "step": 0.1, "val": 1.2, "label": "x" } },
		  "probe": { "map": "g1", "at": "p" }
		}
		```
		[sol: Funzione; $\operatorname{dom} = [-2, 2]$, $\operatorname{im} = [-2, 2]$; iniettiva (strettamente decrescente: ogni coppia di frecce si incrocia senza mai convergere nello stesso punto) e suriettiva (biiettiva), quindi invertibile (nel dynagraph si rovesciano le frecce; il grafico di $g_1^{-1}$ è decrescente da $(-2, 2)$ a $(2, -2)$, simmetrico di $g_1$ rispetto a $y = x$); dispari (input opposti danno output opposti).]
	2. Dynagraph 2 (da $[-3, 3]$ in $[-1, 4]$).
		```sets
		{
		  "dynagraph": { "ticks": 1 },
		  "sets": [
		    { "id": "X", "label": "[-3, 3]", "interval": "[-3, 3]" },
		    { "id": "Y", "label": "[-1, 4]", "interval": "[-1, 4]" }
		  ],
		  "maps": [
		    { "id": "f2", "label": "f_2", "from": "X", "to": "Y", "expr": "abs(x) - 1" }
		  ],
		  "params": { "p": { "min": -3, "max": 3, "step": 0.1, "val": 1.5, "label": "x" } },
		  "probe": { "map": "f2", "at": "p", "trace": true }
		}
		```
		[sol: Funzione; $\operatorname{dom} = [-3, 3]$, $\operatorname{im} = [-1, 2]$; non iniettiva (input opposti arrivano nello stesso output), non suriettiva (i valori in $(2, 4]$ non vengono raggiunti), non invertibile; pari.]
	3. Dynagraph 3 (da $[0, 4]$ in $[-2, 2]$).
		```sets
		{
		  "dynagraph": { "ticks": 1 },
		  "sets": [
		    { "id": "X", "label": "[0, 4]", "interval": "[0, 4]" },
		    { "id": "Y", "label": "[-2, 2]", "interval": "[-2, 2]" }
		  ],
		  "maps": [
		    { "id": "s", "from": "Y", "to": "X", "expr": "x^2", "hidden": true },
		    { "id": "r3", "label": "r_3", "inverse": "s", "samples": 5 }
		  ],
		  "params": { "p": { "min": 0, "max": 4, "step": 0.1, "val": 1, "label": "x" } },
		  "probe": { "map": "r3", "at": "p" }
		}
		```
		[sol: Non è una funzione: da ogni $x > 0$ partono due frecce distinte (verso $+\sqrt{x}$ e $-\sqrt{x}$).]

---

## Sezione 2 — Studio parziale di funzione da $f(x)$

Per ciascuna delle seguenti funzioni reali di variabile reale $f \colon D \to \mathbb{R}$, svolgi lo studio parziale seguendo sempre questi passaggi:

1. determina il dominio naturale $D$;
2. determina le intersezioni con gli assi (asse $y$ e zeri / asse $x$);
3. studia il segno ($f(x) > 0$ e $f(x) < 0$);
4. stabilisci la parità (pari, dispari o né pari né dispari);
5. scrivi $\text{OUT} = f(\text{IN})$ e ricava $\text{IN}$ in funzione di $\text{OUT}$ per stabilire se $f$ è iniettiva (cioè se a ogni $\text{OUT}$ ammissibile corrisponde un unico $\text{IN} \in D$, oppure più valori di $\text{IN}$), determinare l'immagine $\operatorname{im} f$ (come insieme degli $\text{OUT}$ ammissibili, cioè dominio dell'inversa) e, se $f$ è invertibile (eventualmente restringendo il codominio a $\operatorname{im} f$), scrivere la funzione inversa $f^{-1}$;
6. per le funzioni fratte, prova inoltre a capire che cosa succede al valore di $f(x)$ in prossimità dei punti esclusi dal dominio e agli estremi $+\infty$ e $-\infty$ del dominio (se inclusi nel dominio);
7. traccia un grafico approssimato di $f$ (a partire dalle curve note — rette, parabole, cubica $x^3$, radici quadrate, valori assoluti, reciproci — insieme a dominio, intersezioni, segno, immagine e comportamento ai margini).

Attenzione quando ricavi $\text{IN}$ in funzione di $\text{OUT}$: isolare $\text{IN}$ mostra subito se a uno stesso $\text{OUT}$ corrispondono più $\text{IN}$ (nel qual caso la relazione inversa non è una funzione e $f$ non è iniettiva) e fornisce $\operatorname{im} f$, ma *solo* conservando tutte le condizioni di equivalenza. In particolare, prima di elevare al quadrato un'equazione con una radice quadrata (come $\text{OUT} = \sqrt{2\,\text{IN} - 4}$), bisogna imporre la concordanza del segno ($\text{OUT} \ge 0$): il dominio naturale della formula finale da solo farebbe perdere questa condizione.

1. **[E]** $f(x) = \sqrt{2x - 4}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il radicando di una radice quadrata deve essere non negativo:
	>    $$2x - 4 \ge 0 \iff x \ge 2 \implies \operatorname{dom} f = [2, +\infty) \, .$$
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): poiché $0 \notin [2, +\infty)$, non c'è intersezione con l'asse $y$.
	>    - Asse $x$ ($f(x) = 0$): $\sqrt{2x - 4} = 0 \iff 2x - 4 = 0 \iff x = 2$, quindi $A(2, 0)$.
	> 3. *Segno.* Una radice quadrata è sempre $\ge 0$ dove esiste: $f(x) > 0$ per $x > 2$, $f(2) = 0$, mai negativa.
	> 4. *Parità.* Il dominio $[2, +\infty)$ non è simmetrico rispetto a $0$, quindi $f$ non è né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Scriviamo $\text{OUT} = \sqrt{2\,\text{IN} - 4}$ e ricaviamo $\text{IN}$. Poiché la radice quadrata restituisce solo valori non negativi, prima di elevare al quadrato imponiamo $\text{OUT} \ge 0$:
	>    $$\begin{cases} \text{OUT} \ge 0 \\ \text{OUT}^2 = 2\,\text{IN} - 4 \end{cases} \iff \begin{cases} \text{OUT} \ge 0 \\ \text{IN} = \dfrac{\text{OUT}^2 + 4}{2} \end{cases}$$
	>    Per ogni $\text{OUT} \ge 0$ il valore $\text{IN} = \frac{\text{OUT}^2 + 4}{2}$ è unico e soddisfa sempre $\text{IN} \ge 2$ (appartiene al dominio di $f$). Dunque $f$ è iniettiva, l'immagine è $\operatorname{im} f = [0, +\infty)$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $[0, +\infty)$ la funzione inversa è
	>    $$f^{-1} \colon [0, +\infty) \to [2, +\infty), \qquad f^{-1}(x) = \frac{x^2 + 4}{2} \, .$$
	> 6. *Grafico approssimato.* Si disegna la semiretta ausiliaria $h(x) = 2x - 4$ per $x \ge 2$ (tratteggiata): vale $0$ in $x = 2$, vale $1$ in $x = \frac{5}{2}$, vale $4$ in $x = 4$. La radice tiene fermi $(2, 0)$ e $(\frac{5}{2}, 1)$, «gonfia» i valori tra $0$ e $1$ e «sgonfia» quelli maggiori di $1$ (passando per $(4, 2)$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-0.9, 6.9], "ylim": [-0.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x - 4", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$h(x) = 2x - 4$", "domain": [2, 5]},
	>       {"fn": "1", "color": "black4", "dash": "2,4", "width": 1, "label": "$y = 1$"},
	>       {"fn": "sqrt(2*x - 4)", "color": "blue", "width": 2.2, "label": "$\\sqrt{h(x)}$", "domain": [2, 7]},
	>       {"points": [[2, 0], [2.5, 1]], "radius": 3.5, "fillColor": "black"}
	>     ] },
	>     { "xlim": [-0.9, 6.9], "ylim": [-0.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(2*x - 4)", "domain": [2, 7], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[2, 0], [2.5, 1], [4, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

2. **[EE]** $f(x) = \sqrt{4 - x}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Imponiamo $4 - x \ge 0 \iff x \le 4$, quindi $\operatorname{dom} f = (-\infty, 4]$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $0 \in (-\infty, 4]$ e $f(0) = \sqrt{4} = 2$, quindi $A(0, 2)$.
	>    - Asse $x$ ($f(x) = 0$): $\sqrt{4 - x} = 0 \iff x = 4$, quindi $B(4, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $x < 4$, $f(4) = 0$, mai negativa.
	> 4. *Parità.* Il dominio $(-\infty, 4]$ non è simmetrico rispetto a $0$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \sqrt{4 - \text{IN}}$, imponendo $\text{OUT} \ge 0$ prima di elevare al quadrato:
	>    $$\begin{cases} \text{OUT} \ge 0 \\ \text{OUT}^2 = 4 - \text{IN} \end{cases} \iff \begin{cases} \text{OUT} \ge 0 \\ \text{IN} = 4 - \text{OUT}^2 \end{cases}$$
	>    Per ogni $\text{OUT} \ge 0$ si ottiene un unico $\text{IN} = 4 - \text{OUT}^2 \le 4$. Quindi $f$ è iniettiva, $\operatorname{im} f = [0, +\infty)$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $[0, +\infty)$ l'inversa è
	>    $$f^{-1} \colon [0, +\infty) \to (-\infty, 4], \qquad f^{-1}(x) = 4 - x^2 \, .$$
	> 6. *Grafico approssimato.* Si parte dalla semiretta decrescente $h(x) = 4 - x$ per $x \le 4$: vale $0$ in $x = 4$, $1$ in $x = 3$, $4$ in $x = 0$. La radice tiene fermi $(4, 0)$ e $(3, 1)$, «gonfia» tra $3$ e $4$ e «sgonfia» per $x < 3$, passando per $(0, 2)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-5.4, 5.4], "ylim": [-0.9, 5.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "4 - x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$h(x) = 4 - x$", "domain": [-2, 4]},
	>       {"fn": "1", "color": "black4", "dash": "2,4", "width": 1, "label": "$y = 1$"},
	>       {"fn": "sqrt(4 - x)", "color": "blue", "width": 2.2, "label": "$\\sqrt{h(x)}$", "domain": [-5.5, 4]},
	>       {"points": [[4, 0], [3, 1]], "radius": 3.5, "fillColor": "black"}
	>     ] },
	>     { "xlim": [-5.4, 5.4], "ylim": [-0.9, 5.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(4 - x)", "domain": [-5.5, 4], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[4, 0], [3, 1], [0, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

3. **[EE]** $f(x) = \sqrt{2x + 4} - 1$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $2x + 4 \ge 0 \iff x \ge -2 \implies \operatorname{dom} f = [-2, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \sqrt{4} - 1 = 1$, quindi $A(0, 1)$.
	>    - Asse $x$ ($f(x) = 0$): $\sqrt{2x + 4} = 1 \iff 2x + 4 = 1 \iff x = -\dfrac{3}{2}$ (accettabile), quindi $B\!\left(-\dfrac{3}{2}, 0\right)$.
	> 3. *Segno.* $\sqrt{2x + 4} - 1 > 0 \iff \sqrt{2x + 4} > 1 \iff 2x + 4 > 1 \iff x > -\dfrac{3}{2}$.
	>    - $f(x) > 0$ per $x > -\dfrac{3}{2}$;
	>    - $f(x) < 0$ per $-2 \le x < -\dfrac{3}{2}$ (attenzione al confine del dominio).
	> 4. *Parità.* Il dominio $[-2, +\infty)$ non è simmetrico rispetto a $0$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Isoliamo la radice in $\text{OUT} = \sqrt{2\,\text{IN} + 4} - 1$:
	>    $$\sqrt{2\,\text{IN} + 4} = \text{OUT} + 1 \, .$$
	>    Imponiamo $\text{OUT} + 1 \ge 0 \iff \text{OUT} \ge -1$ prima di elevare al quadrato:
	>    $$\begin{cases} \text{OUT} \ge -1 \\ (\text{OUT} + 1)^2 = 2\,\text{IN} + 4 \end{cases} \iff \begin{cases} \text{OUT} \ge -1 \\ \text{IN} = \dfrac{(\text{OUT} + 1)^2 - 4}{2} \end{cases}$$
	>    Per ogni $\text{OUT} \ge -1$ c'è un unico $\text{IN}$ (e si ha sempre $\text{IN} \ge -2$). Dunque $f$ è iniettiva, $\operatorname{im} f = [-1, +\infty)$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $[-1, +\infty)$ l'inversa è
	>    $$f^{-1} \colon [-1, +\infty) \to [-2, +\infty), \qquad f^{-1}(x) = \frac{(x + 1)^2 - 4}{2} \, .$$
	> 6. *Grafico approssimato.* Si traccia $\sqrt{2x + 4}$ a partire dalla retta $2x + 4$ (parte da $(-2, 0)$, passa per $(-\frac{3}{2}, 1)$ e $(0, 2)$), poi si trasla verso il basso di $1$ unità: parte da $(-2, -1)$, taglia gli assi in $(-\frac{3}{2}, 0)$ e $(0, 1)$, passa per $(\frac{5}{2}, 2)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-2.9, 5.4], "ylim": [-1.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x + 4", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$2x + 4$", "domain": [-2, 0]},
	>       {"fn": "sqrt(2*x + 4)", "color": "gray", "width": 2, "label": "$\\sqrt{2x + 4}$", "domain": [-2, 5.5]},
	>       {"fn": "sqrt(2*x + 4) - 1", "color": "blue", "width": 2.2, "label": "$\\sqrt{2x + 4} - 1$", "domain": [-2, 5.5]}
	>     ] },
	>     { "xlim": [-2.9, 5.4], "ylim": [-1.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(2*x + 4) - 1", "domain": [-2, 5.5], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-2, -1], [-1.5, 0], [0, 1], [2.5, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

4. **[EE]** $f(x) = x^2 - 4$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Funzione polinomiale: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = -4$, quindi $A(0, -4)$.
	>    - Asse $x$ ($f(x) = 0$): $x^2 - 4 = 0 \iff x = \pm 2$, quindi $B(-2, 0)$ e $C(2, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $x < -2 \lor x > 2$; $f(x) < 0$ per $-2 < x < 2$.
	> 4. *Parità.* Dominio simmetrico e $f(-x) = (-x)^2 - 4 = x^2 - 4 = f(x)$ per ogni $x \in \mathbb{R}$: funzione pari (grafico simmetrico rispetto all'asse $y$).
	> 5. *Iniettività, inversa e immagine.* Scriviamo $\text{OUT} = \text{IN}^2 - 4$ e ricaviamo $\text{IN}$:
	>    $$\text{IN}^2 = \text{OUT} + 4 \, .$$
	>    - Esistono soluzioni reali se e solo se $\text{OUT} + 4 \ge 0 \iff \text{OUT} \ge -4$: quindi $\operatorname{im} f = [-4, +\infty)$ (non suriettiva in $\mathbb{R}$).
	>    - Per ogni $\text{OUT} > -4$ si ottengono due valori distinti di $\text{IN}$:
	>      $$\text{IN} = \pm\sqrt{\text{OUT} + 4}$$
	>      (ad esempio a $\text{OUT} = 0$ corrispondono sia $\text{IN} = -2$ sia $\text{IN} = 2$). La relazione inversa associa quindi due uscite allo stesso ingresso: $f$ non è iniettiva e non è invertibile su $\mathbb{R}$.
	>    - Osservazione: restringendo il dominio a $[0, +\infty)$ e il codominio a $[-4, +\infty)$ resta solo $\text{IN} = +\sqrt{\text{OUT} + 4}$, cioè $f^{-1}(x) = \sqrt{x + 4}$.
	> 6. *Grafico approssimato.* Parabola con concavità verso l'alto, vertice $V(0, -4)$ e zeri in $(-2, 0)$ e $(2, 0)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-4.9, 3.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "x^2", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x^2$"},
	>       {"fn": "x^2 - 4", "color": "blue", "width": 2.2, "label": "$x^2 - 4$"}
	>     ] },
	>     { "xlim": [-3.9, 3.9], "ylim": [-4.9, 3.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "x^2 - 4", "color": "red1", "label": "$f(x) = x^2 - 4$"},
	>       {"points": [[0, -4], [-2, 0], [2, 0]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

5. **[EE/F]** $f(x) = (x - 1)^3 + 1$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Funzione polinomiale: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = (-1)^3 + 1 = 0$, quindi $O(0, 0)$.
	>    - Asse $x$ ($f(x) = 0$): $(x - 1)^3 + 1 = 0 \iff (x - 1)^3 = -1 \iff x - 1 = -1 \iff x = 0$, cioè ancora $O(0, 0)$.
	> 3. *Segno.* $(x - 1)^3 + 1 > 0 \iff (x - 1)^3 > -1 \iff x - 1 > -1 \iff x > 0$ (la funzione cubo conserva l'ordine).
	>    - $f(x) > 0$ per $x > 0$;
	>    - $f(x) < 0$ per $x < 0$.
	> 4. *Parità.* Attenzione al tranello: il grafico passa per l'origine, ma ciò non basta per essere dispari! Calcoliamo $f(1) = 1$ e $f(-1) = (-2)^3 + 1 = -7$: $f(-1)$ non è uguale né a $f(1)$ né a $-f(1)$. La funzione non è né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Scriviamo $\text{OUT} = (\text{IN} - 1)^3 + 1$ e ricaviamo $\text{IN}$:
	>    $$(\text{IN} - 1)^3 = \text{OUT} - 1 \iff \text{IN} - 1 = \sqrt[3]{\text{OUT} - 1} \iff \text{IN} = 1 + \sqrt[3]{\text{OUT} - 1} \, .$$
	>    Poiché la radice cubica è definita per ogni numero reale e produce sempre un unico valore senza bisogno di condizioni sul segno, per ogni $\text{OUT} \in \mathbb{R}$ esiste un unico $\text{IN} \in \mathbb{R}$. Quindi $f$ è iniettiva e suriettiva (biiettiva su $\mathbb{R}$), $\operatorname{im} f = \mathbb{R}$, e la funzione inversa è
	>    $$f^{-1} \colon \mathbb{R} \to \mathbb{R}, \qquad f^{-1}(x) = 1 + \sqrt[3]{x - 1} \, .$$
	> 6. *Grafico approssimato.* È il grafico noto di $y = x^3$ traslato di $1$ verso destra e di $1$ verso l'alto: il punto di simmetria $(0, 0)$ di $x^3$ si sposta in $(1, 1)$ (dove la curva è tangente alla retta orizzontale $y = 1$), passa per $(0, 0)$ e $(2, 2)$, scende rapidamente per $x < 0$ (es. $(-1, -7)$) e sale rapidamente per $x > 2$ (es. $(3, 9)$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-2.9, 4.4], "ylim": [-3.9, 4.4], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "x^3", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x^3$"},
	>       {"fn": "(x - 1)^3", "color": "gray", "width": 2, "label": "$(x - 1)^3$"},
	>       {"fn": "(x - 1)^3 + 1", "color": "blue", "width": 2.2, "label": "$(x - 1)^3 + 1$"}
	>     ] },
	>     { "xlim": [-2.9, 4.4], "ylim": [-3.9, 4.4], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "(x - 1)^3 + 1", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, 0], [1, 1], [2, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

6. **[EE/F]** $f(x) = \lvert 2x - 4 \rvert - 2$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il valore assoluto è definito ovunque: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \lvert -4 \rvert - 2 = 2$, quindi $A(0, 2)$.
	>    - Asse $x$ ($f(x) = 0$): $\lvert 2x - 4 \rvert = 2 \iff 2x - 4 = \pm 2 \iff x = 1 \lor x = 3$, quindi $B(1, 0)$ e $C(3, 0)$.
	> 3. *Segno.* $\lvert 2x - 4 \rvert > 2 \iff 2x - 4 < -2 \lor 2x - 4 > 2 \iff x < 1 \lor x > 3$.
	>    - $f(x) > 0$ per $x < 1 \lor x > 3$;
	>    - $f(x) < 0$ per $1 < x < 3$.
	> 4. *Parità.* $f(1) = 0$ mentre $f(-1) = \lvert -6 \rvert - 2 = 4 \neq \pm f(1)$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \lvert 2\,\text{IN} - 4 \rvert - 2$, isoliamo il valore assoluto:
	>    $$\lvert 2\,\text{IN} - 4 \rvert = \text{OUT} + 2 \, .$$
	>    - Poiché un valore assoluto è sempre $\ge 0$, esistono soluzioni se e solo se $\text{OUT} + 2 \ge 0 \iff \text{OUT} \ge -2$: dunque $\operatorname{im} f = [-2, +\infty)$ (non suriettiva in $\mathbb{R}$).
	>    - Per ogni $\text{OUT} > -2$ si ottengono due valori distinti di $\text{IN}$:
	>      $$2\,\text{IN} - 4 = \pm(\text{OUT} + 2) \iff \text{IN} = 2 \pm \frac{\text{OUT} + 2}{2}$$
	>      (ad esempio a $\text{OUT} = 0$ corrispondono $\text{IN} = 1$ e $\text{IN} = 3$). Dunque $f$ non è iniettiva e non è invertibile su $\mathbb{R}$ (lo diventa restringendo il dominio a $[2, +\infty)$ oppure a $(-\infty, 2]$).
	> 6. *Grafico approssimato.* Si parte dalla retta $y = 2x - 4$ (zero in $x = 2$): il valore assoluto ribalta sopra l'asse $x$ la semiretta per $x < 2$ formando una «V» con vertice in $(2, 0)$; traslando verso il basso di $2$ il vertice va in $(2, -2)$ e le due semirette passano per $(1, 0)$, $(0, 2)$ a sinistra e $(3, 0)$, $(4, 2)$ a destra.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-1.4, 5.4], "ylim": [-2.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x - 4", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$2x - 4$"},
	>       {"fn": "abs(2*x - 4)", "color": "gray", "width": 2, "label": "$\\lvert 2x - 4 \\rvert$"},
	>       {"fn": "abs(2*x - 4) - 2", "color": "blue", "width": 2.2, "label": "$\\lvert 2x - 4 \\rvert - 2$"}
	>     ] },
	>     { "xlim": [-1.4, 5.4], "ylim": [-2.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "abs(2*x - 4) - 2", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[2, -2], [1, 0], [3, 0], [0, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

7. **[EE/F]** $f(x) = \dfrac{1}{2x}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il denominatore non deve annullarsi: $2x \neq 0 \iff x \neq 0$, quindi $\operatorname{dom} f = \mathbb{R} \setminus \lbrace 0 \rbrace$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): nessuna, perché $0 \notin \operatorname{dom} f$.
	>    - Asse $x$ ($f(x) = 0$): $\dfrac{1}{2x} = 0$ è impossibile ($1 \neq 0$), quindi nessuno zero.
	> 3. *Segno.* Il numeratore è positivo, quindi il segno coincide con quello di $2x$: $f(x) > 0$ per $x > 0$, $f(x) < 0$ per $x < 0$.
	> 4. *Parità.* Il dominio $\mathbb{R} \setminus \lbrace 0 \rbrace$ è simmetrico rispetto a $0$ e
	>    $$f(-x) = \frac{1}{2(-x)} = -\frac{1}{2x} = -f(x) \qquad \forall x \neq 0 \, .$$
	>    La funzione è dispari (grafico simmetrico rispetto all'origine).
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \dfrac{1}{2\,\text{IN}}$ (con $\text{IN} \neq 0$) segue subito $\text{OUT} \neq 0$ e si ricava in modo unico:
	>    $$\text{IN} = \frac{1}{2\,\text{OUT}} \, .$$
	>    Per ogni $\text{OUT} \neq 0$ esiste un unico $\text{IN} \neq 0$: dunque $f$ è iniettiva, $\operatorname{im} f = \mathbb{R} \setminus \lbrace 0 \rbrace$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $\mathbb{R} \setminus \lbrace 0 \rbrace$ l'inversa è
	>    $$f^{-1} \colon \mathbb{R} \setminus \lbrace 0 \rbrace \to \mathbb{R} \setminus \lbrace 0 \rbrace, \qquad f^{-1}(x) = \frac{1}{2x} \, ,$$
	>    che coincide con $f$ stessa.
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 0$: se $x$ è positivo e piccolissimo, il denominatore $2x$ è positivo e vicinissimo a $0$, quindi $f(x)$ diventa grandissimo e positivo; se $x$ è negativo e vicinissimo a $0$, $f(x)$ è negativo e grandissimo in valore assoluto. La retta $x = 0$ è un asintoto verticale.
	>    - Verso $+\infty$ e $-\infty$: se $x$ è grandissimo e positivo, anche $2x$ lo è, quindi $\frac{1}{2x}$ si avvicina a $0$ restando positivo; se $x$ è negativo e grandissimo in valore assoluto, $\frac{1}{2x}$ si avvicina a $0$ restando negativo. La retta $y = 0$ è un asintoto orizzontale.
	> 7. *Grafico approssimato.* Si parte dalla retta $h(x) = 2x$: in $x = \pm\frac{1}{2}$ la retta vale $\pm 1$, quindi anche $f(\pm\frac{1}{2}) = \pm 1$; vicino a $0$ i due rami crescono in valore assoluto senza limitazioni e lontano dall'origine si schiacciano sull'asse $x$, rispettando la simmetria dispari.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-3.9, 3.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$1$"},
	>       {"fn": "2*x", "color": "gray", "width": 2, "label": "$2x$"},
	>       {"fn": "1/(2*x)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{2x}$"}
	>     ] },
	>     { "xlim": [-3.9, 3.9], "ylim": [-3.9, 3.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "1/(2*x)", "color": "red1", "label": "$f(x) = \\frac{1}{2x}$"},
	>       {"points": [[0.5, 1], [-0.5, -1]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

8. **[F]** $f(x) = 2 - \sqrt{x + 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x + 1 \ge 0 \iff x \ge -1 \implies \operatorname{dom} f = [-1, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = 2 - 1 = 1$, quindi $A(0, 1)$.
	>    - Asse $x$ ($f(x) = 0$): $\sqrt{x + 1} = 2 \iff x + 1 = 4 \iff x = 3$, quindi $B(3, 0)$.
	> 3. *Segno.* $2 - \sqrt{x + 1} > 0 \iff \sqrt{x + 1} < 2$. Tenendo conto del dominio $x + 1 \ge 0$, eleviamo al quadrato: $0 \le x + 1 < 4 \iff -1 \le x < 3$.
	>    - $f(x) > 0$ per $-1 \le x < 3$;
	>    - $f(x) < 0$ per $x > 3$.
	> 4. *Parità.* Il dominio $[-1, +\infty)$ non è simmetrico rispetto a $0$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Isoliamo la radice in $\text{OUT} = 2 - \sqrt{\text{IN} + 1}$:
	>    $$\sqrt{\text{IN} + 1} = 2 - \text{OUT} \, .$$
	>    Imponiamo $2 - \text{OUT} \ge 0 \iff \text{OUT} \le 2$ prima di elevare al quadrato:
	>    $$\begin{cases} \text{OUT} \le 2 \\ \text{IN} + 1 = (2 - \text{OUT})^2 \end{cases} \iff \begin{cases} \text{OUT} \le 2 \\ \text{IN} = (2 - \text{OUT})^2 - 1 \end{cases}$$
	>    Per ogni $\text{OUT} \le 2$ si trova un unico $\text{IN} \ge -1$: quindi $f$ è iniettiva, $\operatorname{im} f = (-\infty, 2]$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $(-\infty, 2]$ l'inversa è
	>    $$f^{-1} \colon (-\infty, 2] \to [-1, +\infty), \qquad f^{-1}(x) = (2 - x)^2 - 1 \, .$$
	> 6. *Grafico approssimato.* Si parte da $\sqrt{x + 1}$ (dalla retta $x + 1$: parte in $(-1, 0)$, passa per $(0, 1)$ e $(3, 2)$), la si riflette rispetto all'asse $x$ ottenendo $-\sqrt{x + 1}$ e la si trasla verso l'alto di $2$: parte da $(-1, 2)$, scende per $(0, 1)$ e $(3, 0)$, e prosegue sotto l'asse $x$ (passa per $(8, -1)$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-1.9, 8.9], "ylim": [-3.4, 3.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(x + 1)", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$\\sqrt{x + 1}$", "domain": [-1, 9]},
	>       {"fn": "-sqrt(x + 1)", "color": "gray", "width": 2, "label": "$-\\sqrt{x + 1}$", "domain": [-1, 9]},
	>       {"fn": "2 - sqrt(x + 1)", "color": "blue", "width": 2.2, "label": "$2 - \\sqrt{x + 1}$", "domain": [-1, 9]}
	>     ] },
	>     { "xlim": [-1.9, 8.9], "ylim": [-1.9, 3.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2 - sqrt(x + 1)", "domain": [-1, 9], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-1, 2], [0, 1], [3, 0], [8, -1]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

9. **[F]** $f(x) = \sqrt{9 - x^2}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il radicando deve essere non negativo:
	>    $$9 - x^2 \ge 0 \iff -3 \le x \le 3 \implies \operatorname{dom} f = [-3, 3] \, .$$
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \sqrt{9} = 3$, quindi $A(0, 3)$.
	>    - Asse $x$ ($f(x) = 0$): $9 - x^2 = 0 \iff x = \pm 3$, quindi $B(-3, 0)$ e $C(3, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $-3 < x < 3$; $f(-3) = f(3) = 0$; mai negativa.
	> 4. *Parità.* Il dominio $[-3, 3]$ è simmetrico rispetto a $0$ e $f(-x) = \sqrt{9 - (-x)^2} = \sqrt{9 - x^2} = f(x)$: funzione pari (grafico simmetrico rispetto all'asse $y$).
	> 5. *Iniettività, inversa e immagine.* Scriviamo $\text{OUT} = \sqrt{9 - \text{IN}^2}$. Prima di elevare al quadrato imponiamo $\text{OUT} \ge 0$:
	>    $$\begin{cases} \text{OUT} \ge 0 \\ \text{OUT}^2 = 9 - \text{IN}^2 \end{cases} \iff \begin{cases} \text{OUT} \ge 0 \\ \text{IN}^2 = 9 - \text{OUT}^2 \end{cases}$$
	>    Affinché $\text{IN}^2 = 9 - \text{OUT}^2$ abbia soluzioni reali serve una seconda condizione: $9 - \text{OUT}^2 \ge 0 \iff -3 \le \text{OUT} \le 3$.
	>    - Mettendo insieme $\text{OUT} \ge 0$ e $-3 \le \text{OUT} \le 3$, si ottiene $0 \le \text{OUT} \le 3$, cioè $\operatorname{im} f = [0, 3]$ (non suriettiva in $\mathbb{R}$).
	>    - Per ogni $0 \le \text{OUT} < 3$ ci sono due valori distinti di $\text{IN}$ nel dominio:
	>      $$\text{IN} = \pm\sqrt{9 - \text{OUT}^2}$$
	>      (ad esempio a $\text{OUT} = 0$ corrispondono $\text{IN} = -3$ e $\text{IN} = 3$). Dunque $f$ non è iniettiva e non è invertibile su $[-3, 3]$ (lo diventa restringendo il dominio a $[0, 3]$ oppure a $[-3, 0]$).
	> 6. *Grafico approssimato.* Si parte dalla parabola $h(x) = 9 - x^2$ ristretta a $[-3, 3]$ (zeri in $\pm 3$, vertice in $(0, 9)$): prendendone la radice, gli zeri restano in $(-3, 0)$ e $(3, 0)$ e il massimo scende da $9$ a $\sqrt{9} = 3$. Inoltre $y = \sqrt{9 - x^2}$ equivale a $x^2 + y^2 = 9$ con $y \ge 0$: è esattamente la semicirconferenza superiore centrata nell'origine di raggio $3$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-4.4, 4.4], "ylim": [-0.9, 9.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "9 - x^2", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$h(x) = 9 - x^2$", "domain": [-3.3, 3.3]},
	>       {"fn": "1", "color": "black4", "dash": "2,4", "width": 1, "label": "$y = 1$"},
	>       {"fn": "sqrt(9 - x^2)", "color": "blue", "width": 2.2, "label": "$\\sqrt{h(x)}$", "domain": [-3, 3]}
	>     ] },
	>     { "xlim": [-4.4, 4.4], "ylim": [-0.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(9 - x^2)", "domain": [-3, 3], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-3, 0], [0, 3], [3, 0]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

10. **[F]** $f(x) = \dfrac{2x + 1}{x - 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il denominatore non deve annullarsi: $x - 1 \neq 0 \iff x \neq 1$, quindi $\operatorname{dom} f = \mathbb{R} \setminus \lbrace 1 \rbrace$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \dfrac{1}{-1} = -1$, quindi $A(0, -1)$.
	>    - Asse $x$ ($f(x) = 0$): $\dfrac{2x + 1}{x - 1} = 0 \iff 2x + 1 = 0 \iff x = -\dfrac{1}{2}$ (accettabile perché $-\frac{1}{2} \neq 1$), quindi $B\!\left(-\dfrac{1}{2}, 0\right)$.
	> 3. *Segno.* Numeratore $2x + 1 > 0 \iff x > -\frac{1}{2}$; denominatore $x - 1 > 0 \iff x > 1$. Con lo studio dei segni:
	>    - $f(x) > 0$ per $x < -\dfrac{1}{2} \lor x > 1$;
	>    - $f(x) < 0$ per $-\dfrac{1}{2} < x < 1$.
	> 4. *Parità.* Il dominio $\mathbb{R} \setminus \lbrace 1 \rbrace$ non è simmetrico rispetto a $0$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Per $\text{IN} \neq 1$, moltiplichiamo entrambi i membri di $\text{OUT} = \dfrac{2\,\text{IN} + 1}{\text{IN} - 1}$ per $\text{IN} - 1$:
	>    $$\text{OUT}\,(\text{IN} - 1) = 2\,\text{IN} + 1 \iff \text{OUT}\cdot\text{IN} - 2\,\text{IN} = \text{OUT} + 1 \iff \text{IN}\,(\text{OUT} - 2) = \text{OUT} + 1 \, .$$
	>    - Se $\text{OUT} = 2$, l'equazione diventa $0 = 3$, impossibile: quindi $2 \notin \operatorname{im} f$.
	>    - Se $\text{OUT} \neq 2$, si divide per $\text{OUT} - 2$ ottenendo un unico valore
	>      $$\text{IN} = \frac{\text{OUT} + 1}{\text{OUT} - 2} \, .$$
	>      Controlliamo che non cada mai nel punto escluso $\text{IN} = 1$: $\dfrac{\text{OUT} + 1}{\text{OUT} - 2} = 1 \iff \text{OUT} + 1 = \text{OUT} - 2 \iff 1 = -2$, impossibile.
	>    Dunque $f$ è iniettiva, $\operatorname{im} f = \mathbb{R} \setminus \lbrace 2 \rbrace$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $\mathbb{R} \setminus \lbrace 2 \rbrace$ l'inversa è
	>    $$f^{-1} \colon \mathbb{R} \setminus \lbrace 2 \rbrace \to \mathbb{R} \setminus \lbrace 1 \rbrace, \qquad f^{-1}(x) = \frac{x + 1}{x - 2} \, .$$
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 1$: il numeratore vale circa $2(1) + 1 = 3 > 0$. Per $x$ leggermente maggiore di $1$ il denominatore $x - 1$ è positivo e piccolissimo, quindi $f(x)$ diventa grandissimo e positivo; per $x$ leggermente minore di $1$, $x - 1$ è negativo e piccolissimo, quindi $f(x)$ è negativo e grandissimo in valore assoluto. Asintoto verticale: $x = 1$.
	>    - Verso $+\infty$ e $-\infty$: per $\lvert x \rvert$ grandissimo prevalgono i termini $2x$ e $x$ (oppure osserviamo che $\frac{2x + 1}{x - 1} = 2 + \frac{3}{x - 1}$): la frazione $\frac{3}{x - 1}$ diventa piccolissima, quindi $f(x)$ si avvicina sempre di più a $2$ (restando sopra per $x$ grande e positivo, sotto per $x$ negativo e grande in valore assoluto). Asintoto orizzontale: $y = 2$, in pieno accordo con $\operatorname{im} f = \mathbb{R} \setminus \lbrace 2 \rbrace$.
	> 7. *Grafico approssimato.* Tracciamo tratteggiati gli asintoti $x = 1$ e $y = 2$, segniamo le intersezioni $\left(-\frac{1}{2}, 0\right)$ e $(0, -1)$ e alcuni punti di appoggio — come $(-2, 1)$, $(2, 5)$ e $(4, 3)$ — raccordando i due rami dell'iperbole.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-4.9, 6.9], "ylim": [-4.9, 6.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "2*x + 1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$2x + 1$"},
	>       {"fn": "x - 1", "color": "gray", "width": 2, "label": "$x - 1$"},
	>       {"fn": "1/(x - 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x - 1}$"}
	>     ] },
	>     { "xlim": [-4.9, 6.9], "ylim": [-4.9, 6.9], "aspectRatio": "1:1", "legend": true, "data": [
	>       {"fn": "2", "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = 2$"},
	>       {"x": 1, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = 1$"},
	>       {"fn": "(2*x + 1)/(x - 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-2, 1], [-0.5, 0], [0, -1], [2, 5], [4, 3]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

11. **[F+]** $f(x) = \dfrac{1}{\sqrt{x - 1}}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il radicando deve essere non negativo ($x - 1 \ge 0$) e il denominatore non deve annullarsi ($\sqrt{x - 1} \neq 0 \iff x \neq 1$). Insieme danno la disequazione stretta:
	>    $$x - 1 > 0 \iff x > 1 \implies \operatorname{dom} f = (1, +\infty) \, .$$
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): nessuna, perché $0 \notin (1, +\infty)$.
	>    - Asse $x$ ($f(x) = 0$): $\dfrac{1}{\sqrt{x - 1}} = 0$ è impossibile ($1 \neq 0$), quindi nessuno zero.
	> 3. *Segno.* Sia il numeratore ($1$) sia il denominatore ($\sqrt{x - 1}$, dove esiste) sono strettamente positivi: $f(x) > 0$ per ogni $x > 1$.
	> 4. *Parità.* Il dominio $(1, +\infty)$ non è simmetrico rispetto a $0$: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \dfrac{1}{\sqrt{\text{IN} - 1}}$, poiché la frazione è strettamente positiva, imponiamo $\text{OUT} > 0$:
	>    $$\begin{cases} \text{OUT} > 0 \\ \sqrt{\text{IN} - 1} = \dfrac{1}{\text{OUT}} \end{cases} \iff \begin{cases} \text{OUT} > 0 \\ \text{IN} - 1 = \dfrac{1}{\text{OUT}^2} \end{cases} \iff \begin{cases} \text{OUT} > 0 \\ \text{IN} = 1 + \dfrac{1}{\text{OUT}^2} \end{cases}$$
	>    Per ogni $\text{OUT} > 0$ si ottiene un unico $\text{IN} = 1 + \frac{1}{\text{OUT}^2} > 1$ (sempre nel dominio di $f$). Dunque $f$ è iniettiva, $\operatorname{im} f = (0, +\infty)$ (non suriettiva in $\mathbb{R}$), e restringendo il codominio a $(0, +\infty)$ l'inversa è
	>    $$f^{-1} \colon (0, +\infty) \to (1, +\infty), \qquad f^{-1}(x) = 1 + \frac{1}{x^2} \, .$$
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 1$ (solo da destra, perché per $x \le 1$ la funzione non esiste): se $x$ è leggermente maggiore di $1$, $x - 1$ e $\sqrt{x - 1}$ sono positivi e piccolissimi, quindi il reciproco $\frac{1}{\sqrt{x - 1}}$ diventa grandissimo e positivo. La retta $x = 1$ è un asintoto verticale.
	>    - Verso $+\infty$: se $x$ è grandissimo, $\sqrt{x - 1}$ cresce senza limitazioni, quindi $f(x)$ si avvicina a $0$ restando positiva. La retta $y = 0$ è un asintoto orizzontale. (Verso $-\infty$ non si studia nulla perché la funzione non è definita per $x \le 1$.)
	> 7. *Grafico approssimato.* Si costruisce $\sqrt{x - 1}$ a partire dalla retta $x - 1$ (passa per $(2, 1)$ e $(5, 2)$) e se ne fa il reciproco: il punto $(2, 1)$ resta fermo, tra $1$ e $2$ i valori di $\sqrt{x - 1}$ sono tra $0$ e $1$ quindi il reciproco diventa sempre più grande (es. $f(\frac{5}{4}) = 2$), mentre per $x > 2$ scende lentamente verso $0$ (es. $f(5) = \frac{1}{2}$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-0.4, 6.9], "ylim": [-0.4, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$1$"},
	>       {"fn": "sqrt(x - 1)", "color": "gray", "width": 2, "label": "$\\sqrt{x - 1}$", "domain": [1, 7]},
	>       {"fn": "1 / sqrt(x - 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{\\sqrt{x - 1}}$", "domain": [1.02, 7]}
	>     ] },
	>     { "xlim": [-0.4, 6.9], "ylim": [-0.4, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": 1, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = 1$"},
	>       {"fn": "1 / sqrt(x - 1)", "domain": [1.02, 7], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[1.25, 2], [2, 1], [5, 0.5]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

12. **[PD-]** $f(x) = \dfrac{1}{x^2 - 4}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Il denominatore non deve annullarsi: $x^2 - 4 \neq 0 \iff x \neq \pm 2$, quindi $\operatorname{dom} f = \mathbb{R} \setminus \lbrace -2, 2 \rbrace$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = -\dfrac{1}{4}$, quindi $A\!\left(0, -\dfrac{1}{4}\right)$.
	>    - Asse $x$ ($f(x) = 0$): $\dfrac{1}{x^2 - 4} = 0$ è impossibile ($1 \neq 0$), quindi nessuno zero.
	> 3. *Segno.* Il numeratore è positivo, quindi il segno coincide con quello di $x^2 - 4$:
	>    - $f(x) > 0$ per $x < -2 \lor x > 2$;
	>    - $f(x) < 0$ per $-2 < x < 2$.
	> 4. *Parità.* Il dominio $\mathbb{R} \setminus \lbrace -2, 2 \rbrace$ è simmetrico rispetto a $0$ e
	>    $$f(-x) = \frac{1}{(-x)^2 - 4} = \frac{1}{x^2 - 4} = f(x) \qquad \forall x \neq \pm 2 \, .$$
	>    La funzione è pari (grafico simmetrico rispetto all'asse $y$).
	> 5. *Iniettività, inversa e immagine.* Scriviamo $\text{OUT} = \dfrac{1}{\text{IN}^2 - 4}$ (da cui subito $\text{OUT} \neq 0$) e isoliamo $\text{IN}^2$:
	>    $$\text{IN}^2 - 4 = \frac{1}{\text{OUT}} \iff \text{IN}^2 = 4 + \frac{1}{\text{OUT}} = \frac{4\,\text{OUT} + 1}{\text{OUT}} \, .$$
	>    Affinché esistano soluzioni reali $\text{IN}$, il secondo membro deve essere $\ge 0$:
	>    $$\frac{4\,\text{OUT} + 1}{\text{OUT}} \ge 0 \iff \text{OUT} \le -\frac{1}{4} \;\lor\; \text{OUT} > 0 \, .$$
	>    (Inoltre $\text{IN} = \pm 2$ non può mai uscire, perché richiederebbe $\frac{1}{\text{OUT}} = 0$, impossibile.)
	>    - Dunque l'immagine è l'unione di due intervalli: $\operatorname{im} f = \left(-\infty, -\dfrac{1}{4}\right] \cup (0, +\infty)$ (la fascia $\left(-\frac{1}{4}, 0\right]$ non viene mai raggiunta, quindi $f$ non è suriettiva in $\mathbb{R}$).
	>    - Per ogni $\text{OUT}$ nell'immagine diverso da $-\frac{1}{4}$ si ottengono due valori distinti di $\text{IN}$:
	>      $$\text{IN} = \pm\sqrt{4 + \frac{1}{\text{OUT}}}$$
	>      (ad esempio a $\text{OUT} = -\frac{1}{3}$ corrispondono $\text{IN} = -1$ e $\text{IN} = 1$). Dunque $f$ non è iniettiva e non è invertibile sul suo dominio.
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 2$: per $x$ leggermente maggiore di $2$, $x^2 - 4$ è positivo e piccolissimo, quindi $f(x)$ diventa grandissimo e positivo; per $x$ leggermente minore di $2$, $x^2 - 4$ è negativo e piccolissimo, quindi $f(x)$ è negativo e grandissimo in valore assoluto. Asintoto verticale: $x = 2$.
	>    - Vicino a $x = -2$: per la simmetria pari, $f(x)$ diventa grandissimo e positivo per $x$ leggermente minore di $-2$, negativo e grandissimo in valore assoluto per $x$ leggermente maggiore di $-2$. Asintoto verticale: $x = -2$.
	>    - Verso $+\infty$ e $-\infty$: $x^2 - 4$ diventa grandissimo e positivo, quindi $f(x)$ si schiaccia verso $0$ restando positiva. Asintoto orizzontale: $y = 0$.
	> 7. *Grafico approssimato.* Si parte dalla parabola $h(x) = x^2 - 4$ e se ne prende il reciproco: negli zeri della parabola ($\pm 2$) ci sono due asintoti verticali; nel vertice $(0, -4)$ il reciproco vale $-\frac{1}{4}$ (punto più alto dell'arco centrale negativo, che scende verso il basso senza limitazioni avvicinandosi a $\pm 2$); per $\lvert x \rvert > 2$ i due rami positivi scendono dall'alto (passando per $(\pm\sqrt{5}, 1)$) e si schiacciano sull'asse $x$ restando sopra.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-5.4, 5.4], "ylim": [-4.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$1$"},
	>       {"fn": "x^2 - 4", "color": "gray", "width": 2, "label": "$x^2 - 4$"},
	>       {"fn": "1 / (x^2 - 4)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x^2 - 4}$"}
	>     ] },
	>     { "xlim": [-5.4, 5.4], "ylim": [-3.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": -2, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = \\pm 2$"},
	>       {"x": 2, "color": "black4", "dash": "5,5", "width": 1.3},
	>       {"fn": "1 / (x^2 - 4)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, -0.25], [-1, -0.3333], [1, -0.3333]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

13. **[EE/F]** $f(x) = \lvert x^2 - 4 \rvert$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Polinomio e valore assoluto sono sempre definiti: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \lvert -4 \rvert = 4$, quindi $A(0, 4)$.
	>    - Asse $x$ ($f(x) = 0$): $\lvert x^2 - 4 \rvert = 0 \iff x^2 = 4 \iff x = \pm 2$, quindi $B(-2, 0)$ e $C(2, 0)$.
	> 3. *Segno.* Un valore assoluto è sempre $\ge 0$: $f(x) > 0$ per $x \neq \pm 2$, $f(\pm 2) = 0$, mai negativa.
	> 4. *Parità.* Il dominio è simmetrico e $f(-x) = \lvert (-x)^2 - 4 \rvert = \lvert x^2 - 4 \rvert = f(x)$: la funzione è pari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \lvert \text{IN}^2 - 4 \rvert$ segue subito $\text{OUT} \ge 0$; con questa condizione l'equazione equivale a
	>    $$\text{IN}^2 - 4 = \text{OUT} \;\lor\; \text{IN}^2 - 4 = -\text{OUT} \iff \text{IN}^2 = 4 + \text{OUT} \;\lor\; \text{IN}^2 = 4 - \text{OUT} \, .$$
	>    - $\text{IN}^2 = 4 + \text{OUT}$ ha sempre le due soluzioni $\text{IN} = \pm\sqrt{4 + \text{OUT}}$ (perché $\text{OUT} \ge 0$);
	>    - $\text{IN}^2 = 4 - \text{OUT}$ ha soluzioni $\text{IN} = \pm\sqrt{4 - \text{OUT}}$ solo se $\text{OUT} \le 4$.
	>
	>    Quindi $\operatorname{im} f = [0, +\infty)$ e il numero di $\text{IN}$ associati a uno stesso $\text{OUT}$ è $2$ (per $\text{OUT} = 0$ e per $\text{OUT} > 4$), $4$ (per $0 < \text{OUT} < 4$) oppure $3$ (per $\text{OUT} = 4$: $\text{IN} = 0$ e $\text{IN} = \pm 2\sqrt{2}$). La funzione non è iniettiva.
	> 6. *Grafico approssimato.* Si disegna la parabola $h(x) = x^2 - 4$ (vertice $(0, -4)$, zeri $\pm 2$) e se ne ribalta rispetto all'asse $x$ la parte negativa, cioè l'arco tra $-2$ e $2$: si ottiene una «W» con le due punte in $(\pm 2, 0)$ e l'arco centrale con massimo in $(0, 4)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-4.4, 4.4], "ylim": [-4.9, 6.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x^2", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x^2$"},
	>       {"fn": "x^2 - 4", "color": "gray", "width": 2, "label": "$x^2 - 4$"},
	>       {"fn": "abs(x^2 - 4)", "color": "blue", "width": 2.2, "label": "$\\lvert x^2 - 4 \\rvert$"}
	>     ] },
	>     { "xlim": [-4.4, 4.4], "ylim": [-4.9, 6.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "abs(x^2 - 4)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-2, 0], [2, 0], [0, 4]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

14. **[F]** $f(x) = \sqrt{x^2 - 4}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x^2 - 4 \ge 0 \iff x \le -2 \lor x \ge 2$, quindi $\operatorname{dom} f = (-\infty, -2] \cup [2, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $0 \notin \operatorname{dom} f$, nessuna intersezione.
	>    - Asse $x$ ($f(x) = 0$): $x^2 - 4 = 0 \iff x = \pm 2$, quindi $A(-2, 0)$ e $B(2, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $x < -2 \lor x > 2$, $f(\pm 2) = 0$, mai negativa.
	> 4. *Parità.* Il dominio è simmetrico e $f(-x) = \sqrt{(-x)^2 - 4} = f(x)$: pari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \sqrt{\text{IN}^2 - 4}$, imponendo $\text{OUT} \ge 0$ prima di elevare al quadrato:
	>    $$\begin{cases} \text{OUT} \ge 0 \\ \text{OUT}^2 = \text{IN}^2 - 4 \end{cases} \iff \begin{cases} \text{OUT} \ge 0 \\ \text{IN} = \pm\sqrt{\text{OUT}^2 + 4} \end{cases}$$
	>    Entrambi i valori hanno $\lvert \text{IN} \rvert \ge 2$, quindi appartengono al dominio. Dunque $\operatorname{im} f = [0, +\infty)$; per ogni $\text{OUT} > 0$ ci sono due valori opposti di $\text{IN}$ (ad esempio $f(-\sqrt{5}) = f(\sqrt{5}) = 1$): $f$ non è iniettiva.
	> 6. *Grafico approssimato.* Due rami simmetrici rispetto all'asse $y$ che partono da $(\pm 2, 0)$ e salgono, passando per $(\pm\sqrt{5}, 1)$ e $(\pm 2\sqrt{2}, 2)$. Per $\lvert x \rvert$ grande il $-4$ sotto radice conta sempre meno e $f(x)$ è vicinissimo a $\sqrt{x^2} = \lvert x \rvert$: i rami si avvicinano alle rette $y = x$ e $y = -x$ (sono due rami di iperbole).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-6.4, 6.4], "ylim": [-4.9, 5.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x^2 - 4", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$h(x) = x^2 - 4$"},
	>       {"fn": "1", "color": "black4", "dash": "2,4", "width": 1, "label": "$y = 1$"},
	>       {"fn": "sqrt(x^2 - 4)", "color": "blue", "width": 2.2, "label": "$\\sqrt{h(x)}$", "domain": [2, 6.5]},
	>       {"fn": "sqrt(x^2 - 4)", "color": "blue", "width": 2.2, "domain": [-6.5, -2]}
	>     ] },
	>     { "xlim": [-6.4, 6.4], "ylim": [-0.9, 5.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "abs(x)", "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = \\lvert x \\rvert$"},
	>       {"fn": "sqrt(x^2 - 4)", "domain": [2, 6.5], "color": "red1", "label": "$f(x)$"},
	>       {"fn": "sqrt(x^2 - 4)", "domain": [-6.5, -2], "color": "red1"},
	>       {"points": [[-2, 0], [2, 0], [2.2361, 1], [-2.2361, 1], [2.8284, 2], [-2.8284, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

15. **[F]** $f(x) = \dfrac{1}{\lvert x - 2 \rvert}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $\lvert x - 2 \rvert \neq 0 \iff x \neq 2$: $\operatorname{dom} f = \mathbb{R} \setminus \lbrace 2 \rbrace$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$ ($x = 0$): $f(0) = \dfrac{1}{2}$, quindi $A\!\left(0, \dfrac{1}{2}\right)$.
	>    - Asse $x$: il numeratore non si annulla mai, nessuno zero.
	> 3. *Segno.* Numeratore e denominatore sono positivi: $f(x) > 0$ su tutto il dominio.
	> 4. *Parità.* Il dominio non è simmetrico rispetto a $0$ ($-2$ appartiene al dominio, $2$ no): né pari né dispari. Il grafico è però simmetrico rispetto alla retta $x = 2$.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \dfrac{1}{\lvert \text{IN} - 2 \rvert}$ segue $\text{OUT} > 0$, e allora
	>    $$\lvert \text{IN} - 2 \rvert = \frac{1}{\text{OUT}} \iff \text{IN} = 2 \pm \frac{1}{\text{OUT}} \, ,$$
	>    due valori distinti e diversi da $2$. Dunque $\operatorname{im} f = (0, +\infty)$ e $f$ non è iniettiva (ad esempio $f(1) = f(3) = 1$).
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 2$ (da entrambi i lati) $\lvert x - 2 \rvert$ è positivo e piccolissimo, quindi $f(x)$ diventa grandissimo e positivo: asintoto verticale $x = 2$.
	>    - Verso $+\infty$ e $-\infty$: $\lvert x - 2 \rvert$ diventa grandissimo e $f(x)$ si avvicina a $0$ restando positiva: asintoto orizzontale $y = 0$.
	> 7. *Grafico approssimato.* È il grafico di $\frac{1}{\lvert x \rvert}$ traslato di $2$ verso destra: due rami positivi simmetrici rispetto a $x = 2$, passanti per $(1, 1)$, $(3, 1)$, $\left(0, \frac{1}{2}\right)$ e $\left(4, \frac{1}{2}\right)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.4, 7.4], "ylim": [-0.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$1$"},
	>       {"fn": "abs(x - 2)", "color": "gray", "width": 2, "label": "$\\lvert x - 2 \\rvert$"},
	>       {"fn": "1 / abs(x - 2)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{\\lvert x - 2 \\rvert}$"}
	>     ] },
	>     { "xlim": [-3.4, 7.4], "ylim": [-0.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": 2, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = 2$"},
	>       {"fn": "1 / abs(x - 2)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[1, 1], [3, 1], [0, 0.5], [4, 0.5]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

16. **[F]** $f(x) = \sqrt{\lvert x \rvert - 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $\lvert x \rvert - 1 \ge 0 \iff \lvert x \rvert \ge 1 \iff x \le -1 \lor x \ge 1$: $\operatorname{dom} f = (-\infty, -1] \cup [1, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $0 \notin \operatorname{dom} f$, nessuna intersezione.
	>    - Asse $x$: $\lvert x \rvert = 1 \iff x = \pm 1$, quindi $A(-1, 0)$ e $B(1, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $\lvert x \rvert > 1$, $f(\pm 1) = 0$, mai negativa.
	> 4. *Parità.* Dominio simmetrico e $f(-x) = \sqrt{\lvert -x \rvert - 1} = f(x)$: pari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \sqrt{\lvert \text{IN} \rvert - 1}$, con $\text{OUT} \ge 0$:
	>    $$\text{OUT}^2 = \lvert \text{IN} \rvert - 1 \iff \lvert \text{IN} \rvert = \text{OUT}^2 + 1 \iff \text{IN} = \pm(\text{OUT}^2 + 1) \, .$$
	>    Dunque $\operatorname{im} f = [0, +\infty)$; per ogni $\text{OUT} \ge 0$ ci sono due valori opposti di $\text{IN}$ (anche per $\text{OUT} = 0$: $\text{IN} = \pm 1$): non iniettiva.
	> 6. *Grafico approssimato.* Per $x \ge 1$ è $\sqrt{x - 1}$, cioè la radice tracciata a partire dalla semiretta $x - 1$ (punti fissi $(1, 0)$ e $(2, 1)$, poi $(5, 2)$); per $x \le -1$ si riflette questo ramo rispetto all'asse $y$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-6.4, 6.4], "ylim": [-1.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "abs(x)", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$\\lvert x \\rvert$"},
	>       {"fn": "abs(x) - 1", "color": "gray", "width": 2, "label": "$\\lvert x \\rvert - 1$"},
	>       {"fn": "sqrt(abs(x) - 1)", "color": "blue", "width": 2.2, "label": "$\\sqrt{\\lvert x \\rvert - 1}$", "domain": [1, 6.5]},
	>       {"fn": "sqrt(abs(x) - 1)", "color": "blue", "width": 2.2, "domain": [-6.5, -1]}
	>     ] },
	>     { "xlim": [-6.4, 6.4], "ylim": [-0.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(abs(x) - 1)", "domain": [1, 6.5], "color": "red1", "label": "$f(x)$"},
	>       {"fn": "sqrt(abs(x) - 1)", "domain": [-6.5, -1], "color": "red1"},
	>       {"points": [[-1, 0], [1, 0], [2, 1], [-2, 1], [5, 2], [-5, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

17. **[F]** $f(x) = \dfrac{x^2 - 1}{x^2 + 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x^2 + 1 > 0$ per ogni $x$: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $f(0) = -1$, quindi $A(0, -1)$.
	>    - Asse $x$: $x^2 - 1 = 0 \iff x = \pm 1$, quindi $B(-1, 0)$ e $C(1, 0)$.
	> 3. *Segno.* Il denominatore è positivo, quindi il segno è quello di $x^2 - 1$: $f(x) > 0$ per $x < -1 \lor x > 1$, $f(x) < 0$ per $-1 < x < 1$.
	> 4. *Parità.* $f(-x) = \dfrac{x^2 - 1}{x^2 + 1} = f(x)$: pari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT}(\text{IN}^2 + 1) = \text{IN}^2 - 1$:
	>    $$\text{IN}^2(\text{OUT} - 1) = -1 - \text{OUT} \, .$$
	>    Se $\text{OUT} = 1$ si ottiene $0 = -2$, impossibile: il valore $1$ non viene mai raggiunto. Se $\text{OUT} \neq 1$:
	>    $$\text{IN}^2 = \frac{1 + \text{OUT}}{1 - \text{OUT}} \, ,$$
	>    che ha soluzioni solo se $\dfrac{1 + \text{OUT}}{1 - \text{OUT}} \ge 0 \iff -1 \le \text{OUT} < 1$. Quindi $\operatorname{im} f = [-1, 1)$; per $-1 < \text{OUT} < 1$ ci sono due valori opposti $\text{IN} = \pm\sqrt{\frac{1 + \text{OUT}}{1 - \text{OUT}}}$: non iniettiva.
	> 6. *Margini del dominio.* Non ci sono punti esclusi. Verso $\pm\infty$: scrivendo $f(x) = 1 - \dfrac{2}{x^2 + 1}$ si vede che, per $\lvert x \rvert$ grande, $f(x)$ si avvicina a $1$ restando sempre un po' sotto: asintoto orizzontale $y = 1$.
	> 7. *Grafico approssimato.* Curva a forma di «valle» simmetrica rispetto all'asse $y$: minimo $-1$ in $x = 0$, passa per $(\pm 1, 0)$, poi sale avvicinandosi alla retta $y = 1$ senza mai toccarla.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-1.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x^2 - 1", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x^2 - 1$"},
	>       {"fn": "x^2 + 1", "color": "gray", "width": 2, "label": "$x^2 + 1$"},
	>       {"fn": "1 / (x^2 + 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x^2 + 1}$"}
	>     ] },
	>     { "xlim": [-6.4, 6.4], "ylim": [-1.9, 1.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = 1$"},
	>       {"fn": "(x^2 - 1) / (x^2 + 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, -1], [-1, 0], [1, 0]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

18. **[F+]** $f(x) = \dfrac{2x}{x^2 + 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x^2 + 1 > 0$ sempre: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.* $f(0) = 0$ ed è l'unico zero: $O(0, 0)$.
	> 3. *Segno.* Il denominatore è positivo, quindi $f$ ha il segno di $x$: $f(x) > 0$ per $x > 0$, $f(x) < 0$ per $x < 0$.
	> 4. *Parità.* $f(-x) = \dfrac{-2x}{x^2 + 1} = -f(x)$: dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT}(\text{IN}^2 + 1) = 2\,\text{IN}$ si ottiene
	>    $$\text{OUT}\,\text{IN}^2 - 2\,\text{IN} + \text{OUT} = 0 \, .$$
	>    - Se $\text{OUT} = 0$: $\text{IN} = 0$.
	>    - Se $\text{OUT} \neq 0$ l'equazione è di secondo grado in $\text{IN}$, con $\frac{\Delta}{4} = 1 - \text{OUT}^2$: ha soluzioni solo per $-1 \le \text{OUT} \le 1$, e sono
	>      $$\text{IN} = \frac{1 \pm \sqrt{1 - \text{OUT}^2}}{\text{OUT}} \, .$$
	>
	>    Quindi $\operatorname{im} f = [-1, 1]$. Per $0 < \lvert \text{OUT} \rvert < 1$ i valori di $\text{IN}$ sono due (il loro prodotto vale $1$: sono uno il reciproco dell'altro, ad esempio $f\!\left(\frac{1}{2}\right) = f(2) = \frac{4}{5}$): non iniettiva.
	> 6. *Margini del dominio.* Nessun punto escluso. Per $\lvert x \rvert$ grande il denominatore cresce molto più del numeratore e $f(x)$ si avvicina a $0$ (positiva a destra, negativa a sinistra): asintoto orizzontale $y = 0$.
	> 7. *Grafico approssimato.* Passa per l'origine, sale fino al massimo $1$ in $x = 1$ (unico $\text{IN}$ per $\text{OUT} = 1$), poi ridiscende verso l'asse $x$ senza toccarlo; la parte per $x < 0$ è simmetrica rispetto all'origine (minimo $-1$ in $x = -1$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-2.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$2x$"},
	>       {"fn": "x^2 + 1", "color": "gray", "width": 2, "label": "$x^2 + 1$"},
	>       {"fn": "1 / (x^2 + 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x^2 + 1}$"}
	>     ] },
	>     { "xlim": [-6.4, 6.4], "ylim": [-1.6, 1.6], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x / (x^2 + 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, 0], [1, 1], [-1, -1], [2, 0.8], [0.5, 0.8]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

19. **[F+]** $f(x) = \dfrac{x}{\lvert x \rvert + 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $\lvert x \rvert + 1 \ge 1 > 0$: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.* $f(0) = 0$ ed è l'unico zero: $O(0, 0)$.
	> 3. *Segno.* Il denominatore è positivo: $f(x) > 0$ per $x > 0$, $f(x) < 0$ per $x < 0$.
	> 4. *Parità.* $f(-x) = \dfrac{-x}{\lvert x \rvert + 1} = -f(x)$: dispari.
	> 5. *Iniettività, inversa e immagine.* $\text{IN}$ e $\text{OUT}$ hanno sempre lo stesso segno; distinguiamo i due casi del valore assoluto.
	>    - $\text{IN} \ge 0$: $\text{OUT} = \dfrac{\text{IN}}{\text{IN} + 1} \iff \text{IN} = \dfrac{\text{OUT}}{1 - \text{OUT}}$, che è $\ge 0$ solo per $0 \le \text{OUT} < 1$.
	>    - $\text{IN} < 0$: $\text{OUT} = \dfrac{\text{IN}}{1 - \text{IN}} \iff \text{IN} = \dfrac{\text{OUT}}{1 + \text{OUT}}$, che è $< 0$ solo per $-1 < \text{OUT} < 0$.
	>
	>    Ogni $\text{OUT} \in (-1, 1)$ ha esattamente un $\text{IN}$, e i due casi si riassumono in $\text{IN} = \dfrac{\text{OUT}}{1 - \lvert \text{OUT} \rvert}$. Dunque $\operatorname{im} f = (-1, 1)$, $f$ è iniettiva e, restringendo il codominio a $(-1, 1)$,
	>    $$f^{-1} \colon (-1, 1) \to \mathbb{R}, \qquad f^{-1}(x) = \frac{x}{1 - \lvert x \rvert} \, .$$
	> 6. *Margini del dominio.* Nessun punto escluso. Per $x$ grande e positivo $f(x) = \frac{x}{x + 1}$ si avvicina a $1$ restando sotto; per $x$ negativo e grande in valore assoluto si avvicina a $-1$ restando sopra: asintoti orizzontali $y = 1$ e $y = -1$.
	> 7. *Grafico approssimato.* Curva sempre crescente, passante per $\left(-1, -\frac{1}{2}\right)$, $(0, 0)$, $\left(1, \frac{1}{2}\right)$ e $\left(3, \frac{3}{4}\right)$, compresa nella striscia tra $y = -1$ e $y = 1$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-2.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x$"},
	>       {"fn": "abs(x) + 1", "color": "gray", "width": 2, "label": "$\\lvert x \\rvert + 1$"},
	>       {"fn": "1 / (abs(x) + 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{\\lvert x \\rvert + 1}$"}
	>     ] },
	>     { "xlim": [-6.4, 6.4], "ylim": [-1.6, 1.6], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "1", "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = \\pm 1$"},
	>       {"fn": "-1", "color": "black4", "dash": "5,5", "width": 1.3},
	>       {"fn": "x / (abs(x) + 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, 0], [1, 0.5], [-1, -0.5], [3, 0.75], [-3, -0.75]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

20. **[F+]** $f(x) = \sqrt{x} - x$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $\operatorname{dom} f = [0, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $f(0) = 0$, quindi $O(0, 0)$.
	>    - Asse $x$: $\sqrt{x} = x \iff x = x^2$ (con $x \ge 0$) $\iff x = 0 \lor x = 1$, quindi anche $A(1, 0)$.
	> 3. *Segno.* $\sqrt{x} - x > 0 \iff \sqrt{x} > x$, che per $x \ge 0$ vale per $0 < x < 1$ (i numeri tra $0$ e $1$ vengono «gonfiati» dalla radice). Quindi $f(x) > 0$ per $0 < x < 1$ e $f(x) < 0$ per $x > 1$.
	> 4. *Parità.* Dominio non simmetrico: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Conviene porre $t = \sqrt{\text{IN}} \ge 0$, da cui $\text{IN} = t^2$ e
	>    $$\text{OUT} = t - t^2 \iff t^2 - t + \text{OUT} = 0 \iff t = \frac{1 \pm \sqrt{1 - 4\,\text{OUT}}}{2} \, .$$
	>    Servono $1 - 4\,\text{OUT} \ge 0$, cioè $\text{OUT} \le \frac{1}{4}$, e $t \ge 0$. La soluzione con il $+$ è sempre positiva; quella con il $-$ è $\ge 0$ solo se $\sqrt{1 - 4\,\text{OUT}} \le 1$, cioè $\text{OUT} \ge 0$. Quindi:
	>    - per $\text{OUT} < 0$ c'è un solo $\text{IN}$;
	>    - per $0 \le \text{OUT} < \frac{1}{4}$ ci sono due valori di $\text{IN}$ (ad esempio $f(0) = f(1) = 0$);
	>    - per $\text{OUT} = \frac{1}{4}$ c'è solo $t = \frac{1}{2}$, cioè $\text{IN} = \frac{1}{4}$.
	>
	>    Dunque $\operatorname{im} f = \left(-\infty, \frac{1}{4}\right]$ e $f$ non è iniettiva.
	> 6. *Grafico approssimato.* Si confrontano $\sqrt{x}$ e la bisettrice $y = x$: $f$ è la loro differenza. Parte da $(0, 0)$, sale fino al massimo $\frac{1}{4}$ in $x = \frac{1}{4}$, torna a $0$ in $x = 1$ e poi scende sempre più ripida, perché $x$ cresce molto più in fretta di $\sqrt{x}$ (ad esempio $f(4) = -2$, $f(9) = -6$).
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-0.9, 6.4], "ylim": [-3.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(x)", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$\\sqrt{x}$", "domain": [0, 6.5]},
	>       {"fn": "x", "color": "gray", "width": 2, "label": "$x$", "domain": [0, 6.5]},
	>       {"fn": "sqrt(x) - x", "color": "blue", "width": 2.2, "label": "$\\sqrt{x} - x$", "domain": [0, 6.5]}
	>     ] },
	>     { "xlim": [-0.9, 6.4], "ylim": [-3.9, 1.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "sqrt(x) - x", "domain": [0, 6.5], "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, 0], [1, 0], [0.25, 0.25], [4, -2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

21. **[F+]** $f(x) = \dfrac{x^2 + 4}{x}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x \neq 0$: $\operatorname{dom} f = \mathbb{R} \setminus \lbrace 0 \rbrace$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $0 \notin \operatorname{dom} f$, nessuna intersezione.
	>    - Asse $x$: $x^2 + 4 > 0$ sempre, nessuno zero.
	> 3. *Segno.* Il numeratore è positivo, quindi $f$ ha il segno di $x$: $f(x) > 0$ per $x > 0$, $f(x) < 0$ per $x < 0$.
	> 4. *Parità.* $f(-x) = \dfrac{x^2 + 4}{-x} = -f(x)$: dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT}\,\text{IN} = \text{IN}^2 + 4$:
	>    $$\text{IN}^2 - \text{OUT}\,\text{IN} + 4 = 0 \iff \text{IN} = \frac{\text{OUT} \pm \sqrt{\text{OUT}^2 - 16}}{2} \, ,$$
	>    con $\text{OUT}^2 - 16 \ge 0 \iff \text{OUT} \le -4 \lor \text{OUT} \ge 4$ (le soluzioni non sono mai $0$: il loro prodotto è $4$). Dunque $\operatorname{im} f = (-\infty, -4] \cup [4, +\infty)$; per $\lvert \text{OUT} \rvert > 4$ ci sono due valori di $\text{IN}$ (ad esempio $f(1) = f(4) = 5$): non iniettiva.
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 0$: per $x$ leggermente positivo $f(x)$ è grandissimo e positivo, per $x$ leggermente negativo grandissimo e negativo: asintoto verticale $x = 0$.
	>    - Verso $\pm\infty$: scrivendo $f(x) = x + \dfrac{4}{x}$, il termine $\frac{4}{x}$ diventa trascurabile e il grafico si avvicina alla retta $y = x$ (asintoto obliquo).
	> 7. *Grafico approssimato.* Ramo destro: scende dall'alto vicino all'asse $y$ fino al minimo $4$ in $x = 2$, poi risale avvicinandosi a $y = x$ (restando sopra). Ramo sinistro simmetrico rispetto all'origine, con massimo $-4$ in $x = -2$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-5.4, 5.4], "ylim": [-5.4, 9.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x^2 + 4", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x^2 + 4$"},
	>       {"fn": "x", "color": "gray", "width": 2, "label": "$x$"},
	>       {"fn": "1 / x", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x}$"}
	>     ] },
	>     { "xlim": [-8.4, 8.4], "ylim": [-10.4, 10.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x", "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = x$"},
	>       {"fn": "(x^2 + 4) / x", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[2, 4], [-2, -4], [1, 5], [4, 5]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

22. **[F+]** $f(x) = \sqrt{\dfrac{x + 1}{x - 2}}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* Serve $\dfrac{x + 1}{x - 2} \ge 0$ (con $x \neq 2$): dallo studio dei segni $x \le -1 \lor x > 2$, quindi $\operatorname{dom} f = (-\infty, -1] \cup (2, +\infty)$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $0 \notin \operatorname{dom} f$, nessuna intersezione.
	>    - Asse $x$: $x + 1 = 0 \iff x = -1$, quindi $A(-1, 0)$.
	> 3. *Segno.* $f(x) > 0$ per $x < -1 \lor x > 2$, $f(-1) = 0$.
	> 4. *Parità.* Dominio non simmetrico: né pari né dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \sqrt{\frac{\text{IN} + 1}{\text{IN} - 2}}$, imponendo $\text{OUT} \ge 0$ ed elevando al quadrato:
	>    $$\text{OUT}^2(\text{IN} - 2) = \text{IN} + 1 \iff \text{IN}\,(\text{OUT}^2 - 1) = 2\,\text{OUT}^2 + 1 \, .$$
	>    Se $\text{OUT}^2 = 1$ si ottiene $0 = 3$, impossibile: $\text{OUT} = 1$ non viene mai raggiunto. Altrimenti
	>    $$\text{IN} = \frac{2\,\text{OUT}^2 + 1}{\text{OUT}^2 - 1} \, ,$$
	>    un solo valore. Si verifica che appartiene al dominio: per $0 \le \text{OUT} < 1$ è $\le -1$, per $\text{OUT} > 1$ è $> 2$. Quindi $\operatorname{im} f = [0, 1) \cup (1, +\infty)$, $f$ è iniettiva e, restringendo il codominio all'immagine,
	>    $$f^{-1}(x) = \frac{2x^2 + 1}{x^2 - 1}, \qquad x \in [0, 1) \cup (1, +\infty) \, .$$
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 2$ (da destra) la frazione sotto radice diventa grandissima e positiva, quindi anche $f(x)$: asintoto verticale $x = 2$.
	>    - Verso $\pm\infty$ la frazione $\frac{x + 1}{x - 2}$ si avvicina a $1$, quindi anche $f(x)$: asintoto orizzontale $y = 1$ (sopra la retta per $x > 2$, sotto per $x < -1$).
	> 7. *Grafico approssimato.* Ramo sinistro: arriva da sinistra appena sotto $y = 1$ e scende fino a $(-1, 0)$, passando per $\left(-4, \frac{\sqrt{2}}{2}\right)$. Ramo destro: scende dall'alto vicino a $x = 2$ avvicinandosi a $y = 1$, passando per $(3, 2)$ e $(5, \sqrt{2})$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-8.4, 8.4], "ylim": [-2.9, 4.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": 2, "color": "black4", "dash": "5,5", "width": 1.2},
	>       {"fn": "(x + 1) / (x - 2)", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$h(x) = \\frac{x + 1}{x - 2}$"},
	>       {"fn": "1", "color": "black4", "dash": "2,4", "width": 1, "label": "$y = 1$"},
	>       {"fn": "sqrt((x + 1) / (x - 2))", "color": "blue", "width": 2.2, "label": "$\\sqrt{h(x)}$", "domain": [-8.5, -1]},
	>       {"fn": "sqrt((x + 1) / (x - 2))", "color": "blue", "width": 2.2, "domain": [2.02, 8.5]}
	>     ] },
	>     { "xlim": [-8.4, 8.4], "ylim": [-0.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": 2, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = 2$"},
	>       {"fn": "1", "color": "black4", "dash": "3,4", "width": 1.3, "label": "$y = 1$"},
	>       {"fn": "sqrt((x + 1) / (x - 2))", "domain": [-8.5, -1], "color": "red1", "label": "$f(x)$"},
	>       {"fn": "sqrt((x + 1) / (x - 2))", "domain": [2.02, 8.5], "color": "red1"},
	>       {"points": [[-1, 0], [-4, 0.7071], [3, 2], [5, 1.4142]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

23. **[PD-]** $f(x) = \dfrac{x}{x^2 - 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x^2 - 1 \neq 0 \iff x \neq \pm 1$: $\operatorname{dom} f = \mathbb{R} \setminus \lbrace -1, 1 \rbrace$.
	> 2. *Intersezioni con gli assi.* $f(0) = 0$ ed è l'unico zero: $O(0, 0)$.
	> 3. *Segno.* Studiando il segno di numeratore ($x$) e denominatore ($x^2 - 1$):
	>    - $f(x) > 0$ per $-1 < x < 0 \lor x > 1$;
	>    - $f(x) < 0$ per $x < -1 \lor 0 < x < 1$.
	> 4. *Parità.* Dominio simmetrico e $f(-x) = \dfrac{-x}{x^2 - 1} = -f(x)$: dispari.
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT}(\text{IN}^2 - 1) = \text{IN}$:
	>    $$\text{OUT}\,\text{IN}^2 - \text{IN} - \text{OUT} = 0 \, .$$
	>    - Se $\text{OUT} = 0$: $\text{IN} = 0$.
	>    - Se $\text{OUT} \neq 0$: $\Delta = 1 + 4\,\text{OUT}^2 > 0$ sempre, quindi ci sono sempre due soluzioni
	>      $$\text{IN} = \frac{1 \pm \sqrt{1 + 4\,\text{OUT}^2}}{2\,\text{OUT}} \, ,$$
	>      mai uguali a $\pm 1$ (sostituendo $\text{IN} = \pm 1$ si ottiene $\mp 1 = 0$, falso).
	>
	>    Dunque $\operatorname{im} f = \mathbb{R}$: la funzione è suriettiva ma non iniettiva (ad esempio $f(2) = f\!\left(-\frac{1}{2}\right) = \frac{2}{3}$).
	> 6. *Margini del dominio.*
	>    - Vicino a $x = 1$: il numeratore vale circa $1$, il denominatore è piccolissimo, positivo a destra e negativo a sinistra: $f(x)$ diventa grandissimo positivo per $x$ appena maggiore di $1$, grandissimo negativo per $x$ appena minore. Asintoto verticale $x = 1$.
	>    - Vicino a $x = -1$, per la simmetria dispari: grandissimo positivo per $x$ appena maggiore di $-1$, grandissimo negativo per $x$ appena minore. Asintoto verticale $x = -1$.
	>    - Verso $\pm\infty$ il denominatore cresce molto più del numeratore: $f(x)$ si avvicina a $0$ (positiva a destra, negativa a sinistra). Asintoto orizzontale $y = 0$.
	> 7. *Grafico approssimato.* Tre rami: per $x < -1$ un ramo negativo che scende verso il basso avvicinandosi a $x = -1$; per $-1 < x < 1$ un ramo che scende dall'alto, passa per l'origine e precipita verso il basso vicino a $x = 1$; per $x > 1$ un ramo positivo che scende dall'alto e si schiaccia sull'asse $x$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Numeratore, denominatore e $1/\\text{den}$", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-3.9, 3.9], "ylim": [-3.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x$"},
	>       {"fn": "x^2 - 1", "color": "gray", "width": 2, "label": "$x^2 - 1$"},
	>       {"fn": "1 / (x^2 - 1)", "color": "blue", "width": 2.2, "label": "$\\frac{1}{x^2 - 1}$"}
	>     ] },
	>     { "xlim": [-5.4, 5.4], "ylim": [-3.9, 3.9], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"x": -1, "color": "black4", "dash": "5,5", "width": 1.3, "label": "$x = \\pm 1$"},
	>       {"x": 1, "color": "black4", "dash": "5,5", "width": 1.3},
	>       {"fn": "x / (x^2 - 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[0, 0], [2, 0.6667], [-0.5, 0.6667], [-2, -0.6667], [0.5, -0.6667]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```

24. **[PD]** $f(x) = x + \sqrt{x^2 + 1}$

	> [!SVOLGIMENTO]
	> 1. *Dominio.* $x^2 + 1 > 0$ sempre: $\operatorname{dom} f = \mathbb{R}$.
	> 2. *Intersezioni con gli assi.*
	>    - Asse $y$: $f(0) = 1$, quindi $A(0, 1)$.
	>    - Asse $x$: $\sqrt{x^2 + 1} = -x$ richiede $x \le 0$ e, elevando al quadrato, $x^2 + 1 = x^2$, impossibile. Nessuno zero.
	> 3. *Segno.* Poiché $\sqrt{x^2 + 1} > \sqrt{x^2} = \lvert x \rvert \ge -x$, si ha $f(x) > 0$ per ogni $x$.
	> 4. *Parità.* $f(1) = 1 + \sqrt{2}$ e $f(-1) = \sqrt{2} - 1$: non sono né uguali né opposti, quindi né pari né dispari. (Moltiplicando per il «coniugato» si scopre che $f(-x) = \dfrac{1}{f(x)}$.)
	> 5. *Iniettività, inversa e immagine.* Da $\text{OUT} = \text{IN} + \sqrt{\text{IN}^2 + 1}$ isoliamo la radice e imponiamo la concordanza del segno prima di elevare al quadrato:
	>    $$\begin{cases} \text{OUT} - \text{IN} \ge 0 \\ \text{IN}^2 + 1 = \text{OUT}^2 - 2\,\text{OUT}\,\text{IN} + \text{IN}^2 \end{cases} \iff \begin{cases} \text{OUT} - \text{IN} \ge 0 \\ 2\,\text{OUT}\,\text{IN} = \text{OUT}^2 - 1 \end{cases}$$
	>    Per $\text{OUT} = 0$ si ottiene $0 = -1$, impossibile; altrimenti $\text{IN} = \dfrac{\text{OUT}^2 - 1}{2\,\text{OUT}}$, un solo valore. La condizione diventa
	>    $$\text{OUT} - \frac{\text{OUT}^2 - 1}{2\,\text{OUT}} = \frac{\text{OUT}^2 + 1}{2\,\text{OUT}} \ge 0 \iff \text{OUT} > 0 \, .$$
	>    Dunque $\operatorname{im} f = (0, +\infty)$, $f$ è iniettiva e, restringendo il codominio all'immagine,
	>    $$f^{-1} \colon (0, +\infty) \to \mathbb{R}, \qquad f^{-1}(x) = \frac{x^2 - 1}{2x} \, .$$
	> 6. *Grafico approssimato.* Curva sempre crescente e sempre positiva. Per $x$ grande e positivo $\sqrt{x^2 + 1}$ è vicinissimo a $x$, quindi $f(x)$ è vicino a $2x$ (asintoto obliquo $y = 2x$). Per $x$ negativo e grande in valore assoluto, $f(x) = \frac{1}{f(-x)}$ è il reciproco di un numero grandissimo, quindi si avvicina a $0$ (asintoto orizzontale $y = 0$ a sinistra). Punti utili: $\left(-\frac{3}{4}, \frac{1}{2}\right)$, $(0, 1)$, $\left(\frac{3}{4}, 2\right)$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Passaggi", "Grafico di $f$"],
	>   "plots": [
	>     { "xlim": [-4.4, 4.4], "ylim": [-3.4, 7.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "x", "color": "black4", "dash": "5,5", "width": 1.5, "label": "$x$"},
	>       {"fn": "sqrt(x^2 + 1)", "color": "gray", "width": 2, "label": "$\\sqrt{x^2 + 1}$"},
	>       {"fn": "x + sqrt(x^2 + 1)", "color": "blue", "width": 2.2, "label": "$x + \\sqrt{x^2 + 1}$"}
	>     ] },
	>     { "xlim": [-6.4, 4.4], "ylim": [-0.9, 7.4], "aspectRatio": "4:3", "legend": true, "data": [
	>       {"fn": "2*x", "domain": [0, 4.5], "color": "black4", "dash": "5,5", "width": 1.3, "label": "$y = 2x$"},
	>       {"fn": "x + sqrt(x^2 + 1)", "color": "red1", "label": "$f(x)$"},
	>       {"points": [[-0.75, 0.5], [0, 1], [0.75, 2]], "radius": 4, "fillColor": "red1"}
	>     ] }
	>   ]
	> }
	> ```
