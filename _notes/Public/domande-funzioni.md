---
title: Domande sulle funzioni
feed: hide
plot: true
sets: true
tags:
  - esercizi
  - funzioni
exam:
  pick: 2
  level: [EE/F, PD-]
  cooldown: 1
---
Domande per la prova di verifica orale sulle funzioni. Per ciascuna domanda formula una risposta chiara e argomentata, con dimostrazioni e controesempi dove richiesto.

Cosa significano E, EE, F, PD? Consulta la [[scala di difficoltà degli esercizi]]. Per l'estrazione in classe vedi [[Estrazione delle domande per le interrogazioni]].

> [!NOTA] Sotto le domande trovi suggerimenti progressivi, soluzioni rapide per controllare i risultati diretti e, per i quesiti più impegnativi, uno svolgimento ragionato con grafici e diagrammi. Prova prima tu a rispondere.

## Definizioni, grafico, dominio e immagine

1. **[E]** Dai la definizione di funzione da un insieme $A$ a un insieme $B$. Quale proprietà deve avere un sottoinsieme $G \subseteq A \times B$ per essere il grafico di una funzione da $A$ a $B$? A partire dalle definizioni date, stabilisci quali delle tre curve in figura sono grafici di funzioni.
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 1,
	  "labels": "1",
	  "shared": { "xlim": [-2.4, 2.4], "ylim": [-2.4, 2.4], "aspectRatio": 1 },
	  "plots": [
	    { "data": [ { "parametric": ["t^2", "t"], "domain": [-1.6, 1.6], "color": "red1" } ] },
	    { "data": [ { "parametric": ["t^3", "t"], "domain": [-1.4, 1.4], "color": "red1" } ] },
	    { "data": [ { "parametric": ["|t|", "t"], "domain": [-2.4, 2.4], "color": "red1" } ] }
	  ]
	}
	```
	[sol: Solo la seconda curva è il grafico di una funzione.]

2. **[EE/F]** Definisci algebricamente la funzione che associa a ogni punto del piano cartesiano la propria distanza dall'origine, specificandone dominio e codominio. Determina l'immagine della funzione. Spiega se si tratta di una funzione iniettiva e/o suriettiva. È possibile realizzare un grafico cartesiano di tale funzione? Se sì, come? Se no, perché?
	[hint: Esistono punti del piano che hanno tutti la stessa distanza dall'origine? La funzione può quindi essere iniettiva?]
	[hint: Per il grafico devi rappresentare sia l'input $(x, y)$ sia l'output $r = d(x, y)$: quante "dimensioni" ti servono in tutto?]
	[sol: $d\colon \mathbb{R}^2 \to \mathbb{R}$ (oppure $[0, +\infty)$), $d(x, y) = \sqrt{x^2 + y^2}$; $\operatorname{im} d = [0, +\infty)$; non è iniettiva; è suriettiva solo se il codominio è $[0, +\infty)$; il grafico esiste nello spazio tridimensionale $\mathbb{R}^3$.]

3. **[EE]** Determina il dominio naturale della funzione $f(x) = \sqrt{x^2(x - 2)}$. Determina poi, a partire dal grafico della funzione $g$ rappresentato in figura, il dominio delle funzioni $h_1(x) = \dfrac{1}{g(x)}$ e $h_2(x) = \sqrt{g(x)}$.
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.9, 10.9],
	  "ylim": [-3.9, 2.9],
	  "data": [
	    { "fn": "1 - 1/(x-5)^2", "color": "red1" }
	  ]
	}
	```
	[hint: Per determinare il dominio di $f(x)$ devi imporre $x^2(x - 2) \ge 0$: attenzione a non "cancellare" il fattore $x^2$ dimenticando il caso in cui vale $0$.]
	[hint: Dal grafico di $g$ individua dove $g$ non è definita, dove vale $0$ e dove è positiva.]
	[sol: $\operatorname{dom} f = \lbrace 0 \rbrace \cup [2, +\infty)$; $\operatorname{dom} h_1 = \mathbb{R} \setminus \lbrace 4, 5, 6 \rbrace$; $\operatorname{dom} h_2 = (-\infty, 4] \cup [6, +\infty)$.]

4. **[EE]** Dai la definizione di insieme immagine di una funzione. Spiega la differenza tra codominio e immagine e spiega in quale caso una funzione si definisce suriettiva. Nel diagramma qui sotto determina $\operatorname{im} f$, $f^{-1}(b_1)$ e $f^{-1}(b_3)$. Spiega infine, considerando $g : x \in [-1,2] \mapsto x^2 \in \mathbb{R}$, perché l'immagine di un intervallo non si trova valutando la funzione solo negli estremi.
	```sets
	{
	  "sets": [
	    { "id": "A", "elements": ["a_1", "a_2", "a_3", "a_4"], "order": "given" },
	    { "id": "B", "elements": ["b_1", "b_2", "b_3"], "order": "given" }
	  ],
	  "maps": [
	    { "id": "f", "from": "A", "to": "B", "pairs": { "a_1": "b_1", "a_2": "b_1", "a_3": "b_2", "a_4": "b_2" } }
	  ]
	}
	```
	[hint: Calcola $g(-1)$ e $g(2)$, poi chiediti se dentro l'intervallo $[-1, 2]$ la parabola assume valori minori di entrambi.]
	[sol: $\operatorname{im} f = \lbrace b_1, b_2 \rbrace$, $f^{-1}(b_1) = \lbrace a_1, a_2 \rbrace$, $f^{-1}(b_3) = \emptyset$; per $g(x) = x^2$ su $[-1, 2]$ l'immagine è $[0, 4]$ e non $[1, 4]$, perché la funzione raggiunge il minimo $0$ nel punto interno $x = 0$.]

5. **[AD]** Dimostra che un numero reale $k$ appartiene all'immagine di una funzione del tipo $f \colon D \to \mathbb{R}$ se e solo se l'equazione $f(x) = k$ ha almeno una soluzione in $D$, e interpreta graficamente questo criterio. Applicalo per determinare l'immagine di $g(x) = \dfrac{x}{x^2 + 1}$.
	[hint: Se $k$ appartiene all'immagine allora è l'output di almeno un input $x_0$.]
	[hint: Nell'equazione $\dfrac{x}{x^2 + 1} = k$ moltiplica entrambi i membri per $x^2 + 1$ (che non si annulla mai) per ottenere un'equazione di secondo grado in $x$, ma ricorda di controllare a parte $k = 0$.]
	[sol: $\operatorname{im} g = \left[-\tfrac{1}{2}, \tfrac{1}{2}\right]$]

	> [!SVOLGIMENTO]
	> Un numero $k$ appartiene all'immagine di $f$ quando esiste almeno un elemento $x_0 \in D$ che viene mappato da $f$ proprio in $k$, cioè tale che $f(x_0) = k$. Ma affermare che esiste almeno una $x_0 \in D$ che soddisfa $f(x_0) = k$ corrisponde esattamente ad affermare che esiste almeno una soluzione $x_0 \in D$ dell'equazione $f(x) = k$.
	>
	> Graficamente, risolvere l'equazione $f(x) = k$ corrisponde a trovare le intersezioni tra il grafico di $f$ e la retta orizzontale $y = k$. Quindi $k$ appartiene all'immagine se e solo se la retta orizzontale $y = k$ interseca il grafico di $f$ almeno una volta.
	>
	> Per determinare l'immagine di $g(x) = \frac{x}{x^2 + 1}$, risolviamo l'equazione parametrica $g(x) = k$ e cerchiamo per quali valori di $k$ ammette almeno una soluzione reale (poiché $x^2 + 1 \ne 0$ per ogni $x \in \mathbb{R}$, il passaggio è un'equivalenza):
	>
	> $$\frac{x}{x^2 + 1} = k \quad \Longleftrightarrow \quad k x^2 - x + k = 0$$
	>
	> - Se $k = 0$, l'equazione diventa $-x = 0$, che ha soluzione $x = 0$: quindi $0 \in \operatorname{im} g$.
	> - Se $k \ne 0$, abbiamo un'equazione di secondo grado in $x$, che ha soluzioni reali quando il discriminante non è negativo:
	>
	> $$\Delta = (-1)^2 - 4k^2 = 1 - 4k^2 \ge 0 \quad \Longleftrightarrow \quad -\frac{1}{2} \le k \le \frac{1}{2}$$
	>
	> Unendo i due casi otteniamo $\operatorname{im} g = \left[-\tfrac{1}{2}, \tfrac{1}{2}\right]$. Muovi lo slider $k$ qui sotto per vedere quando la retta $y = k$ interseca il grafico di $g$ (in rosso è evidenziata l'immagine $\operatorname{im} g$).
	>
	> ```matephis
	> {
	>   "aspectRatio": "16:9",
	>   "xlim": [-4.9, 4.9],
	>   "ylim": [-0.95, 0.95],
	>   "yStep": 0.5,
	>   "legend": true,
	>   "params": {
	>     "k": { "min": -0.9, "max": 0.9, "step": 0.05, "val": 0.4 }
	>   },
	>   "data": [
	>     { "fn": "0.5", "color": "red", "opacity": 0, "fill": { "to": -0.5, "color": "red", "opacity": 0.1 } },
	>     { "type": "interpolation", "points": [[0, -0.5], [0, 0.5]], "smoothness": 0, "color": "red", "width": 6, "label": "$\\operatorname{im} g$" },
	>     { "points": [[0, -0.5], [0, 0.5]], "radius": 4, "fillColor": "red" },
	>     { "fn": "x / (x^2 + 1)", "color": "black", "width": 2.5, "label": "$g(x)$" },
	>     { "fn": "k", "color": "black", "dash": "5,5", "width": 1.8, "label": "$y = k$" },
	>     {
	>       "points": [
	>         ["abs(k) < 1e-6 ? 0 : (1 - sqrt(1 - 4*k^2)) / (2*k)", "k"],
	>         ["abs(k) < 1e-6 ? 0/0 : (1 + sqrt(1 - 4*k^2)) / (2*k)", "k"]
	>       ],
	>       "radius": 5,
	>       "fillColor": "red",
	>       "strokeColor": "var(--plot-bg, #fff)",
	>       "strokeWidth": 1.5
	>     }
	>   ]
	> }
	> ```

## Iniettività, suriettività, biiettività e cardinalità

1. **[EE]** Dai le definizioni formali di funzione iniettiva (anche tramite la proposizione contronominale), suriettiva e biiettiva da $A$ in $B$, e scrivi le negazioni di «$f$ è iniettiva» e «$f$ è suriettiva». Osserva il diagramma qui sotto e classifica $f$ e $g$. La funzione $g \circ f$ è iniettiva? È suriettiva?
	```sets
	{
	  "sets": [
	    { "id": "A", "elements": ["1", "2", "3"], "order": "given" },
	    { "id": "B", "elements": ["a", "b", "c", "d"], "order": "given" },
	    { "id": "C", "elements": ["x", "y", "z"], "order": "given" }
	  ],
	  "maps": [
	    { "id": "f", "from": "A", "to": "B", "pairs": { "1": "a", "2": "b", "3": "d" } },
	    { "id": "g", "from": "B", "to": "C", "pairs": { "a": "x", "b": "y", "c": "y", "d": "z" }, "color": "red" }
	  ]
	}
	```
	[sol: $f$ è iniettiva ma non suriettiva ($c$ resta "spaiato"); $g$ è suriettiva ma non iniettiva ($b$ e $c$ sono entrambi mappati in $y$); $g \circ f$ mappa $1 \mapsto x$, $2 \mapsto y$, $3 \mapsto z$, quindi è biiettiva (sia iniettiva sia suriettiva).]

2. **[EE]** Spiega perché ogni funzione può essere resa suriettiva. Mostra per quale opportuna scelta di dominio e codominio la legge $x \mapsto x^2 - 1$ è invertibile e determina l'inversa.
	[sol: Ogni funzione diventa suriettiva restringendo il codominio a $\operatorname{im} f$. Per $x \mapsto x^2 - 1$, restringendo il dominio a $[0, +\infty)$ si ottiene $f \colon x \in [0, +\infty) \mapsto x^2 - 1 \in [-1, +\infty)$, con inversa $f^{-1}(y) = \sqrt{y + 1}$.]

3. **[AD+]** Dimostra che una funzione tra due insiemi finiti con la stessa cardinalità è iniettiva se e solo se è suriettiva. Mostra poi che per gli insiemi infiniti questa proprietà non è più valida.
	[hint: Immagina una funzione $f$ che associa $n$ studenti a esattamente $n$ sedie. Se $f$ è iniettiva, nessuna sedia è associata a due studenti; se $f$ è suriettiva, nessuna sedia rimane vuota. È possibile lasciare una sedia vuota se nessuna sedia è associata a due studenti (iniettiva implica suriettiva)? È possibile associare due studenti alla stessa sedia se nessuna sedia è vuota (suriettiva implica iniettiva)?]
	[hint: Per gli insiemi infiniti lavora con i numeri naturali: la funzione che associa ogni numero al successivo è iniettiva e/o suriettiva?]

	> [!SVOLGIMENTO]
	> Sia $f \colon A \to B$ con $A$ e $B$ finiti e $\lvert A \rvert = \lvert B \rvert = n$. Vogliamo dimostrare che $f$ è iniettiva $\Longleftrightarrow$ $f$ è suriettiva.
	>
	> - Iniettiva $\Rightarrow$ suriettiva. Poiché $f$ è iniettiva, gli $n$ elementi di $A$ vengono mappati in $n$ elementi distinti di $B$, quindi $\lvert \operatorname{im} f \rvert = n$. Se per assurdo $f$ non fosse suriettiva, esisterebbe almeno un $b \in B$ senza controimmagine, e quindi $\lvert \operatorname{im} f \rvert \le n - 1$, impossibile. Dunque $\operatorname{im} f = B$ e $f$ è suriettiva.
	> - Suriettiva $\Rightarrow$ iniettiva. Se per assurdo $f$ non fosse iniettiva, esisterebbero almeno due elementi distinti di $A$ mappati nello stesso elemento di $B$. Gli $n$ elementi di $A$ produrrebbero quindi al più $n - 1$ immagini distinte, cioè $\lvert \operatorname{im} f \rvert \le n - 1 < \lvert B \rvert$, contro l'ipotesi che $f$ sia suriettiva.
	>
	> Per gli insiemi infiniti questo argomento di conteggio cade. Da $\mathbb{N}$ in $\mathbb{N}$:
	> - $s(n) = n + 1$ è iniettiva, ma non suriettiva ($0$ non ha controimmagine);
	> - la funzione che associa a ogni numero l'arrotondamento per difetto della sua metà, ovvero $h(n) = \lfloor n/2 \rfloor$, è suriettiva, ma non iniettiva.
	>
	> ```sets
	> {
	>   "dynagraph": true,
	>   "sets": [
	>     { "id": "A", "integers": "N", "window": [0, 8] },
	>     { "id": "B", "integers": "N", "window": [0, 8] },
	>     { "id": "C", "integers": "N", "window": [0, 8] }
	>   ],
	>   "maps": [
	>     { "id": "s", "label": "n \\mapsto n + 1", "name": "s", "from": "A", "to": "B", "expr": "x + 1", "claims": { "surjective": false } },
	>     { "id": "h", "label": "n \\mapsto \\lfloor n/2 \\rfloor", "name": "h", "from": "B", "to": "C", "expr": "floor(x/2)", "color": "red", "claims": { "surjective": true } }
	>   ],
	>   "show": ["properties(s)", "properties(h)"],
	>   "highlights": [{ "of": "preimage(s, 0)", "color": "red" }]
	> }
	> ```

4. **[AD-]** Costruisci una biiezione tra $[0, 1]$ e $(0, 1)$, e spiega intuitivamente perché il suo grafico non può essere disegnato senza staccare la matita dal foglio.
	[hint: $[0, 1]$ ha solo due elementi in più rispetto a $(0, 1)$, cioè $0$ e $1$. Ordina i razionali in $(0, 1)$, come $\tfrac12, \tfrac13, \tfrac23, \tfrac14, \tfrac34, \dots$, e fai scorrere ciascuno avanti di due posizioni per fare posto a $0$ e $1$.]
	[hint: Una curva tracciata su $[0, 1]$ senza staccare la matita raggiunge sempre un punto più alto (massimo) e uno più basso (minimo). Esistono massimo e minimo in $(0, 1)$?]

	> [!SVOLGIMENTO]
	> Per mappare $0$ e $1$ in elementi di $(0, 1)$, possiamo identificare una sequenza di razionali $\tfrac{1}{2}, \tfrac{1}{3}, \tfrac{2}{3}, \tfrac{1}{4}, \tfrac{3}{4}, \dots$ (escludendo le rappresentazioni multiple dello stesso razionale), mappare $0 \mapsto \tfrac{1}{2}$ e $1 \mapsto \tfrac{1}{3}$, quindi "spostare" tutti gli altri razionali di due posizioni "in avanti", lasciando fermi tutti gli irrazionali in $(0, 1)$. Ovvero si definisce $f \colon [0, 1] \to (0, 1)$ tale che
	>
	> - $f(0) = \tfrac12$ e $f(1) = \tfrac13$;
	> - $f(\tfrac12) = \tfrac23$, $f(\tfrac13) = \tfrac14$, $f(\tfrac23) = \tfrac34$, $f(\tfrac14) = \tfrac15$, $f(\tfrac34) = \tfrac25$, $\dots$;
	> - $f(x) = x$ per ogni $x \in (0, 1)$ irrazionale.
	>
	> ```sets
	> {
	>   "sets": [
	>     {
	>       "id": "A", "label": "[0, 1]", "order": "given",
	>       "elements": [
	>         { "id": "a0", "label": "0" },
	>         { "id": "a1", "label": "1" },
	>         { "id": "a2", "label": "\\tfrac12" },
	>         { "id": "a3", "label": "\\tfrac13" },
	>         { "id": "a4", "label": "\\tfrac23" },
	>         { "id": "a5", "label": "\\tfrac14" },
	>         { "id": "ad", "label": "\\dots" }
	>       ]
	>     },
	>     {
	>       "id": "B", "label": "(0, 1)", "order": "given",
	>       "elements": [
	>         { "id": "b2", "label": "\\tfrac12" },
	>         { "id": "b3", "label": "\\tfrac13" },
	>         { "id": "b4", "label": "\\tfrac23" },
	>         { "id": "b5", "label": "\\tfrac14" },
	>         { "id": "b6", "label": "\\tfrac34" },
	>         { "id": "b7", "label": "\\tfrac15" },
	>         { "id": "bd", "label": "\\dots" }
	>       ]
	>     }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A", "to": "B", "pairs": { "a0": "b2", "a1": "b3", "a2": "b4", "a3": "b5", "a4": "b6", "a5": "b7", "ad": "bd" } }
	>   ]
	> }
	> ```
	>
	> Ogni elemento di $(0, 1)$ ha così un'unica controimmagine in $[0, 1]$, quindi $f$ è biiettiva.
	>
	> Se potessimo disegnare il grafico da $x = 0$ a $x = 1$ senza mai staccare la matita dal foglio, la curva avrebbe per forza un punto più alto e uno più basso, cioè un massimo e un minimo. Ma l'immagine deve essere $(0, 1)$, che non ha né massimo né minimo: quindi il grafico deve fare dei salti (in rosso i primi punti spostati fuori dalla bisettrice).
	>
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "340px",
	>   "xlim": [-0.12, 1.12],
	>   "ylim": [-0.12, 1.12],
	>   "xStep": 0.25,
	>   "yStep": 0.25,
	>   "data": [
	>     { "fn": "x", "domain": [0, 1], "color": "black1", "width": 2 },
	>     { "points": [[0, 0], [1, 1], [0.5, 0.5], [0.3333, 0.3333], [0.6667, 0.6667], [0.25, 0.25], [0.75, 0.75]], "radius": 4, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "black1", "strokeWidth": 2 },
	>     { "points": [[0, 0.5], [1, 0.3333], [0.5, 0.6667], [0.3333, 0.25], [0.6667, 0.75], [0.25, 0.2], [0.75, 0.4]], "radius": 4, "fillColor": "red1" }
	>   ]
	> }
	> ```

## Inversa e composizione

1. **[EE/F]** Dai la definizione di funzione inversa $f^{-1} \colon B \to A$. Spiega come si può ricavare il grafico cartesiano di $f^{-1}$ e giustifica la simmetria del grafico di $f^{-1}$ rispetto alla bisettrice $y = x$. A partire dalla funzione $f$ in figura, determina dominio, immagine, $f^{-1}(0)$, $f^{-1}(4)$ e il grafico di $f^{-1}$.
	```matephis
	{
	  "aspectRatio": "1:1",
	  "xlim": [-3.9, 4.4],
	  "ylim": [-3.9, 4.4],
	  "data": [
		  { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5 },
	    { "type": "interpolation", "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "smoothness": 0, "color": "red1" },
	    { "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "radius": 4, "fillColor": "red1" }
	  ]
	}
	```
	[hint: Trovare l'inversa significa scambiare input e output, cosa succede al grafico?]
	[sol: $\operatorname{dom} f = [-3, 3]$, $\operatorname{im} f = [-2, 4]$, $f^{-1}(0) = -1$, $f^{-1}(4) = 3$; il grafico di $f^{-1}$ è la spezzata di vertici $(-2, -3)$, $(0, -1)$, $(1, 1)$, $(4, 3)$.]

	> [!SVOLGIMENTO]
	> Un punto $(x, y)$ appartiene al grafico di $f$ se e solo se $y = f(x)$, cioè se e solo se $x = f^{-1}(y)$, ovvero $(y, x)$ appartiene al grafico di $f^{-1}$. Scambiare ascissa e ordinata di ogni punto del grafico di una funzione (ovvero scambiare input e output) corrisponde esattamente alla simmetria rispetto alla bisettrice $y = x$.
	>
	> Scambiando le coordinate dei quattro vertici di $f$ si ottengono $(-2, -3)$, $(0, -1)$, $(1, 1)$ (invariato perché sta sulla bisettrice) e $(4, 3)$.
	>
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "360px",
	>   "xlim": [-3.9, 4.4],
	>   "ylim": [-3.9, 4.4],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5 },
	>     { "type": "interpolation", "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "smoothness": 0, "color": "black1", "dash": "5,5", "label": "$f$" },
	>     { "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "radius": 3.5, "fillColor": "black1" },
	>     { "type": "interpolation", "points": [[-2, -3], [0, -1], [1, 1], [4, 3]], "smoothness": 0, "color": "red1", "label": "$f^{-1}$" },
	>     { "points": [[-2, -3], [0, -1], [1, 1], [4, 3]], "radius": 4, "fillColor": "red1" }
	>   ]
	> }
	> ```

2. **[EE/F]** Dai la definizione di funzione composta $g \circ f$ e spiega come si determina il suo dominio. Con $f(x) = \sqrt{x}$ e $g(x) = 1 - x^2$, determina espressione e dominio di $f \circ g$ e di $g \circ f$ (mostrando che la composizione non è commutativa) e spiega perché $g \circ f$ non coincide con $h : \mathbb{R} \to \mathbb{R} : x \mapsto 1 - x$.
	[hint: In $(g \circ f)(x) = g(f(x))$ viene applicata prima $f$: anche se la radice si semplifica con il quadrato, un input negativo è accettabile per $f$?]
	[sol: $(f \circ g)(x) = \sqrt{1 - x^2}$ su $[-1, 1]$; $(g \circ f)(x) = 1 - x$ su $[0, +\infty)$. Le due composte differiscono (non commutativa) e $g \circ f \ne h$ perché hanno domini diversi ($[0, +\infty) \ne \mathbb{R}$).]

3. **[PD+]** Dimostra che la composizione di due funzioni iniettive è iniettiva. Stabilisci poi (dimostrando o con un controesempio) se da «$g \circ f$ iniettiva» segue necessariamente che $g$ è iniettiva.
	[hint: Per la prima parte prova a completare questo ragionamento: se due output della funzione composta $g \circ f$ coincidono, ovvero $g(f(x_1)) = g(f(x_2))$ allora significa che coincidevano anche gli output di $g$ (perché $g$ è la funzione applicata per ultima ed è iniettiva), ovvero $f(x_1) = f(x_2)$.]
	[hint: Per la seconda parte chiediti: se $g$ mappa due elementi nello stesso output, ma uno dei due non sta nell'immagine di $f$, questo rovina l'iniettività di $g \circ f$?]
	[sol: Sì alla prima parte; falso alla seconda ($g$ deve essere iniettiva solo su $\operatorname{im} f$).]

	> [!SVOLGIMENTO]
	> Siano $f$ e $g$ iniettive. Se due input $x_1$ e $x_2$ hanno lo stesso output tramite $g \circ f$, cioè
	>
	> $$g\big(f(x_1)\big) = g\big(f(x_2)\big),$$
	>
	> dall'iniettività di $g$ segue $f(x_1) = f(x_2)$, e dall'iniettività di $f$ segue $x_1 = x_2$. Dunque $g \circ f$ è iniettiva.
	>
	> Da "$g \circ f$ iniettiva" non segue invece che $g$ sia iniettiva ovunque: basta che lo sia su $\operatorname{im} f$. Nel diagramma qui sotto, $f(x) = x$ mappa $\lbrace 0, 1, 2 \rbrace$ in $\lbrace -1, 0, 1, 2 \rbrace$ e $g(y) = y^2$: $g$ non è iniettiva ($g(-1) = g(1) = 1$), ma $-1 \notin \operatorname{im} f$, quindi $g \circ f$ resta iniettiva (analogamente con $f \colon [0, +\infty) \to \mathbb{R},\; f(x) = x$ e $g \colon \mathbb{R} \to \mathbb{R},\; g(x) = x^2$).
	>
	> ```sets
	> {
	>   "sets": [
	>     { "id": "A", "elements": ["0", "1", "2"], "order": "given" },
	>     { "id": "B", "elements": ["-1", "0", "1", "2"], "order": "given" },
	>     { "id": "C", "elements": ["0", "1", "4"], "order": "given" }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A", "to": "B", "expr": "x" },
	>     { "id": "g", "from": "B", "to": "C", "expr": "x^2" },
	>     { "id": "gf", "compose": ["f", "g"] }
	>   ],
	>   "show": ["collisions(g)", "properties(g)", "properties(gf)"]
	> }
	> ```

4. **[AD-]** Dimostra che, se $f \colon A \to B$ e $g \colon B \to C$ sono biiettive, vale $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$.
	[hint: Pensa a quando ti vesti: prima metti le calze ($f$), poi le scarpe ($g$). Per tornare al punto di partenza, cosa devi togliere per primo?]

	> [!SVOLGIMENTO]
	> Comporre $g \circ f$ significa applicare prima $f$ (da $A$ a $B$) e poi $g$ (da $B$ a $C$). Per tornare da $C$ ad $A$ bisogna invertire l'ordine dei passi: prima $g^{-1}$ (da $C$ a $B$) e poi $f^{-1}$ (da $B$ ad $A$), ottenendo $f^{-1} \circ g^{-1}$.
	>
	> ```sets
	> {
	>   "sets": [
	>     { "id": "A", "elements": ["1", "2", "3"], "order": "given" },
	>     { "id": "B", "elements": ["a", "b", "c"], "order": "given" },
	>     { "id": "C", "elements": ["x", "y", "z"], "order": "given" }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A", "to": "B", "pairs": { "1": "a", "2": "b", "3": "c" }, "color": "gray" },
	>     { "id": "g", "from": "B", "to": "C", "pairs": { "a": "x", "b": "y", "c": "z" }, "color": "gray" },
	>     { "id": "ginv", "inverse": "g", "color": "red" },
	>     { "id": "finv", "inverse": "f", "color": "black" }
	>   ]
	> }
	> ```
	>
	> Per dimostrarlo formalmente verifichiamo che $f^{-1} \circ g^{-1}$ annulla $g \circ f$ in entrambi gli ordini:
	>
	> 1. Per ogni $x \in A$: $(f^{-1} \circ g^{-1})\big((g \circ f)(x)\big) = f^{-1}\Big(g^{-1}\big(g(f(x))\big)\Big) = f^{-1}\big(f(x)\big) = x$.
	> 2. Per ogni $z \in C$: $(g \circ f)\big((f^{-1} \circ g^{-1})(z)\big) = g\Big(f\big(f^{-1}(g^{-1}(z))\big)\Big) = g\big(g^{-1}(z)\big) = z$.
	>
	> L'inversa di una funzione è unica, quindi $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$ (devono per forza coincidere). Altrimenti, si può procedere analogamente a prima e dimostrare che $(g \circ f)^{-1}$ annulla $g \circ f$.

5. **[D]** Una funzione $f \colon A \to A$ tale che $f(f(x)) = x$ è detta *involuzione*. Dimostra che una qualsiasi involuzione è biiettiva e coincide con la propria inversa.
	[hint: Per l'iniettività ragiona per assurdo: se due elementi distinti $x_1 \ne x_2$ fossero mappati nello stesso $y$, dove dovrebbe andare $f(y)$ per rispettare $f(f(x)) = x$?]
	[hint: Per la suriettività ragiona per assurdo: se un elemento $y \in A$ non avesse controimmagine, cosa dice la condizione $f(f(y)) = y$?]

	> [!SVOLGIMENTO]
	> La condizione $f(f(x)) = x$ significa che applicare $f$ una seconda volta riporta ogni elemento di partenza in se stesso: nel diagramma sotto le frecce nere rappresentano la prima applicazione di $f$ e quelle rosse il ritorno con la stessa $f$.
	>
	> ```sets
	> {
	>   "sets": [
	>     { "id": "A1", "label": "A", "elements": ["1", "2", "3"], "order": "given" },
	>     { "id": "A2", "label": "A", "elements": ["1", "2", "3"], "order": "given" }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A1", "to": "A2", "pairs": { "1": "2", "2": "1", "3": "3" } },
	>     { "id": "f2", "label": "f", "from": "A2", "to": "A1", "pairs": { "1": "2", "2": "1", "3": "3" }, "color": "red", "bend": 0.22 }
	>   ]
	> }
	> ```
	>
	> 1. Iniettiva (per assurdo): supponiamo che $f$ non sia iniettiva, cioè che esistano $x_1 \ne x_2$ in $A$ con $f(x_1) = f(x_2) = y$. Applicando $f$ a $y$ dovremmo avere sia $f(y) = f(f(x_1)) = x_1$ sia $f(y) = f(f(x_2)) = x_2$, cioè $y$ verrebbe mappato in due output distinti $x_1 \ne x_2$, assurdo perché $f$ è una funzione. Dunque $f$ è iniettiva.
	> 2. Suriettiva (per assurdo): supponiamo che $f$ non sia suriettiva, cioè che esista un elemento $y \in A$ senza controimmagine ($f(x) \ne y$ per ogni $x \in A$). Poiché $y \in A$, esiste $f(y) \in A$ e per ipotesi $f(f(y)) = y$: quindi l'elemento $x = f(y) \in A$ ha proprio $y$ come immagine, contraddizione. Dunque $f$ è suriettiva.
	> 3. Inversa: essendo sia iniettiva sia suriettiva, $f$ è biiettiva e ammette un'unica inversa $f^{-1}$. Poiché $f(f(x)) = x$ per ogni $x \in A$, è proprio $f$ ad annullare se stessa: dunque $f^{-1} = f$.

## Monotonia

1. **[EE]** Dai le definizioni di funzione strettamente crescente e strettamente decrescente su un insieme $I \subseteq \operatorname{dom} f$ e spiega, osservando il dynagraph di $f(x) = x^2$ qui sotto, come si riconoscono dalle frecce.
	```sets
	{
	  "dynagraph": { "ticks": 1 },
	  "sets": [
	    { "id": "X", "interval": "[-2, 2]" },
	    { "id": "Y", "interval": "[0, 4]" }
	  ],
	  "maps": [
	    { "id": "f", "from": "X", "to": "Y", "expr": "x^2", "samples": [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2] }
	  ]
	}
	```
	[sol: Su $[0, 2]$ è strettamente crescente: le frecce non si incrociano (mantengono l'ordine). Su $[-2, 0]$ è strettamente decrescente: le frecce si incrociano tutte a coppie (invertono l'ordine).]

2. **[F]** Scrivi la negazione di «$f$ è strettamente crescente su $I$» e spiega perché $g(x) = \dfrac{1}{x}$ è strettamente decrescente su $(-\infty, 0)$ e su $(0, +\infty)$, ma non sul suo dominio $\mathbb{R} \setminus \lbrace 0 \rbrace$.
	[hint: Per negare «la funzione mantiene l'ordinamento stretto» (ovvero è strettamente crescente), basta che un input "finisca fuori posto".]
	[hint: Per $g(x) = \tfrac{1}{x}$ confronta gli output corrispondenti a un input negativo e uno positivo, ad esempio $-1$ e $1$.]
	[sol: Negazione: esistono $x_1, x_2 \in I$ con $x_1 < x_2$ e $f(x_1) \ge f(x_2)$. Su $\mathbb{R} \setminus \lbrace 0 \rbrace$ non è decrescente perché $-1 < 1$, ma $g(-1) = -1 < 1 = g(1)$.]

	> [!SVOLGIMENTO]
	> Per input positivi $x$ via via maggiori, la divisione di $1$ per $x$ produce output via via minori, quindi l'ordine di input e output viene scambiato. In altri termini, se $x_1, x_2 > 0$ e $x_1 < x_2$, il loro prodotto $x_1 x_2$ è positivo; dividendo entrambi i membri per $x_1 x_2$ il verso si conserva:
	>
	> $$\frac{1}{x_2} < \frac{1}{x_1}, \qquad \text{cioè } g(x_1) > g(x_2).$$
	>
	> Lo stesso vale per input negativi (anche in questo caso $x_1 x_2 > 0$).
	>
	> Dunque $g$ è strettamente decrescente su $(-\infty, 0)$ e su $(0, +\infty)$ separatamente. Tuttavia, su tutto $\mathbb{R} \setminus \lbrace 0 \rbrace$, esistono coppie di input per cui è mantenuto l'ordine. Ad esempio, per $x_1 = -1$, $x_2 = 1$ ($x_1 < x_2$) si ha $g(-1) = -1$, $g(1) = 1$, quindi $g(x_1) < g(x_2)$ (l'ordine è conservato). Su tutto $\mathbb{R} \setminus \lbrace 0 \rbrace$ la funzione non è né crescente né decrescente.
	>
	> ```sets
	> {
	>   "dynagraph": { "ticks": 1 },
	>   "showSliders": false,
	>   "sets": [
	>     { "id": "X", "label": "\\mathbb{R}", "interval": "R", "window": [-3, 3] },
	>     { "id": "Y", "label": "\\mathbb{R}", "interval": "R", "window": [-3, 3] }
	>   ],
	>   "maps": [
	>     { "id": "g", "from": "X", "to": "Y", "expr": "1/x", "color": "black", "samples": [-3, -2.5, -2, -1.5, -0.75, -0.5, -0.4, 0.4, 0.5, 0.75, 1.5, 2, 2.5, 3] }
	>   ],
	>   "params": {
	>     "p": { "min": -3, "max": 3, "step": 0.1, "val": -1, "label": "x_1" },
	>     "q": { "min": -3, "max": 3, "step": 0.1, "val": 1, "label": "x_2" }
	>   },
	>   "probe": [
	>     { "map": "g", "at": "p", "drag": false, "color": "red" },
	>     { "map": "g", "at": "q", "drag": false, "color": "red" }
	>   ],
	>   "compare": [0, 1],
	>   "plot": { "maps": ["g"], "xlim": [-3, 3], "ylim": [-3, 3], "aspectRatio": "1:1", "draggablePoints": false }
	> }
	> ```

3. **[PD]** Dimostra che una funzione strettamente monotona $f \colon A \to \mathbb{R}$, con $A \subseteq \mathbb{R}$, è iniettiva. Vale il viceversa? Rispondi con una dimostrazione o con un controesempio definito su tutto $\mathbb{R}$.
	[hint: Se $x_1 \ne x_2$ sono numeri reali, uno è necessariamente minore dell'altro: cosa implica la stretta monotonia su $f(x_1)$ e $f(x_2)$? La funzione può far coincidere gli output?]
	[hint: Per il viceversa, parti dalla funzione $f(x) = x$ e prova a rompere la monotonia scambiando tra loro i valori associati a due soli punti.]
	[sol: Il viceversa è falso: ad esempio $f(x) = x$ per $x \ne \pm 1$, con $f(-1) = 1$ e $f(1) = -1$.]

	> [!SVOLGIMENTO]
	> Supponiamo $f$ strettamente crescente (il caso decrescente è analogo). Presi due elementi distinti $x_1 \ne x_2$ in $A$, vale $x_1 < x_2$ oppure $x_2 < x_1$: nel primo caso $f(x_1) < f(x_2)$, nel secondo $f(x_2) < f(x_1)$. In entrambi i casi $f(x_1) \ne f(x_2)$, quindi $f$ è iniettiva.
	>
	> Il viceversa non vale. Consideriamo la funzione definita su tutto $\mathbb{R}$ che coincide con $y = x$ ovunque tranne in $-1$ e $1$, dove i valori sono scambiati:
	>
	> $$f(x) = \begin{cases} 1 & \text{se } x = -1 \\ -1 & \text{se } x = 1 \\ x & \text{altrimenti} \end{cases}$$
	>
	> Ogni retta orizzontale interseca il grafico una sola volta, quindi $f$ è iniettiva (anzi biiettiva), ma non è crescente ($-1 < 0$ e $f(-1) = 1 > 0 = f(0)$) né decrescente ($-2 < -1$ e $f(-2) = -2 < 1 = f(-1)$).
	>
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "340px",
	>   "xlim": [-2.9, 2.9],
	>   "ylim": [-2.9, 2.9],
	>   "data": [
	>     { "fn": "x", "color": "black1", "width": 2 },
	>     { "points": [[-1, -1], [1, 1]], "radius": 4.5, "fillColor": "var(--plot-bg, #fff)", "strokeColor": "black1", "strokeWidth": 2 },
	>     { "points": [[-1, 1], [1, -1]], "radius": 4.5, "fillColor": "red1" }
	>   ]
	> }
	> ```

4. **[F]** Dimostra che la somma di due funzioni crescenti è crescente, e mostra con un controesempio che per il prodotto non vale.
	[hint: Per il prodotto ricorda che il prodotto di due numeri negativi è positivo: prova con $f(x) = x$ e $g(x) = x$.]
	[sol: Se $x_1 < x_2$, da $f(x_1) \le f(x_2)$ e $g(x_1) \le g(x_2)$ sommando membro a membro si ottiene $(f + g)(x_1) \le (f + g)(x_2)$. Controesempio per il prodotto: $f(x) = x$ e $g(x) = x$ sono crescenti su $\mathbb{R}$, ma $(f \cdot g)(x) = x^2$ decresce su $(-\infty, 0]$.]

5. **[PD]** Spiega come la monotonia di $g \circ f$ dipende da quella di $f$ e di $g$, dimostrando un caso (ad esempio $f$ crescente, $g$ decrescente), e usa questa regola per stabilire la monotonia di $h(x) = \dfrac{1}{(x - 2)^2}$ su $(2, +\infty)$.
	[hint: Se $f$ e $g$ hanno la stessa monotonia, la composta è crescente; se hanno monotonia opposta, è decrescente.]
	[hint: Scomponi $h(x)$ in tre funzioni elementari ($x - 2$, $t^2$, $1/u$) controllando in quale intervallo cadono gli output di ogni passo.]
	[sol: $h$ è strettamente decrescente su $(2, +\infty)$.]

	> [!SVOLGIMENTO]
	> Una funzione crescente conserva l'ordine degli input, una decrescente lo inverte. Quindi $g \circ f$ è crescente se $f$ e $g$ hanno la stessa monotonia (due inversioni si annullano), ed è decrescente se hanno monotonia opposta.
	>
	> Nel caso $f$ crescente e $g$ decrescente: se $x_1 < x_2$, allora $f(x_1) \le f(x_2)$ (perché $f$ è crescente) e applicando $g$ il verso si inverte: $g(f(x_1)) \ge g(f(x_2))$. Dunque $g \circ f$ è decrescente (con disuguaglianze strette se lo sono $f$ e $g$).
	>
	> Per $h(x) = \dfrac{1}{(x - 2)^2}$ su $(2, +\infty)$ scomponiamo in tre passi:
	> 1. $f_1(x) = x - 2$: strettamente crescente su $(2, +\infty)$, con immagine $(0, +\infty)$;
	> 2. $f_2(t) = t^2$: strettamente crescente su $(0, +\infty)$, con immagine $(0, +\infty)$;
	> 3. $f_3(u) = \dfrac{1}{u}$: strettamente decrescente su $(0, +\infty)$.
	>
	> Componendo: crescente $\circ$ crescente = crescente, poi decrescente $\circ$ crescente = strettamente decrescente su $(2, +\infty)$. Nel dynagraph qui sotto (ristretto a $[2{,}5;\; 4{,}5]$) le frecce non si incrociano nei primi due passi e si incrociano tutte nell'ultimo.
	>
	> ```sets
	> {
	>   "dynagraph": { "scale": "own", "ticks": true },
	>   "sets": [
	>     { "id": "X", "interval": "[2.5, 4.5]" },
	>     { "id": "Y", "interval": "[0.5, 2.5]" },
	>     { "id": "Z", "interval": "[0.25, 6.25]" },
	>     { "id": "W", "interval": "[0.16, 4]" }
	>   ],
	>   "maps": [
	>     { "id": "f1", "label": "x - 2", "from": "X", "to": "Y", "expr": "x - 2", "samples": 5 },
	>     { "id": "f2", "label": "t^2", "from": "Y", "to": "Z", "expr": "x^2", "samples": 5 },
	>     { "id": "f3", "label": "1/u", "from": "Z", "to": "W", "expr": "1/x", "samples": 5 },
	>     { "id": "h", "compose": ["f1", "f2", "f3"] }
	>   ],
	>   "params": { "p": { "min": 2.5, "max": 4.5, "step": 0.1, "val": 3.2, "label": "x" } },
	>   "probe": { "map": "h", "at": "p", "color": "red", "showValue": false }
	> }
	> ```

6. **[F+]** Spiega perché, se $f$ è strettamente crescente, vale $a < b \iff f(a) < f(b)$, dimostrando entrambe le implicazioni. Usa questo fatto per spiegare se e quando è lecito elevare al quadrato entrambi i membri di una disequazione, ad esempio $\sqrt{x + 1} < \sqrt{3 - x}$.
	[hint: L'implicazione $\Rightarrow$ è la definizione stessa di stretta crescenza. Per $\Leftarrow$ procedi per assurdo: cosa succederebbe se fosse $a = b$ oppure $a > b$?]
	[hint: Su quale intervallo è strettamente crescente la funzione $q(t) = t^2$?]
	[sol: Elevare al quadrato conserva l'equivalenza solo quando entrambi i membri sono $\ge 0$. Per $\sqrt{x + 1} < \sqrt{3 - x}$: C.E. $-1 \le x \le 3$, soluzione $-1 \le x < 1$.]

	> [!SVOLGIMENTO]
	> - ($\Rightarrow$) Se $a < b$, allora $f(a) < f(b)$ per definizione di funzione strettamente crescente.
	> - ($\Leftarrow$) Supponiamo $f(a) < f(b)$. Se per assurdo fosse $a = b$ avremmo $f(a) = f(b)$, mentre se fosse $a > b$ avremmo $f(a) > f(b)$: entrambi i casi contraddicono $f(a) < f(b)$. Dunque $a < b$.
	>
	> Elevare al quadrato significa applicare $q(t) = t^2$, che è strettamente crescente solo su $[0, +\infty)$. Se almeno un membro è negativo la disuguaglianza può invertirsi (es. $-2 < 1$, ma $(-2)^2 = 4 > 1 = 1^2$). Quindi $a < b \iff a^2 < b^2$ vale solo se $a \ge 0$ e $b \ge 0$.
	>
	> ```matephis
	> {
	>   "aspectRatio": "4:3",
	>   "cssWidth": "360px",
	>   "xlim": [-2.9, 2.9],
	>   "ylim": [-0.5, 5.2],
	>   "legend": true,
	>   "data": [
	>     { "fn": "x^2", "domain": [-2.5, 0], "color": "black3", "dash": "5,5", "label": "$t < 0$ (decrescente)" },
	>     { "fn": "x^2", "domain": [0, 2.5], "color": "red1", "width": 2.5, "label": "$t \\ge 0$ (crescente)" },
	>     { "points": [[-2, 4, "(-2, 4)"], [1, 1, "(1, 1)"]], "radius": 4, "fillColor": "black1" }
	>   ]
	> }
	> ```
	>
	> In $\sqrt{x + 1} < \sqrt{3 - x}$, le C.E. sono $x + 1 \ge 0$ e $3 - x \ge 0$, cioè $-1 \le x \le 3$. Su questo intervallo entrambe le radici sono $\ge 0$, quindi possiamo elevare al quadrato ottenendo la disequazione equivalente $x + 1 < 3 - x \iff x < 1$. Mettendo a sistema con le C.E. si ottiene $-1 \le x < 1$.

## Parità e disparità

1. **[F]** Dai le definizioni di funzione pari e dispari (spiegando perché il dominio deve essere simmetrico rispetto a $0$) e fornisci degli esempi. Dimostra che una funzione dispari definita in $0$ vale $0$ in $0$. Stabilisci infine se una funzione pari può essere iniettiva, motivando la risposta.
	[hint: Per dimostrare $f(0) = 0$ per $f$ dispari, sostituisci $x = 0$ in $f(-x) = -f(x)$. Qual è l'unico numero uguale al suo opposto?]
	[hint: Se $f$ è pari allora $f(-x) = f(x)$: può quindi essere iniettiva? E se $x = 0$?]
	[sol: Da $f(0) = -f(0)$ segue $f(0) = 0$. Una funzione pari non è iniettiva se il dominio contiene almeno un $x \ne 0$; lo è solo nei casi limite per cui il dominio è vuoto oppure contiene solo $0$ (facoltativo).]

2. **[PD]** In figura sono rappresentate per $x \geq 0$ le funzioni $h$ e $k$: descrivi come completarle per $x < 0$ in modo che siano pari o dispari, spiegando perché una delle due non può essere dispari. Dimostra poi che se $f$ è pari allora $g \circ f$ è pari (qualunque sia $g$).
	```matephis
	{
	  "layout": "row",
	  "mobileColumns": 1,
	  "labels": ["h", "k"],
	  "shared": { "xlim": [-3.9, 3.9], "ylim": [-2.9, 2.9], "aspectRatio": "4:3" },
	  "plots": [
	    { "data": [
	      { "type": "interpolation", "points": [[0, 1], [1, 2], [2, 0], [3, -1]], "smoothness": 0, "color": "red1" },
	      { "points": [[0, 1], [3, -1]], "radius": 4, "fillColor": "red1" }
	    ] },
	    { "data": [
	      { "type": "interpolation", "points": [[0, 0], [1, 2], [2, 1], [3, -1]], "smoothness": 0, "color": "black1" },
	      { "points": [[0, 0], [3, -1]], "radius": 4, "fillColor": "black1" }
	    ] }
	  ]
	}
	```
	[hint: Se specchi $h$ rispetto all'origine (simmetria centrale), cosa succede per l'input $0$?]
	[sol: $h$ non può essere dispari perché $h(0) = 1 \ne 0$.]

	> [!SVOLGIMENTO]
	> Per il completamento pari si riflette il grafico rispetto all'asse $y$, possibile sia per $h$ sia per $k$. Per il completamento dispari si applica la simmetria centrale rispetto all'origine: funziona per $k$ perché $k(0) = 0$, mentre $h$ non può essere dispari perché $h(0) = 1 \ne 0$ (la curva ottenuta specchiando il grafico rispetto all'origine conterrebbe sia il punto $(0, 1)$ sia $(0, -1)$, quindi non si tratterebbe del grafico di una funzione).
	>
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 3,
	>   "mobileColumns": 1,
	>   "labels": ["$h$ pari", "$k$ pari", "$k$ dispari"],
	>   "shared": { "xlim": [-3.6, 3.6], "ylim": [-2.6, 2.6], "aspectRatio": "4:3" },
	>   "plots": [
	>     { "data": [
	>       { "type": "interpolation", "points": [[0, 1], [1, 2], [2, 0], [3, -1]], "smoothness": 0, "color": "red1" },
	>       { "type": "interpolation", "points": [[-3, -1], [-2, 0], [-1, 2], [0, 1]], "smoothness": 0, "color": "red1", "dash": "5,5" },
	>       { "points": [[-3, -1], [0, 1], [3, -1]], "radius": 3.5, "fillColor": "red1" }
	>     ] },
	>     { "data": [
	>       { "type": "interpolation", "points": [[0, 0], [1, 2], [2, 1], [3, -1]], "smoothness": 0, "color": "black1" },
	>       { "type": "interpolation", "points": [[-3, -1], [-2, 1], [-1, 2], [0, 0]], "smoothness": 0, "color": "black1", "dash": "5,5" },
	>       { "points": [[-3, -1], [0, 0], [3, -1]], "radius": 3.5, "fillColor": "black1" }
	>     ] },
	>     { "data": [
	>       { "type": "interpolation", "points": [[0, 0], [1, 2], [2, 1], [3, -1]], "smoothness": 0, "color": "black1" },
	>       { "type": "interpolation", "points": [[-3, 1], [-2, -1], [-1, -2], [0, 0]], "smoothness": 0, "color": "red1", "dash": "5,5" },
	>       { "points": [[-3, 1], [0, 0], [3, -1]], "radius": 3.5, "fillColor": "red1" }
	>     ] }
	>   ]
	> }
	> ```
	>
	> Se $f$ è pari, allora per ogni $x \in \operatorname{dom}(g \circ f)$, $(g \circ f)(-x) = g\big(f(-x)\big) = g\big(f(x)\big) = (g \circ f)(x)$, quindi anche $g \circ f$ è pari.

## Trasformazioni dei grafici

1. **[F+]** Spiega qual è la differenza tra le trasformazioni che agiscono sull'OUT e quelle che agiscono sull'IN, illustrandola con le riflessioni $-f(x)$ e $f(-x)$. Spiega poi quali rette restano ferme nelle dilatazioni $a \cdot f(x)$ e $f(bx)$: per la parabola $p(x) = (x - 1)(x - 3)$, è vero che in $p(2x)$ il vertice rimane fermo? Se $f(x)$ rappresenta il volume d'aria inspirato nel tempo, qual è il significato fisico di $a \cdot f(bx)$ e come cambiano la frequenza dei respiri e la pendenza?
	[hint: Calcola le coordinate del vertice di $p(x) = (x - 1)(x - 3)$: appartiene all'asse $y$?]
	[sol: $a \cdot f(x)$ tiene fermo l'asse $x$, $f(bx)$ l'asse $y$; in $p(2x)$ il vertice si sposta da $(2, -1)$ a $(1, -1)$ (non resta fermo); nel respiro $a$ scala il volume, $b$ moltiplica la frequenza, la pendenza (flusso d'aria) si moltiplica per $a \cdot b$.]

	> [!SVOLGIMENTO]
	> Le trasformazioni sull'`OUT` modificano l'output $y$ e agiscono in verticale ($-f(x)$ riflette rispetto all'asse $x$); quelle sull'`IN` modificano l'input $x$ e agiscono in orizzontale ($f(-x)$ riflette rispetto all'asse $y$).
	>
	> In $a \cdot f(x)$ le ordinate si moltiplicano per $a$, quindi resta fermo l'asse $x$ ($y = 0$). In $f(bx)$ le ascisse si dividono per $b$, quindi resta fermo l'asse $y$ ($x = 0$). La parabola $p(x) = (x - 1)(x - 3)$ ha vertice in $(2, -1)$: in $p(2x)$ le ascisse si dimezzano e il vertice si sposta in $(1, -1)$, mentre resta fermo il punto $(0, 3)$ sull'asse $y$.
	>
	> ```matephis
	> {
	>   "aspectRatio": "4:3",
	>   "cssWidth": "380px",
	>   "xlim": [-0.9, 4.2],
	>   "ylim": [-1.8, 4.5],
	>   "legend": true,
	>   "data": [
	>     { "fn": "(x - 1)*(x - 3)", "color": "black1", "dash": "5,5", "label": "$p(x)$" },
	>     { "fn": "(2*x - 1)*(2*x - 3)", "color": "red1", "label": "$p(2x)$" },
	>     { "points": [[2, -1, "V(2,-1)"]], "radius": 4, "fillColor": "black1" },
	>     { "points": [[1, -1, "V'(1,-1)"], [0, 3, "(0, 3)"]], "radius": 4, "fillColor": "red1" }
	>   ]
	> }
	> ```
	>
	> Nel modello del respiro $a \cdot f(bx)$: $a$ scala il volume inspirato, $b$ moltiplica la frequenza dei respiri (dividendo la durata di ciascun respiro per $b$) e la pendenza $\Delta V / \Delta t$ (cioè il flusso d'aria) si moltiplica per $a \cdot b$.

2. **[PD-]** Spiega perché il grafico di $y = f(x - h)$, con $h > 0$, si ottiene traslando quello di $f$ di $h$ verso destra e non verso sinistra, e perché quello di $y = f(bx)$, con $b > 1$, è una contrazione orizzontale di fattore $b$ e non una dilatazione. Descrivi poi le trasformazioni che portano dal grafico di $f$ a quello di $y = f(2x - 6)$, e spiega perché «comprimere e poi traslare di $6$» è sbagliato.
	[hint: Chiediti quale nuovo input $x$ devi inserire nella formula per ottenere lo stesso output $f(x_0)$ di partenza.]
	[hint: Raccogli il $2$ dentro l'argomento: $2x - 6 = 2(\dots)$. Se invece trasli $f(2x)$ a destra di $6$, sostituisci $x$ con $x - 6$: cosa ottieni?]
	[sol: $f(2x - 6) = f\big(2(x - 3)\big)$: contrazione orizzontale di fattore $2$ e poi traslazione a destra di $3$ (oppure traslazione a destra di $6$ e poi contrazione di fattore $2$). Comprimere e poi traslare di $6$ dà $f\big(2(x - 6)\big) = f(2x - 12)$.]

	> [!SVOLGIMENTO]
	> Dato un punto $(x_0, y_0)$ sul grafico di $f$ (con $f(x_0) = y_0$), cerchiamo per quale $x$ la nuova funzione assume lo stesso valore $y_0$:
	> - in $y = f(x - h)$ ($h > 0$) serve $x - h = x_0$, cioè $x = x_0 + h$: ogni punto si sposta a destra di $h$;
	> - in $y = f(bx)$ ($b > 1$) serve $bx = x_0$, cioè $x = x_0 / b$: ogni ascissa si divide per $b$, quindi il grafico si contrae verso l'asse $y$.
	>
	> Scrivendo $f(2x - 6) = f\big(2(x - 3)\big)$ si ottengono due sequenze equivalenti:
	> 1. contrazione orizzontale di fattore $2$ ($f(2x)$), poi traslazione a destra di $3$ ($f\big(2(x - 3)\big)$);
	> 2. traslazione a destra di $6$ ($f(x - 6)$), poi contrazione orizzontale di fattore $2$ ($f(2x - 6)$).
	>
	> Comprimere e poi traslare a destra di $6$ sostituisce $x$ con $x - 6$ in $f(2x)$, producendo $f\big(2(x - 6)\big) = f(2x - 12)$, come mostrato qui sotto.
	>
	> ```matephis
	> {
	>   "aspectRatio": "2:1",
	>   "xlim": [-1.8, 7.2],
	>   "ylim": [-0.4, 2.7],
	>   "legend": true,
	>   "data": [
	>     { "type": "interpolation", "points": [[-1, 0], [0, 2], [1, 0]], "smoothness": 0, "color": "black1", "dash": "5,5", "label": "$f(x)$" },
	>     { "type": "interpolation", "points": [[2.5, 0], [3, 2], [3.5, 0]], "smoothness": 0, "color": "red1", "width": 2.5, "label": "$f(2x - 6)$ (giusto)" },
	>     { "type": "interpolation", "points": [[5.5, 0], [6, 2], [6.5, 0]], "smoothness": 0, "color": "black3", "dash": "3,3", "label": "$f(2(x - 6))$ (errato)" }
	>   ]
	> }
	> ```

3. **[PD]** In figura sono rappresentati i grafici della funzione $f$ (tratteggiata) e della funzione $g$ (rossa), che è ottenuta a partire da $f$ tramite una trasformazione del tipo $g(x) = a \cdot f\big(b(x - h)\big) + k$. Determina i parametri $a$, $b$, $h$ e $k$ spiegando come li puoi ricavare dalla figura e verifica sul primo tratto come varia la pendenza.
	```matephis
	{
	  "aspectRatio": "4:3",
	  "xlim": [-2.9, 4.9],
	  "ylim": [-2.4, 3.9],
	  "legend": true,
	  "data": [
	    { "type": "interpolation", "points": [[-2, 0], [0, 2], [2, 1], [4, 0]], "smoothness": 0, "color": "black1", "dash": "5,5", "label": "$f$" },
	    { "points": [[-2, 0], [0, 2], [2, 1], [4, 0]], "radius": 3.5, "fillColor": "black1" },
	    { "type": "interpolation", "points": [[0, -1], [1, 3], [2, 1], [3, -1]], "smoothness": 0, "color": "red1", "label": "$g$" },
	    { "points": [[0, -1], [1, 3], [2, 1], [3, -1]], "radius": 4, "fillColor": "red1" }
	  ]
	}
	```
	[hint: Confronta prima l'ampiezza del dominio e dell'immagine di $f$ e di $g$ per trovare $b$ e $a$.]
	[hint: Trovati $a$ e $b$, segui dove viene mappato il primo vertice $(-2, 0)$ (che in $g$ è $(0, -1)$) per determinare $h$ e $k$.]
	[sol: $a = 2$, $b = 2$, $h = 1$, $k = -1$, cioè $g(x) = 2\,f\big(2(x - 1)\big) - 1$; sul primo tratto $m_f = 1$ e $m_g = 4 = a \cdot b \cdot m_f$.]

	> [!SVOLGIMENTO]
	> 1. Dilatazioni ($b$ e $a$): il dominio passa da $[-2, 4]$ (ampiezza $6$) a $[0, 3]$ (ampiezza $3$) senza riflessione orizzontale, quindi $b = \tfrac{6}{3} = 2$. L'immagine passa da $[0, 2]$ (ampiezza $2$) a $[-1, 3]$ (ampiezza $4$) senza ribaltamento verticale, quindi $a = \tfrac{4}{2} = 2$.
	> 2. Traslazioni ($h$ e $k$): dopo le sole dilatazioni $2\,f(2x)$ (curva grigia), il primo vertice $(-2, 0)$ si sposta in $(-1, 0)$. Per portarlo in $(0, -1)$ occorre traslare di $1$ a destra ($h = 1$) e di $1$ in basso ($k = -1$), ottenendo $g(x) = 2\,f\big(2(x - 1)\big) - 1$.
	>
	> ```matephis
	> {
	>   "aspectRatio": "4:3",
	>   "cssWidth": "420px",
	>   "xlim": [-2.9, 4.9],
	>   "ylim": [-1.9, 4.4],
	>   "legend": true,
	>   "data": [
	>     { "type": "interpolation", "points": [[-2, 0], [0, 2], [2, 1], [4, 0]], "smoothness": 0, "color": "black1", "dash": "5,5", "label": "$f(x)$" },
	>     { "type": "interpolation", "points": [[-1, 0], [0, 4], [1, 2], [2, 0]], "smoothness": 0, "color": "black3", "dash": "3,3", "label": "$2f(2x)$ (intermedio)" },
	>     { "type": "interpolation", "points": [[0, -1], [1, 3], [2, 1], [3, -1]], "smoothness": 0, "color": "red1", "width": 2.5, "label": "$g(x) = 2f(2(x-1)) - 1$" },
	>     { "points": [[-2, 0], [-1, 0], [0, -1]], "radius": 3.5, "fillColor": "red1" }
	>   ]
	> }
	> ```
	>
	> 3. Pendenza sul primo tratto: per $f$ (da $(-2, 0)$ a $(0, 2)$) si ha $m_f = \dfrac{2 - 0}{0 - (-2)} = 1$; per $g$ (da $(0, -1)$ a $(1, 3)$) si ha $m_g = \dfrac{3 - (-1)}{1 - 0} = 4 = a \cdot b \cdot m_f$.
