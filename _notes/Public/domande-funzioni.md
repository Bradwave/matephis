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

2. **[EE/F]** Definisci algebricamente la funzione che associa a ogni punto del piano cartesiano la propria distanza dall'origine, specificandone dominio e codominio. Determina l'immagine della funzione. Spiega se si tratta di una funzione iniettiva e/o suriettiva. È possibile realizzare un grafico cartesiano di tale funzione? Se sì, come? Se no, perché?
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
5. **[AD]** Dimostra che un numero reale $k$ appartiene all'immagine di una funzione del tipo $f \colon D \to \mathbb{R}$ se e solo se l'equazione $f(x) = k$ ha almeno una soluzione in $D$, e interpreta graficamente questo criterio. Applicalo per determinare l'immagine di $g(x) = \dfrac{x}{x^2 + 1}$.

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
	    { "id": "g", "from": "B", "to": "C", "pairs": { "a": "x", "b": "y", "c": "y", "d": "z" }, "color": "blue" }
	  ]
	}
	```
2. **[EE]** Spiega perché ogni funzione può essere resa suriettiva. Mostra per quale opportuna scelta di dominio e codominio la legge $x \mapsto x^2 - 1$ è invertibile e determina l'inversa.
3. **[AD-]** Dimostra che una funzione tra due insiemi finiti con la stessa cardinalità è iniettiva se e solo se è suriettiva. Mostra poi che per gli insiemi infiniti questa proprietà non è più valida.
4. **[AD+]** Costruisci una biiezione tra $[0, 1]$ e $(0, 1)$, e spiega intuitivamente perché il suo grafico non può essere disegnato senza staccare la matita dal foglio.

## Inversa e composizione

1. **[EE/F]** Dai la definizione di funzione inversa $f^{-1} \colon B \to A$. Spiega come si può ricavare il grafico cartesiano di $f^{-1}$ e giustifica la simmetria del grafico di $f^{-1}$ rispetto alla bisettrice $y = x$. A partire dalla funzione $f$ in figura, determina dominio, immagine, $f^{-1}(0)$, $f^{-1}(4)$ e il grafico di $f^{-1}$.
	```matephis
	{
	  "aspectRatio": "1:1",
	  "xlim": [-3.9, 4.4],
	  "ylim": [-3.9, 4.4],
	  "data": [
	    { "type": "interpolation", "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "smoothness": 0, "color": "red1" },
	    { "points": [[-3, -2], [-1, 0], [1, 1], [3, 4]], "radius": 4, "fillColor": "red1" },
	    { "fn": "x", "color": "black4", "dash": "5,5", "width": 1.5 }
	  ]
	}
	```
2. **[EE/F]** Dai la definizione di funzione composta $g \circ f$ e spiega come si determina il suo dominio. Con $f(x) = \sqrt{x}$ e $g(x) = 1 - x^2$, determina espressione e dominio di $f \circ g$ e di $g \circ f$ (mostrando che la composizione non è commutativa) e spiega perché $g \circ f$ non coincide con $h : \mathbb{R} \to \mathbb{R} : x \mapsto 1 - x$.
3. **[PD+]** Dimostra che la composizione di due funzioni iniettive è iniettiva. Stabilisci poi (dimostrando o con un controesempio) se da «$g \circ f$ iniettiva» segue necessariamente che $g$ è iniettiva.
4. **[AD-]** Dimostra che, se $f \colon A \to B$ e $g \colon B \to C$ sono biiettive, vale $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$.
5. **[D]** Una funzione $f \colon A \to A$ tale che $f(f(x)) = x$ è detta *involuzione*. Dimostra che una qualsiasi involuzione è biiettiva e coincide con la propria inversa.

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
2. **[F]** Scrivi la negazione di «$f$ è strettamente crescente su $I$» e spiega perché $g(x) = \dfrac{1}{x}$ è strettamente decrescente su $(-\infty, 0)$ e su $(0, +\infty)$, ma non sul suo dominio $\mathbb{R} \setminus \lbrace 0 \rbrace$.
3. **[PD]** Dimostra che una funzione strettamente monotona $f \colon A \to \mathbb{R}$, con $A \subseteq \mathbb{R}$, è iniettiva. Vale il viceversa? Rispondi con una dimostrazione o con un controesempio definito su tutto $\mathbb{R}$.
4. **[F]** Dimostra che la somma di due funzioni crescenti è crescente, e mostra con un controesempio che per il prodotto non vale.
5. **[PD]** Spiega come la monotonia di $g \circ f$ dipende da quella di $f$ e di $g$, dimostrando un caso (ad esempio $f$ crescente, $g$ decrescente), e usa questa regola per stabilire la monotonia di $h(x) = \dfrac{1}{(x - 2)^2}$ su $(2, +\infty)$.
6. **[F+]** Spiega perché, se $f$ è strettamente crescente, vale $a < b \iff f(a) < f(b)$, dimostrando entrambe le implicazioni. Usa questo fatto per spiegare se e quando è lecito elevare al quadrato entrambi i membri di una disequazione, ad esempio $\sqrt{x + 1} < \sqrt{3 - x}$.

## Parità e disparità

1. **[F]** Dai le definizioni di funzione pari e dispari (spiegando perché il dominio deve essere simmetrico rispetto a $0$) e fornisci degli esempi. Dimostra che una funzione dispari definita in $0$ vale $0$ in $0$. Stabilisci infine se una funzione pari può essere iniettiva, motivando la risposta.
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

## Trasformazioni dei grafici

1. **[F+]** Spiega qual è la differenza tra le trasformazioni che agiscono sull'OUT e quelle che agiscono sull'IN, illustrandola con le riflessioni $-f(x)$ e $f(-x)$. Spiega poi quali rette restano ferme nelle dilatazioni $a \cdot f(x)$ e $f(bx)$: per la parabola $p(x) = (x - 1)(x - 3)$, è vero che in $p(2x)$ il vertice rimane fermo? Se $f(x)$ rappresenta il volume d'aria inspirato nel tempo, qual è il significato fisico di $a \cdot f(bx)$ e come cambiano la frequenza dei respiri e la pendenza?
2. **[PD-]** Spiega perché il grafico di $y = f(x - h)$, con $h > 0$, si ottiene traslando quello di $f$ di $h$ verso destra e non verso sinistra, e perché quello di $y = f(bx)$, con $b > 1$, è una contrazione orizzontale di fattore $b$ e non una dilatazione. Descrivi poi le trasformazioni che portano dal grafico di $f$ a quello di $y = f(2x - 6)$, e spiega perché «comprimere e poi traslare di $6$» è sbagliato.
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
