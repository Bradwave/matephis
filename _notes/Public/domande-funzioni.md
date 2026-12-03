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
	[hint: Esistono punti del piano hanno tutti la stessa distanza dall'origine? La funzione può quindi essere iniettiva?]
	[hint: Per il grafico devi rappresentare sia l'ingresso $(x, y)$ sia l'uscita $r = d(x, y)$: quante "dimensioni" ti servono in tutto?]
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
	[hint: Per determinare il dominio di $f(x)$ devi imporre $x^2(x - 2) \ge 0$: attenzione a non «cancellare» il fattore $x^2$ dimenticando il caso in cui vale $0$.]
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
	[hint: Calcola $g(-1)$ e $g(2)$, poi chiediti se dentro l'intervallo $[-1, 2]$ la parabola scende sotto entrambi questi valori.]
	[sol: $\operatorname{im} f = \lbrace b_1, b_2 \rbrace$, $f^{-1}(b_1) = \lbrace a_1, a_2 \rbrace$, $f^{-1}(b_3) = \emptyset$; per $g(x) = x^2$ su $[-1, 2]$ l'immagine è $[0, 4]$ e non $[1, 4]$, perché la funzione non è monotona e raggiunge il minimo $0$ nel punto interno $x = 0$.]

5. **[AD]** Dimostra che un numero reale $k$ appartiene all'immagine di una funzione del tipo $f \colon D \to \mathbb{R}$ se e solo se l'equazione $f(x) = k$ ha almeno una soluzione in $D$, e interpreta graficamente questo criterio. Applicalo per determinare l'immagine di $g(x) = \dfrac{x}{x^2 + 1}$.
	[hint: Rileggi a parole la definizione di immagine: dire che $k$ sta nell'immagine vuol dire proprio che è l'output di almeno un input $x_0$.]
	[hint: Nell'equazione $\dfrac{x}{x^2 + 1} = k$ moltiplica entrambi i membri per $x^2 + 1$ (che non si annulla mai) per ottenere un'equazione di secondo grado in $x$, ma ricorda di controllare a parte $k = 0$.]
	[sol: $\operatorname{im} g = \left[-\tfrac{1}{2}, \tfrac{1}{2}\right]$]

	> [!SVOLGIMENTO]
	> **Perché vale il criterio.** In realtà è solo la definizione di immagine riscritta con altre parole. Un numero $k$ appartiene all'immagine di $f$ quando esiste almeno un ingresso $x \in D$ che viene mandato proprio in $k$, cioè tale che $f(x) = k$. Ma dire che esiste almeno una $x \in D$ che soddisfa $f(x) = k$ è esattamente dire che l'equazione $f(x) = k$ ha almeno una soluzione in $D$.
	>
	> **Lettura sul grafico.** I punti del piano che hanno ordinata $k$ formano la retta orizzontale $y = k$. Trovare una soluzione di $f(x) = k$ equivale a trovare un punto in cui questa retta incontra il grafico di $f$. Quindi $k$ sta nell'immagine se e solo se la retta orizzontale $y = k$ taglia il grafico almeno una volta.
	>
	> **Applicazione a $g(x) = \dfrac{x}{x^2 + 1}$.** Il dominio è tutto $\mathbb{R}$, perché $x^2 + 1$ è sempre positivo. Chiediamoci per quali valori di $k$ l'equazione ha almeno una soluzione reale:
	>
	> $$\frac{x}{x^2 + 1} = k \quad \Longleftrightarrow \quad k x^2 - x + k = 0$$
	>
	> - Se $k = 0$, l'equazione diventa $-x = 0$, che ha la soluzione $x = 0$: quindi $0$ sta nell'immagine.
	> - Se $k \ne 0$, abbiamo una vera equazione di secondo grado in $x$, che ha soluzioni reali quando il discriminante non è negativo:
	>
	> $$\Delta = (-1)^2 - 4k^2 = 1 - 4k^2 \ge 0 \quad \Longleftrightarrow \quad -\frac{1}{2} \le k \le \frac{1}{2}$$
	>
	> Mettendo insieme i due casi otteniamo $\operatorname{im} g = \left[-\tfrac{1}{2}, \tfrac{1}{2}\right]$. Muovi lo slider $k$ qui sotto per vedere quando la retta $y = k$ incontra il grafico (e dove cade la controimmagine $g^{-1}(\lbrace k \rbrace)$).
	>
	> ```sets
	> {
	>   "layout": "column",
	>   "sets": [
	>     { "id": "D", "label": "\\mathbb{R}", "interval": "R", "window": [-4, 4] },
	>     { "id": "C", "label": "\\mathbb{R}", "interval": "R", "window": [-1, 1] }
	>   ],
	>   "maps": [
	>     { "id": "g", "from": "D", "to": "C", "expr": "x / (x^2 + 1)", "samples": 7 }
	>   ],
	>   "params": { "k": { "min": -0.9, "max": 0.9, "step": 0.05, "val": 0.4 } },
	>   "show": ["image(g)", "preimage(g, k)"],
	>   "plot": { "lines": [{ "y": "k" }], "xlim": [-4.5, 4.5], "ylim": [-1, 1], "aspectRatio": "16:9", "position": "below" }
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
	[hint: Per $g \circ f$ non tirare a indovinare dalle proprietà di $f$ e $g$: segui le frecce una per una partendo da $1$, $2$ e $3$ fino ad arrivare in $C$.]
	[sol: $f$ è iniettiva ma non suriettiva ($c$ resta scoperto); $g$ è suriettiva ma non iniettiva ($b$ e $c$ vanno entrambi in $y$); $g \circ f$ manda $1 \mapsto x$, $2 \mapsto y$, $3 \mapsto z$, quindi è biiettiva (sia iniettiva sia suriettiva).]

2. **[EE]** Spiega perché ogni funzione può essere resa suriettiva. Mostra per quale opportuna scelta di dominio e codominio la legge $x \mapsto x^2 - 1$ è invertibile e determina l'inversa.
	[hint: Se alcuni elementi del codominio non vengono mai raggiunti, basta toglierli dal codominio. Per la parabola $x^2 - 1$, su quale metà non ci sono «doppioni»?]
	[sol: Ogni funzione diventa suriettiva restringendo il codominio a $\operatorname{im} f$. Per $x^2 - 1$: $f\colon [0, +\infty) \to [-1, +\infty)$ con inversa $f^{-1}(y) = \sqrt{y + 1}$ (oppure $f\colon (-\infty, 0] \to [-1, +\infty)$ con $f^{-1}(y) = -\sqrt{y + 1}$).]

3. **[AD+]** Dimostra che una funzione tra due insiemi finiti con la stessa cardinalità è iniettiva se e solo se è suriettiva. Mostra poi che per gli insiemi infiniti questa proprietà non è più valida.
	[hint: Immagina un'aula con $n$ studenti e esattamente $n$ sedie: che cosa significa «iniettiva» (nessuna sedia con due studenti) e che cosa significa «suriettiva» (nessuna sedia vuota)?]
	[hint: Con gli insiemi infiniti lavora su $\mathbb{N}$: puoi spostare tutti in avanti di un posto lasciando libero lo $0$? E al contrario, puoi colpire ogni naturale due volte?]

	> [!SVOLGIMENTO]
	> **Il caso degli insiemi finiti.** Supponiamo che $A$ e $B$ abbiano entrambi $n$ elementi. Pensali come $n$ studenti ($A$) che si siedono su $n$ sedie ($B$), ciascuno su una sola sedia (perché $f$ è una funzione).
	>
	> - **Iniettiva $\Rightarrow$ suriettiva.** Se $f$ è iniettiva, nessuno studente condivide la sedia con un altro: quindi gli $n$ studenti occupano $n$ sedie tutte diverse. Ma in aula ci sono esattamente $n$ sedie, perciò non ne può restare vuota nessuna: $f$ è suriettiva.
	> - **Suriettiva $\Rightarrow$ iniettiva.** Se $f$ è suriettiva, ogni sedia è occupata da almeno uno studente. Ragioniamo per assurdo: se su una stessa sedia si sedessero almeno due studenti, resterebbero al massimo $n - 2$ studenti per le altre $n - 1$ sedie, e quindi almeno una sedia resterebbe vuota — impossibile! Dunque gli studenti occupano sedie tutte distinte e $f$ è iniettiva.
	>
	> **Perché non funziona con gli insiemi infiniti.** Quando gli elementi sono infiniti non possiamo più «contarli fino in fondo» per accorgerci che mancano posti: si può sempre far scorrere tutto in avanti. Sul diagramma qui sotto, da $\mathbb{N}$ in $\mathbb{N}$:
	> - $s(n) = n + 1$ è **iniettiva** (numeri diversi danno successivi diversi), ma **non suriettiva** perché lo $0$ rimane scoperto;
	> - $h(n) = \lfloor n/2 \rfloor$ è **suriettiva** (ogni naturale $k$ viene colpito da $2k$ e da $2k + 1$), ma **non iniettiva** proprio perché ci sono due frecce su ogni valore.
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
	>     { "id": "h", "label": "n \\mapsto \\lfloor n/2 \\rfloor", "name": "h", "from": "B", "to": "C", "expr": "floor(x/2)", "color": "orange", "claims": { "surjective": true } }
	>   ],
	>   "show": ["properties(s)", "properties(h)", "preimage(s, 0)"]
	> }
	> ```

4. **[AD-]** Costruisci una biiezione tra $[0, 1]$ e $(0, 1)$, e spiega intuitivamente perché il suo grafico non può essere disegnato senza staccare la matita dal foglio.
	[hint: Tra $[0, 1]$ e $(0, 1)$ ci sono solo due «ospiti» in più da sistemare: $0$ e $1$. Scegli una fila infinita di punti dentro $(0, 1)$, per esempio $\tfrac12, \tfrac13, \tfrac14, \dots$, e falli scorrere tutti avanti di due posti.]
	[hint: Se disegni una curva continua su $[0, 1]$ senza staccare la matita, la curva avrà per forza un punto più alto e uno più basso. Ma nell'intervallo aperto $(0, 1)$ esiste un massimo o un minimo?]

	> [!SVOLGIMENTO]
	> **Come costruire la biiezione.** Il problema è tutto in due soli punti: $0$ e $1$, che stanno in $[0, 1]$ ma mancano in $(0, 1)$. Per fargli posto usiamo l'idea dell'«albergo infinito»: scegliamo una fila infinita di punti interni a $(0, 1)$, per esempio $\tfrac12, \tfrac13, \tfrac14, \tfrac15, \dots$, e li facciamo scorrere tutti di due posti in avanti così da liberare i primi due:
	>
	> - mandiamo $0 \mapsto \tfrac12$ e $1 \mapsto \tfrac13$;
	> - mandiamo $\tfrac1n \mapsto \tfrac{1}{n + 2}$ per ogni intero $n \ge 2$ (cioè $\tfrac12 \mapsto \tfrac14$, $\tfrac13 \mapsto \tfrac15$, $\tfrac14 \mapsto \tfrac16$, …);
	> - lasciamo fermo ogni altro punto: $f(x) = x$.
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
	>         { "id": "a4", "label": "\\tfrac14" },
	>         { "id": "ad", "label": "\\dots" }
	>       ]
	>     },
	>     {
	>       "id": "B", "label": "(0, 1)", "order": "given",
	>       "elements": [
	>         { "id": "b2", "label": "\\tfrac12" },
	>         { "id": "b3", "label": "\\tfrac13" },
	>         { "id": "b4", "label": "\\tfrac14" },
	>         { "id": "b5", "label": "\\tfrac15" },
	>         { "id": "b6", "label": "\\tfrac16" },
	>         { "id": "bd", "label": "\\dots" }
	>       ]
	>     }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A", "to": "B", "pairs": { "a0": "b2", "a1": "b3", "a2": "b4", "a3": "b5", "a4": "b6", "ad": "bd" } }
	>   ]
	> }
	> ```
	>
	> Ogni punto di $(0, 1)$ viene così colpito esattamente una volta: $\tfrac12$ e $\tfrac13$ ricevono $0$ e $1$, gli altri termini della fila ricevono chi li precedeva di due posti, e tutti gli altri numeri di $(0, 1)$ restano abbinati a se stessi.
	>
	> **Perché non si può disegnare senza staccare la matita.** Nel grafico qui sotto vedi i «buchi» lasciati sulla bisettrice $y = x$ e i pallini rossi dove i punti vengono spostati. Non è colpa di questa costruzione particolare: *nessuna* biiezione da $[0, 1]$ a $(0, 1)$ può essere continua. Infatti una curva tracciata senza staccare la matita da $x = 0$ a $x = 1$ (estremi inclusi) deve per forza avere un punto più alto (massimo) e uno più basso (minimo). Ma i valori in uscita devono riempire esattamente $(0, 1)$, che non ha né un numero più grande né uno più piccolo di tutti: quindi il grafico è costretto a fare dei salti.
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
	>     { "fn": "x", "domain": [0, 1], "color": "red1", "width": 2 },
	>     { "points": [[0, 0], [1, 1], [0.5, 0.5], [0.3333, 0.3333], [0.25, 0.25], [0.2, 0.2]], "radius": 4, "fillColor": "#fff", "strokeColor": "red1", "strokeWidth": 2 },
	>     { "points": [[0, 0.5], [1, 0.3333], [0.5, 0.25], [0.3333, 0.2], [0.25, 0.1667], [0.2, 0.1429]], "radius": 4, "fillColor": "red1" }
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
	[hint: Per leggere $f^{-1}(0)$ sul grafico di $f$, non cercare $x = 0$: cerca il punto della spezzata con ordinata $y = 0$ e leggi la sua ascissa.]
	[sol: $\operatorname{dom} f = [-3, 3]$, $\operatorname{im} f = [-2, 4]$, $f^{-1}(0) = -1$, $f^{-1}(4) = 3$; il grafico di $f^{-1}$ è la spezzata con vertici $(-2, -3)$, $(0, -1)$, $(1, 1)$, $(4, 3)$.]

	> [!SVOLGIMENTO]
	> **Perché il grafico è simmetrico rispetto a $y = x$.** Se un punto $(x, y)$ sta sul grafico di $f$, significa che $f$ manda $x$ in $y$. Allora l'inversa $f^{-1}$ fa il viaggio opposto e manda $y$ in $x$: dunque sul grafico di $f^{-1}$ c'è il punto $(y, x)$. Scambiare tra loro ascissa e ordinata nel piano cartesiano è proprio la simmetria rispetto alla bisettrice $y = x$.
	>
	> **Sulla figura.** Basta scambiare le coordinate dei quattro vertici: $(-3, -2) \mapsto (-2, -3)$, $(-1, 0) \mapsto (0, -1)$, $(1, 1) \mapsto (1, 1)$ (resta fermo perché è sulla bisettrice!) e $(3, 4) \mapsto (4, 3)$.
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
	[hint: In $(g \circ f)(x) = g(f(x))$ la prima a entrare in azione è $f$: anche se alla fine la radice si semplifica con il quadrato, un numero negativo riesce a superare il primo passaggio?]
	[sol: $(f \circ g)(x) = \sqrt{1 - x^2}$ con dominio $[-1, 1]$; $(g \circ f)(x) = 1 - x$ con dominio $[0, +\infty)$. Le due composte sono diverse (non commutativa) e $g \circ f \ne h$ perché hanno domini diversi ($[0, +\infty) \ne \mathbb{R}$).]

3. **[PD+]** Dimostra che la composizione di due funzioni iniettive è iniettiva. Stabilisci poi (dimostrando o con un controesempio) se da «$g \circ f$ iniettiva» segue necessariamente che $g$ è iniettiva.
	[hint: Per dimostrare che $g \circ f$ è iniettiva, parti supponendo che due ingressi $x_1$ e $x_2$ producano la stessa uscita finale $g(f(x_1)) = g(f(x_2))$, e «torna indietro» un passo alla volta.]
	[hint: Per la seconda domanda, chiediti: se $g$ fa collidere due valori che $f$ non produce mai, la composta $g \circ f$ se ne accorge?]
	[sol: Sì alla prima parte; falso alla seconda ($g$ deve essere iniettiva solo sull'immagine di $f$).]

	> [!SVOLGIMENTO]
	> **Prima parte.** Vogliamo verificare che, se $f$ e $g$ sono iniettive, allora anche $g \circ f$ lo è. Usiamo la contronominale: immaginiamo che due ingressi $x_1$ e $x_2$ diano lo stesso risultato finale,
	>
	> $$g\big(f(x_1)\big) = g\big(f(x_2)\big).$$
	>
	> Guardiamo l'ultimo passo: $g$ riceve $f(x_1)$ e $f(x_2)$ e restituisce lo stesso valore. Ma $g$ è iniettiva, quindi non può fare collisioni: per forza $f(x_1) = f(x_2)$. Ora facciamo lo stesso ragionamento sul primo passo: anche $f$ è iniettiva, perciò da $f(x_1) = f(x_2)$ segue subito $x_1 = x_2$. Dunque $g \circ f$ è iniettiva.
	>
	> **Seconda parte (controesempio).** Non serve che $g$ sia iniettiva su tutto il suo dominio: basta che non faccia collisioni sui valori che effettivamente arrivano da $f$. Nel diagramma qui sotto, $f(x) = x$ porta $\lbrace 0, 1, 2 \rbrace$ dentro $\lbrace -1, 0, 1, 2 \rbrace$, e poi $g(y) = y^2$ eleva al quadrato: $g$ *non* è iniettiva (perché $-1$ e $1$ vanno entrambi in $1$), ma $-1$ non viene mai raggiunto da $f$, quindi la composta $g \circ f$ resta comunque iniettiva! (Lo stesso accade con $f\colon [0, +\infty) \to \mathbb{R},\; f(x) = x$ e $g\colon \mathbb{R} \to \mathbb{R},\; g(x) = x^2$.)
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
	> **L'idea intuitiva.** Comporre $g \circ f$ significa applicare prima $f$ (da $A$ a $B$) e poi $g$ (da $B$ a $C$). Per «disfare» tutto e tornare da $C$ ad $A$, devi ripercorrere la strada a ritroso: prima annulli l'ultima operazione applicando $g^{-1}$ (da $C$ a $B$), e poi annulli la prima applicando $f^{-1}$ (da $B$ ad $A$). Ecco perché l'ordine si inverte: prima $g^{-1}$, poi $f^{-1}$, cioè $f^{-1} \circ g^{-1}$.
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
	>     { "id": "finv", "inverse": "f", "color": "blue" }
	>   ]
	> }
	> ```
	>
	> **La verifica formale.** Per dimostrare che $f^{-1} \circ g^{-1}$ è davvero l'inversa di $g \circ f$, basta controllare che, composta con $g \circ f$ in entrambi gli ordini, riporta ogni elemento in se stesso:
	>
	> 1. Partendo da un qualsiasi $x \in A$, applichiamo prima $g \circ f$ e poi $f^{-1} \circ g^{-1}$:
	>    $$(f^{-1} \circ g^{-1})\big((g \circ f)(x)\big) = f^{-1}\Big(g^{-1}\big(g(f(x))\big)\Big) = f^{-1}\big(f(x)\big) = x.$$
	> 2. Partendo da un qualsiasi $z \in C$, facciamo il contrario:
	>    $$(g \circ f)\big((f^{-1} \circ g^{-1})(z)\big) = g\Big(f\big(f^{-1}(g^{-1}(z))\big)\Big) = g\big(g^{-1}(z)\big) = z.$$
	>
	> Poiché l'inversa di una funzione biiettiva è unica, concludiamo che $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$.

5. **[D]** Una funzione $f \colon A \to A$ tale che $f(f(x)) = x$ è detta *involuzione*. Dimostra che una qualsiasi involuzione è biiettiva e coincide con la propria inversa.
	[hint: Per l'iniettività: se $f(x_1) = f(x_2)$, cosa succede applicando ancora $f$ a entrambi i membri?]
	[hint: Per la suriettività: dato un elemento $y \in A$, cerchi un ingresso $x$ tale che $f(x) = y$. Provaci proprio scegliendo $x = f(y)$!]

	> [!SVOLGIMENTO]
	> **Cosa fa un'involuzione, visivamente.** Dire $f(f(x)) = x$ significa che $f$ è come un interruttore: se la premi due volte torni dov'eri. Quindi ogni elemento di $A$ o resta fermo su se stesso (punto fisso), oppure si scambia con un compagno in una coppia a doppio senso — come nel diagramma qui sotto.
	>
	> ```sets
	> {
	>   "sets": [
	>     { "id": "A", "elements": ["1", "2", "3", "4", "5"], "order": "given" }
	>   ],
	>   "maps": [
	>     { "id": "f", "from": "A", "to": "A", "pairs": { "1": "2", "2": "1", "3": "4", "4": "3", "5": "5" } }
	>   ],
	>   "show": ["fixed(f)", "properties(f)"]
	> }
	> ```
	>
	> **La dimostrazione in tre righe.**
	> 1. **È iniettiva:** supponiamo che $f(x_1) = f(x_2)$. Applichiamo $f$ a entrambi i membri: otteniamo $f(f(x_1)) = f(f(x_2))$. Ma per ipotesi $f(f(x)) = x$, quindi subito $x_1 = x_2$.
	> 2. **È suriettiva:** scegliamo un qualsiasi bersaglio $y \in A$. Chi viene mandato in $y$? Proprio $x = f(y) \in A$, perché $f(x) = f(f(y)) = y$. Quindi ogni elemento di $A$ è raggiunto.
	> 3. **Coincide con la propria inversa:** essendo sia iniettiva sia suriettiva, $f$ è biiettiva e quindi ammette inversa $f^{-1}$. Ma poiché $f \circ f$ riporta ogni elemento in se stesso ($f(f(x)) = x$), la funzione che annulla $f$ è proprio $f$ stessa: dunque $f^{-1} = f$.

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
	[hint: Confronta due punti vicini su $X$ e guarda le loro frecce verso $Y$: rimangono nello stesso ordine da sinistra a destra oppure si incrociano?]
	[sol: Su $[0, 2]$ è strettamente crescente: le frecce non si incrociano mai (conservano l'ordine). Su $[-2, 0]$ è strettamente decrescente: le frecce si incrociano tutte a coppie (invertono l'ordine).]

2. **[F]** Scrivi la negazione di «$f$ è strettamente crescente su $I$» e spiega perché $g(x) = \dfrac{1}{x}$ è strettamente decrescente su $(-\infty, 0)$ e su $(0, +\infty)$, ma non sul suo dominio $\mathbb{R} \setminus \lbrace 0 \rbrace$.
	[hint: Per negare «per ogni $x_1 < x_2$ vale $f(x_1) < f(x_2)$», basta che esista *una* coppia $x_1 < x_2$ per cui il valore non cresce (cioè scende oppure resta uguale).]
	[hint: Per $g(x) = \tfrac{1}{x}$, prova a prendere un numero negativo e uno positivo, ad esempio $-1$ e $1$, e confronta i loro reciproci.]
	[sol: Negazione: esistono $x_1, x_2 \in I$ con $x_1 < x_2$ e $f(x_1) \ge f(x_2)$. Su $\mathbb{R} \setminus \lbrace 0 \rbrace$ non è decrescente perché $-1 < 1$, ma $g(-1) = -1 < 1 = g(1)$.]

	> [!SVOLGIMENTO]
	> **Sui due rami separati.** Se prendiamo due numeri con lo *stesso segno* (entrambi positivi, oppure entrambi negativi) con $x_1 < x_2$, il loro prodotto $x_1 x_2$ è positivo. Dividendo entrambi i membri di $x_1 < x_2$ per $x_1 x_2$ il verso della disuguaglianza non cambia:
	>
	> $$\frac{1}{x_2} < \frac{1}{x_1}, \qquad \text{cioè } g(x_1) > g(x_2).$$
	>
	> Quindi su ciascuno dei due intervalli separati la funzione scende sempre.
	>
	> **Perché non vale sull'intero dominio.** La definizione di decrescenza su $\mathbb{R} \setminus \lbrace 0 \rbrace$ vale per *qualunque* coppia $x_1 < x_2$ del dominio, anche scelta su rami diversi. Ma in $x = 0$ il grafico fa un salto da $-\infty$ a $+\infty$: se scegliamo $x_1 = -1$ e $x_2 = 1$, abbiamo $-1 < 1$ e però $g(-1) = -1 < 1 = g(1)$ — la funzione è *salita*, come mostra il segmento tratteggiato in figura.
	>
	> ```matephis
	> {
	>   "aspectRatio": "4:3",
	>   "cssWidth": "380px",
	>   "xlim": [-3.5, 3.5],
	>   "ylim": [-3.5, 3.5],
	>   "data": [
	>     { "fn": "1/x", "color": "red1" },
	>     { "type": "interpolation", "points": [[-1, -1], [1, 1]], "smoothness": 0, "color": "black3", "dash": "5,5", "width": 1.5 },
	>     { "points": [[-1, -1, "(-1, -1)"], [1, 1, "(1, 1)"]], "radius": 4, "fillColor": "black1" }
	>   ]
	> }
	> ```

3. **[PD]** Dimostra che una funzione strettamente monotona $f \colon A \to \mathbb{R}$, con $A \subseteq \mathbb{R}$, è iniettiva. Vale il viceversa? Rispondi con una dimostrazione o con un controesempio definito su tutto $\mathbb{R}$.
	[hint: Se due numeri reali $x_1$ e $x_2$ sono diversi, per forza uno è minore dell'altro: cosa succede allora alle loro immagini?]
	[hint: Per il viceversa, parti dalla retta $y = x$ (che è iniettiva su tutto $\mathbb{R}$) e prova a «guastare» la monotonia scambiando tra loro le uscite di due soli punti.]
	[sol: Il viceversa è falso: ad esempio $f(x) = x$ per $x \ne \pm 1$, con $f(-1) = 1$ e $f(1) = -1$.]

	> [!SVOLGIMENTO]
	> **Strettamente monotona $\Rightarrow$ iniettiva.** Supponiamo che $f$ sia strettamente crescente (se è strettamente decrescente il ragionamento è identico, col verso opposto). Prendiamo due ingressi diversi $x_1 \ne x_2$: essendo numeri reali, uno deve essere più piccolo dell'altro.
	> - Se $x_1 < x_2$, allora $f(x_1) < f(x_2)$.
	> - Se $x_2 < x_1$, allora $f(x_2) < f(x_1)$.
	>
	> In entrambi i casi $f(x_1)$ e $f(x_2)$ sono diversi tra loro: nessuna collisione è possibile, quindi $f$ è iniettiva.
	>
	> **Il viceversa non vale.** Una funzione definita su tutto $\mathbb{R}$ può essere iniettiva senza essere monotona, purché abbia qualche «salto». Prendiamo la bisettrice $y = x$ e scambiamo tra loro i valori in $-1$ e in $1$:
	>
	> $$f(x) = \begin{cases} 1 & \text{se } x = -1 \\ -1 & \text{se } x = 1 \\ x & \text{per tutti gli altri } x \in \mathbb{R} \end{cases}$$
	>
	> Ogni retta orizzontale incontra il grafico una sola volta (quindi $f$ è addirittura biiettiva su $\mathbb{R}$!), ma non è crescente (da $-1$ a $0$ scende da $1$ a $0$) né decrescente (da $-2$ a $-1$ sale da $-2$ a $1$).
	>
	> ```matephis
	> {
	>   "aspectRatio": "1:1",
	>   "cssWidth": "340px",
	>   "xlim": [-2.9, 2.9],
	>   "ylim": [-2.9, 2.9],
	>   "data": [
	>     { "fn": "x", "color": "red1", "width": 2 },
	>     { "points": [[-1, -1], [1, 1]], "radius": 4.5, "fillColor": "#fff", "strokeColor": "red1", "strokeWidth": 2 },
	>     { "points": [[-1, 1], [1, -1]], "radius": 4.5, "fillColor": "red1" }
	>   ]
	> }
	> ```

4. **[F]** Dimostra che la somma di due funzioni crescenti è crescente, e mostra con un controesempio che per il prodotto non vale.
	[hint: Per il prodotto ricorda che moltiplicare due numeri negativi dà un numero positivo: prova a moltiplicare per se stessa la funzione crescente più semplice, $f(x) = x$.]
	[sol: Se $x_1 < x_2$, da $f(x_1) \le f(x_2)$ e $g(x_1) \le g(x_2)$ sommando membro a membro segue $(f + g)(x_1) \le (f + g)(x_2)$. Per il prodotto: $f(x) = x$ e $g(x) = x$ sono crescenti su $\mathbb{R}$, ma $(f \cdot g)(x) = x^2$ decresce su $(-\infty, 0]$.]

5. **[PD]** Spiega come la monotonia di $g \circ f$ dipende da quella di $f$ e di $g$, dimostrando un caso (ad esempio $f$ crescente, $g$ decrescente), e usa questa regola per stabilire la monotonia di $h(x) = \dfrac{1}{(x - 2)^2}$ su $(2, +\infty)$.
	[hint: Pensa alla «regola dei segni»: due funzioni che vanno nello stesso verso (entrambe crescenti o entrambe decrescenti) danno una composta crescente; se vanno in versi opposti danno una composta decrescente.]
	[hint: Scomponi $h(x)$ in una catena di tre operazioni elementari: togli $2$, elevi al quadrato, fai il reciproco. Controlla su quale intervallo positivo cadono i risultati intermedi!]
	[sol: $h$ è strettamente decrescente su $(2, +\infty)$.]

	> [!SVOLGIMENTO]
	> **La regola generale.** Ogni funzione crescente *mantiene* l'ordine degli ingressi, mentre una decrescente lo *inverte*. Quando le mettiamo in serie:
	> - mantenere + mantenere $\to$ mantiene (**crescente**);
	> - invertire + invertire $\to$ due inversioni si annullano, quindi mantiene (**crescente**);
	> - mantenere + invertire (in qualunque ordine) $\to$ inverte (**decrescente**).
	>
	> **Dimostrazione (caso $f$ crescente, $g$ decrescente).** Prendiamo $x_1 < x_2$. Poiché $f$ è crescente, conserva il verso: $f(x_1) \le f(x_2)$. Ora applichiamo $g$ a entrambi i numeri: siccome $g$ è decrescente, il verso si ribalta e otteniamo $g(f(x_1)) \ge g(f(x_2))$, cioè $(g \circ f)(x_1) \ge (g \circ f)(x_2)$. Quindi $g \circ f$ è decrescente (e se $f, g$ sono strettamente monotone, tutte le disuguaglianze restano strette).
	>
	> **Applicazione a $h(x) = \dfrac{1}{(x - 2)^2}$ su $(2, +\infty)$.** Leggiamo la formula dall'interno verso l'esterno in tre passi:
	> 1. $f_1(x) = x - 2$: su $(2, +\infty)$ è **strettamente crescente** e produce valori in $(0, +\infty)$;
	> 2. $f_2(t) = t^2$: su $(0, +\infty)$ è **strettamente crescente** e produce ancora valori in $(0, +\infty)$;
	> 3. $f_3(u) = \dfrac{1}{u}$: su $(0, +\infty)$ è **strettamente decrescente**.
	>
	> Componendo: i primi due passi conservano l'ordine (crescente $\circ$ crescente = crescente) e l'ultimo lo inverte (decrescente $\circ$ crescente = **strettamente decrescente**). Nel dynagraph qui sotto (ristretto a $[2{,}5;\; 4{,}5]$) lo vedi direttamente dalle frecce: non si incrociano nei primi due salti e si incrociano tutte nell'ultimo.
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
	>     { "id": "f2", "label": "t^2", "from": "Y", "to": "Z", "expr": "x^2", "samples": 5, "color": "blue" },
	>     { "id": "f3", "label": "1/u", "from": "Z", "to": "W", "expr": "1/x", "samples": 5, "color": "red" },
	>     { "id": "h", "compose": ["f1", "f2", "f3"] }
	>   ],
	>   "params": { "p": { "min": 2.5, "max": 4.5, "step": 0.1, "val": 3.2, "label": "x" } },
	>   "probe": { "map": "h", "at": "p" }
	> }
	> ```

6. **[F+]** Spiega perché, se $f$ è strettamente crescente, vale $a < b \iff f(a) < f(b)$, dimostrando entrambe le implicazioni. Usa questo fatto per spiegare se e quando è lecito elevare al quadrato entrambi i membri di una disequazione, ad esempio $\sqrt{x + 1} < \sqrt{3 - x}$.
	[hint: L'implicazione $\Rightarrow$ è già la definizione di funzione strettamente crescente. Per $\Leftarrow$ chiediti: se *non* fosse $a < b$ (cioè se fosse $a = b$ oppure $a > b$), che cosa succederebbe a $f(a)$ e $f(b)$?]
	[hint: La funzione $q(t) = t^2$ è strettamente crescente solo per $t \ge 0$: quindi che segno devono avere i due membri di una disequazione prima di poterli elevare al quadrato?]
	[sol: Si può elevare al quadrato in modo equivalente solo se entrambi i membri sono $\ge 0$. Per $\sqrt{x + 1} < \sqrt{3 - x}$ le C.E. sono $-1 \le x \le 3$ e la soluzione è $-1 \le x < 1$.]

	> [!SVOLGIMENTO]
	> **Le due frecce di $a < b \iff f(a) < f(b)$.**
	> - **Andata ($\Rightarrow$):** se $a < b$, allora $f(a) < f(b)$ è letteralmente la definizione di funzione strettamente crescente.
	> - **Ritorno ($\Leftarrow$):** supponiamo di sapere che $f(a) < f(b)$ e vogliamo concludere che $a < b$. Procediamo per esclusione tra i tre casi possibili per due numeri reali:
	>   - se fosse $a = b$, avremmo $f(a) = f(b)$, ma noi sappiamo che $f(a) < f(b)$;
	>   - se fosse $a > b$, per la stretta crescenza avremmo $f(a) > f(b)$, ancora in contrasto con $f(a) < f(b)$.
	>   Resta quindi solo la possibilità $a < b$.
	>
	> **Quando si può elevare al quadrato.** Elevare al quadrato entrambi i membri vuol dire applicare la funzione $q(t) = t^2$. Come si vede dal grafico qui sotto, $q$ è strettamente crescente *solo* sul ramo destro $[0, +\infty)$. Se almeno uno dei due membri è negativo, la disuguaglianza può ribaltarsi: per esempio $-2 < 1$, ma $(-2)^2 = 4 > 1 = 1^2$. Dunque $a < b \iff a^2 < b^2$ vale **solo quando $a \ge 0$ e $b \ge 0$**.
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
	> **Esempio $\sqrt{x + 1} < \sqrt{3 - x}$.** Prima imponiamo le condizioni di esistenza delle radici: $x + 1 \ge 0$ e $3 - x \ge 0$, cioè $-1 \le x \le 3$. Su questo intervallo entrambe le radici esistono e sono per definizione **non negative** ($\ge 0$). Siamo quindi sul ramo crescente di $t^2$, perciò elevare al quadrato produce una disequazione del tutto equivalente:
	>
	> $$x + 1 < 3 - x \quad \Longleftrightarrow \quad 2x < 2 \quad \Longleftrightarrow \quad x < 1.$$
	>
	> Incrociando $x < 1$ con le C.E. $-1 \le x \le 3$, otteniamo la soluzione finale $-1 \le x < 1$.

## Parità e disparità

1. **[F]** Dai le definizioni di funzione pari e dispari (spiegando perché il dominio deve essere simmetrico rispetto a $0$) e fornisci degli esempi. Dimostra che una funzione dispari definita in $0$ vale $0$ in $0$. Stabilisci infine se una funzione pari può essere iniettiva, motivando la risposta.
	[hint: Per dimostrare $f(0) = 0$, sostituisci semplicemente $x = 0$ dentro la condizione di disparità $f(-x) = -f(x)$.]
	[hint: Per una funzione pari, ogni coppia di numeri opposti $x$ e $-x$ (con $x \ne 0$) finisce nello stesso valore: esiste un dominio simmetrico talmente piccolo da non contenere nessun $x \ne 0$?]
	[sol: Per $x = 0$ in $f(-x) = -f(x)$ si ha $f(0) = -f(0) \implies f(0) = 0$. Una funzione pari non è mai iniettiva se il dominio contiene almeno un $x \ne 0$; lo è solo nel caso limite $D = \lbrace 0 \rbrace$ (o $D = \emptyset$).]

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
	[hint: Per rendere un grafico pari lo rifletti rispetto all'asse $y$ ($(x, y) \mapsto (-x, y)$); per renderlo dispari lo simmetrizzi rispetto all'origine ($(x, y) \mapsto (-x, -y)$). Guarda quanto vale $h(0)$!]
	[hint: Nella dimostrazione su $g \circ f$, non basta scrivere $g(f(-x)) = g(f(x))$: ricordati di spiegare anche perché il dominio di $g \circ f$ è simmetrico rispetto a $0$!]
	[sol: $h$ non può essere dispari perché $h(0) = 1 \ne 0$. Pari: per $h$ i nuovi vertici sono $(-3, -1), (-2, 0), (-1, 2)$; per $k$ sono $(-3, -1), (-2, 1), (-1, 2)$. Dispari: per $k$ sono $(-3, 1), (-2, -1), (-1, -2)$.]

	> [!SVOLGIMENTO]
	> **Come completare i grafici.**
	> - **Completamento pari:** ribaltiamo il ramo destro rispetto all'asse $y$, cambiando segno solo alle ascisse: ogni vertice $(x, y)$ si specchia in $(-x, y)$. Funziona sia per $h$ sia per $k$.
	> - **Completamento dispari:** simmetrizziamo rispetto all'origine, cambiando segno a *entrambe* le coordinate: $(x, y) \mapsto (-x, -y)$. Per $k$ funziona senza problemi perché $k(0) = 0$; invece **$h$ non può essere dispari** perché è definita in $0$ con $h(0) = 1 \ne 0$ (una funzione dispari definita in $0$ deve passare dall'origine!).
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
	> **Perché $g \circ f$ è pari se $f$ è pari.** L'idea è semplicissima: $f$ «mangia» il segno meno già al primo passo, quindi $g$ riceve esattamente lo stesso numero sia che partiamo da $x$ sia che partiamo da $-x$. Per dirlo in modo completo all'interrogazione controlliamo due cose:
	> 1. **Dominio simmetrico:** se $x$ sta nel dominio di $g \circ f$, allora $x \in \operatorname{dom} f$ e $f(x) \in \operatorname{dom} g$. Poiché $f$ è pari, anche $-x \in \operatorname{dom} f$ e $f(-x) = f(x) \in \operatorname{dom} g$: quindi anche $-x$ sta nel dominio di $g \circ f$.
	> 2. **Uguaglianza dei valori:** per ogni $x$ del dominio vale $(g \circ f)(-x) = g\big(f(-x)\big) = g\big(f(x)\big) = (g \circ f)(x)$, qualunque sia $g$.

## Trasformazioni dei grafici

1. **[F+]** Spiega qual è la differenza tra le trasformazioni che agiscono sull'OUT e quelle che agiscono sull'IN, illustrandola con le riflessioni $-f(x)$ e $f(-x)$. Spiega poi quali rette restano ferme nelle dilatazioni $a \cdot f(x)$ e $f(bx)$: per la parabola $p(x) = (x - 1)(x - 3)$, è vero che in $p(2x)$ il vertice rimane fermo? Se $f(x)$ rappresenta il volume d'aria inspirato nel tempo, qual è il significato fisico di $a \cdot f(bx)$ e come cambiano la frequenza dei respiri e la pendenza?
	[hint: Nelle dilatazioni resta fermo ciò che vale zero: se moltiplichi le $y$ per $a$, quali punti non si muovono? E se dividi le $x$ per $b$?]
	[hint: Trova le coordinate del vertice della parabola $p(x) = (x - 1)(x - 3)$: sta sull'asse $y$ oppure no?]
	[sol: $a \cdot f(x)$ lascia fermo l'asse $x$, $f(bx)$ l'asse $y$; in $p(2x)$ il vertice *non* rimane fermo (si sposta da $(2, -1)$ a $(1, -1)$, mentre resta fermo $(0, 3)$); per il respiro $a$ scala il volume, $b$ moltiplica la frequenza e la pendenza (flusso d'aria) si moltiplica per $a \cdot b$.]

	> [!SVOLGIMENTO]
	> **OUT vs IN.** Le trasformazioni sull'**OUT** modificano l'uscita $y$ dopo aver calcolato $f$: agiscono in verticale e nel modo «intuitivo» ($-f(x)$ cambia segno alle $y$, ribaltando rispetto all'asse $x$). Quelle sull'**IN** modificano l'ingresso $x$ prima di applicare $f$: agiscono in orizzontale ($f(-x)$ cambia segno alle $x$, ribaltando rispetto all'asse $y$).
	>
	> **Rette ferme e parabola $p(2x)$.** In $a \cdot f(x)$ le $y$ si moltiplicano per $a$, quindi restano fermi i punti con $y = 0$ (**asse $x$**). In $f(bx)$ le ascisse si dividono per $b$, quindi restano fermi i punti con $x = 0$ (**asse $y$**).
	>
	> La parabola $p(x) = (x - 1)(x - 3)$ ha zeri in $1$ e $3$, quindi il vertice è a metà in $x = 2$, cioè in $(2, -1)$. In $p(2x)$ tutte le ascisse si dimezzano: il vertice si sposta in $(1, -1)$ (non sta fermo!), mentre resta inchiodato il punto $(0, 3)$ sull'asse $y$.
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
	> **Significato fisico del respiro $a \cdot f(bx)$.** Moltiplicare l'uscita per $a$ rende il respiro $a$ volte più profondo (volume $\times a$). Moltiplicare il tempo per $b$ fa scorrere il ciclo $b$ volte più velocemente: la **frequenza** dei respiri si moltiplica per $b$ (e la durata di un singolo respiro si divide per $b$). La **pendenza** $\Delta V / \Delta t$ (cioè il flusso d'aria in litri al secondo) ha al numeratore un fattore $a$ e al denominatore un fattore $1/b$, quindi si moltiplica complessivamente per $a \cdot b$.

2. **[PD-]** Spiega perché il grafico di $y = f(x - h)$, con $h > 0$, si ottiene traslando quello di $f$ di $h$ verso destra e non verso sinistra, e perché quello di $y = f(bx)$, con $b > 1$, è una contrazione orizzontale di fattore $b$ e non una dilatazione. Descrivi poi le trasformazioni che portano dal grafico di $f$ a quello di $y = f(2x - 6)$, e spiega perché «comprimere e poi traslare di $6$» è sbagliato.
	[hint: Fatti sempre la domanda chiave: «quale nuova $x$ devo mettere dentro la formula per ritrovare lo stesso valore di uscita che prima ottenevo in $x_0$?»]
	[hint: Raccogli il $2$ dentro la parentesi: $2x - 6 = 2(\dots)$. Se invece parti da $f(2x)$ e trasli a destra di $6$, devi sostituire $x$ con $x - 6$: che espressione esce?]
	[sol: $f(2x - 6) = f\big(2(x - 3)\big)$: si comprime orizzontalmente di fattore $2$ e poi si trasla a destra di $3$ (oppure si trasla a destra di $6$ e poi si comprime di fattore $2$). Comprimere e poi traslare di $6$ produce invece $f\big(2(x - 6)\big) = f(2x - 12)$.]

	> [!SVOLGIMENTO]
	> **Perché le trasformazioni sull'IN sembrano «al contrario».** Prendiamo un punto di riferimento $(x_0, y_0)$ sul grafico di $f$, cioè $f(x_0) = y_0$, e chiediamoci dove ritroviamo la *stessa* altezza $y_0$ sul nuovo grafico:
	> - In $y = f(x - h)$ ($h > 0$), perché dentro le parentesi compaia ancora $x_0$ dobbiamo scegliere $x - h = x_0$, ossia $x = x_0 + h$. Siccome dobbiamo *aggiungere* $h$ per compensare la sottrazione, il punto si sposta a **destra** di $h$.
	> - In $y = f(bx)$ ($b > 1$), perché dentro compaia $x_0$ serve $bx = x_0$, ossia $x = x_0 / b$. Tutte le ascisse si dividono per $b$: il grafico si **comprime** verso l'asse $y$.
	>
	> **Come leggere $y = f(2x - 6)$.** Riscrivendo l'argomento come $2x - 6 = 2(x - 3)$ vediamo subito le due strade corrette:
	> 1. prima comprimi orizzontalmente di fattore $2$ ($f(x) \to f(2x)$), poi trasli a destra di **$3$** ($f(2x) \to f\big(2(x - 3)\big) = f(2x - 6)$);
	> 2. oppure prima trasli a destra di $6$ ($f(x) \to f(x - 6)$), e poi comprimi di fattore $2$ ($f(x - 6) \to f(2x - 6)$: la compressione dimezza anche lo spostamento da $6$ a $3$!).
	>
	> **Perché «comprimere e poi traslare di $6$» è sbagliato.** Se hai già $g(x) = f(2x)$ e trasli a destra di $6$, devi rimpiazzare la $x$ con $x - 6$: ottieni $g(x - 6) = f\big(2(x - 6)\big) = f(2x - 12)$, che sposta il picco in $x = 6$ invece che in $x = 3$, come vedi qui sotto su una semplice funzione «tenda» centrata in $0$.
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
	[hint: Prima di pensare alle traslazioni, confronta le dimensioni della «scatola» (larghezza del dominio e altezza dell'immagine) di $f$ e di $g$: ti danno subito $b$ e $a$.]
	[hint: Trovati $a$ e $b$, segui dove va a finire il primo vertice $(-2, 0)$ (che su $g$ diventa $(0, -1)$) per trovare $h$ e $k$.]
	[sol: $a = 2$, $b = 2$, $h = 1$, $k = -1$, cioè $g(x) = 2\,f\big(2(x - 1)\big) - 1$; sul primo tratto $m_f = 1$ e $m_g = 4 = a \cdot b \cdot m_f$.]

	> [!SVOLGIMENTO]
	> **1. Prima le dilatazioni ($b$ e $a$), guardando la «scatola» dei due grafici.**
	> - **In orizzontale:** $f$ va da $x = -2$ a $x = 4$ (larghezza $6$), mentre $g$ va da $x = 0$ a $x = 3$ (larghezza $3$). La forma non è capovolta destra-sinistra (il picco resta il secondo vertice) e la larghezza si è dimezzata: dunque $b = \tfrac{6}{3} = 2$.
	> - **In verticale:** $f$ va da $y = 0$ a $y = 2$ (altezza $2$), mentre $g$ va da $y = -1$ a $y = 3$ (altezza $4$). Il picco punta ancora verso l'alto (nessun ribaltamento) e l'altezza è raddoppiata: dunque $a = \tfrac{4}{2} = 2$.
	>
	> **2. Poi le traslazioni ($h$ e $k$), seguendo un vertice.** Dopo le sole dilatazioni $2\,f(2x)$ (curva grigia qui sotto), il primo vertice $(-2, 0)$ si è spostato in $(-1, 0)$ (ascissa dimezzata, ordinata raddoppiata). Per portarlo nella posizione finale $(0, -1)$ di $g$, dobbiamo traslarlo di $1$ a destra ($h = 1$) e di $1$ in basso ($k = -1$).
	>
	> Otteniamo quindi $g(x) = 2\,f\big(2(x - 1)\big) - 1$. Controllando gli altri vertici — per esempio il picco $(0, 2) \mapsto (0/2 + 1,\; 2 \cdot 2 - 1) = (1, 3)$ — torna tutto!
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
	> **3. Verifica della pendenza sul primo tratto.**
	> - Su $f$, da $(-2, 0)$ a $(0, 2)$: $m_f = \dfrac{2 - 0}{0 - (-2)} = 1$.
	> - Su $g$, da $(0, -1)$ a $(1, 3)$: $m_g = \dfrac{3 - (-1)}{1 - 0} = 4$.
	>
	> Le traslazioni non cambiano l'inclinazione, mentre la dilatazione verticale raddoppia il dislivello ($\times 2$) e la contrazione orizzontale dimezza lo spazio in cui avviene ($\div \tfrac12$, cioè ancora $\times 2$): infatti $m_g = a \cdot b \cdot m_f = 2 \cdot 2 \cdot 1 = 4$.
