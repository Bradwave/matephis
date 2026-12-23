---
title: Esercizi di cinematica in una dimensione
feed: show
plot: true
physics: true
tags:
  - esercizi
  - cinematica
---
Una raccolta di quesiti, quiz e problemi sul moto in una dimensione: sistemi di riferimento, diagrammi del moto, grafici posizione-tempo, velocità-tempo e accelerazione-tempo, moto rettilineo uniforme e uniformemente accelerato, piano inclinato, caduta libera, lancio verticale e moti di più corpi. La teoria essenziale è nella pagina [[Ripasso essenziale di cinematica]].

Molti esercizi sono tradotti o adattati da *College Physics: Explore and Apply* di E. Etkina, G. Planinsic e A. Van Heuvelen (2ª ed., Pearson), capitolo 2: il riferimento è indicato tra parentesi, per esempio (Etkina, 2.75) per il problema 75 del capitolo 2. Altri sono ispirati al *Test of Understanding Graphs in Kinematics* di R. Beichner, alle ricerche di L. McDermott e collaboratori sull'interpretazione dei grafici e alle Olimpiadi della Fisica; altri ancora sono inventati dal sottoscritto. Alcuni esercizi contengono una simulazione interattiva: in quelli di previsione, rispondi prima e solo dopo avvia il tempo.

Cosa significano E, F, ecc.? Consulta la [[scala di difficoltà degli esercizi]].

Dove non diversamente indicato, assumi $g = 9{,}81 \text{ m/s}^2$, trascura la resistenza dell'aria e considera la velocità del suono nell'aria pari a $340 \text{ m/s}$.

> [!DETAILS] Prima di cominciare: muovi la mano!
>
> Molti esercizi chiedono di **riprodurre un moto con la mano** (o con la sfera dell'applicazione *Motus*). Fallo davvero: muovi la mano lungo un righello appoggiato sul banco, scegli dove mettere l'origine e il verso positivo, e prova a «sentire» quando la mano va più veloce, quando rallenta, quando si ferma, quando torna indietro. Solo dopo traccia il diagramma del moto e i grafici.

## Quesiti

1. **[E]** Un'auto è ferma al semaforo, $30 \text{ m}$ dopo l'ingresso di un parcheggio e $20 \text{ m}$ prima di un'edicola, lungo una strada rettilinea. Descrivi la posizione dell'auto in due sistemi di riferimento diversi, con origine nell'ingresso del parcheggio e con origine nell'edicola. Quando il semaforo diventa verde, l'auto percorre $50 \text{ m}$: la posizione finale e lo spostamento dipendono dal sistema di riferimento scelto?
	[sol: Con asse orientato dal parcheggio all'edicola: nel primo riferimento $s_0 = +30 \text{ m}$ e $s = +80 \text{ m}$; nel secondo $s_0 = -20 \text{ m}$ e $s = +30 \text{ m}$. La posizione dipende dal riferimento, lo spostamento $\Delta s = +50 \text{ m}$ (a parità di verso positivo) no.]
2. **[E]** Esci dalla tua camera, percorri il corridoio rettilineo per $8 \text{ m}$ fino alla cucina, poi torni indietro di $3 \text{ m}$ per riprendere il telefono dimenticato. Rappresenta i vettori posizione e il vettore spostamento. Quanto valgono lo spostamento e la distanza percorsa? Quale delle due grandezze serve per calcolare la velocità media?
	[sol: Spostamento $\Delta s = +5 \text{ m}$ (verso la cucina), distanza percorsa $11 \text{ m}$. Per la velocità media serve lo spostamento.]
3. **[E]** Il bradipo tridattilo, uno dei mammiferi più lenti, si muove sui rami a circa $0{,}15 \text{ m/s}$. Spiega a parole che cosa significa questo valore, facendo riferimento allo spazio percorso in un secondo. Quanto tempo impiega a percorrere un ramo lungo $3{,}0 \text{ m}$? E un tratto di $1 \text{ km}$ nella foresta?
	[sol: Ogni secondo percorre $0{,}15 \text{ m}$ ($15 \text{ cm}$). Per $3{,}0 \text{ m}$ impiega $20 \text{ s}$; per $1 \text{ km}$ circa $6{,}7 \times 10^3 \text{ s}$ (quasi $1\text{ h } 51\text{ min}$).]
4. **[E]** Il moto di un carrello è descritto dall'equazione $s = 3{,}0 - 0{,}50\,t$ (unità del SI). Spiega il significato dei due numeri che compaiono nell'equazione. Descrivi il moto a parole, riproducilo con la mano lungo un righello e rappresentane il grafico posizione-tempo. In quale istante il carrello passa per l'origine?
	[sol: $s_0 = +3{,}0 \text{ m}$ è la posizione iniziale; $v = -0{,}50 \text{ m/s}$ è la velocità costante nel verso negativo. Passa per l'origine a $t = 6{,}0 \text{ s}$.]
5. **[EE]** Un'auto ha un'accelerazione di $-4{,}0 \text{ m/s}^2$. Spiega a parole che cosa significa. L'auto sta necessariamente rallentando? Fai un esempio in cui rallenta e uno in cui aumenta la propria velocità (in modulo), rappresentando in ciascun caso il diagramma del moto con i vettori velocità e accelerazione.
	[sol: Ogni secondo la velocità diminuisce di $4{,}0 \text{ m/s}$. Non sta necessariamente rallentando: rallenta se $v > 0$ (es. da $+20$ a $+16 \text{ m/s}$), mentre aumenta in modulo se $v \le 0$ (es. da $-5$ a $-9 \text{ m/s}$, in retromarcia o verso ovest).]
6. **[EE]** Spiega a parole il significato di ciascun termine dell'equazione $s = s_0 + v_0 t + \frac12 a t^2$ e la sua interpretazione geometrica nel grafico velocità-tempo. Perché, se l'accelerazione è costante, lo spostamento si può calcolare anche come $\frac{v_0 + v}{2}\,t$?
	[sol: $s_0$ è la posizione iniziale; $v_0 t$ è lo spostamento a velocità costante (rettangolo sotto $v$-$t$); $\frac12 a t^2$ è lo spostamento aggiuntivo dovuto alla variazione di velocità (triangolo di base $t$ e altezza $at$). Insieme formano un trapezio di basi $v_0$ e $v$, la cui area è $\frac{v_0 + v}{2}\,t$.]
7. **[EE]** Con la mano realizza il seguente moto: partendo da ferma, la mano si allontana da te aumentando la velocità in modo uniforme, poi prosegue a velocità costante, infine rallenta in modo uniforme fino a fermarsi. Rappresenta il diagramma del moto (posizioni a intervalli di tempo uguali, con i vettori velocità e accelerazione) e i grafici posizione-tempo, velocità-tempo e accelerazione-tempo, uno sotto l'altro, con la stessa scala dei tempi.
	[sol: Nel grafico $v$-$t$ è un trapezio sopra l'asse dei tempi; in $a$-$t$ tre tratti orizzontali ($a > 0$, $a = 0$, $a < 0$); in $s$-$t$ parabola con concavità in alto, poi retta, poi parabola con concavità in basso fino a tangente orizzontale.]
8. **[EE/F]** Un corpo può avere velocità nulla e accelerazione diversa da zero? E velocità diversa da zero e accelerazione nulla? Per ciascun caso fai un esempio e rappresenta un grafico velocità-tempo in cui la situazione si verifica.
	[sol: Sì in entrambi i casi: una palla nel punto più alto di un lancio verticale ha $v = 0$ e $a = -g$ (il grafico $v$-$t$ attraversa l'asse con pendenza non nulla); un'auto in rettilineo a velocità costante ha $v \neq 0$ e $a = 0$ (retta orizzontale in $v$-$t$).]
9. **[F]** Una ciclista percorre i primi $10 \text{ km}$ di un tragitto rettilineo alla velocità costante di $30 \text{ km/h}$ e i successivi $10 \text{ km}$ a $90 \text{ km/h}$ (in discesa). La sua velocità media è $60 \text{ km/h}$? Rispondi calcolando, e poi spiega il risultato rappresentando il grafico velocità-tempo: in quale dei due tratti la ciclista trascorre più tempo?
	[hint: Calcola prima il tempo impiegato in ciascuno dei due tratti di $10 \text{ km}$, non fare la media aritmetica delle due velocità.]
	[sol: No, la velocità media è $45 \text{ km/h}$: nel primo tratto trascorre $20 \text{ min}$, tre volte più tempo che nel secondo ($6{,}7 \text{ min}$).]

	> [!SVOLGIMENTO]
	> 1. *Tempi nei due tratti.* Primo tratto: $\Delta t_1 = \dfrac{10 \text{ km}}{30 \text{ km/h}} = \dfrac{1}{3} \text{ h} = 20 \text{ min}$. Secondo tratto: $\Delta t_2 = \dfrac{10 \text{ km}}{90 \text{ km/h}} = \dfrac{1}{9} \text{ h} \approx 6{,}7 \text{ min}$.
	> 2. *Velocità media.* Il tempo totale è $\Delta t = \frac{1}{3} + \frac{1}{9} = \frac{4}{9} \text{ h}$, quindi
	>    $$v_m = \frac{20 \text{ km}}{\tfrac{4}{9} \text{ h}} = 45 \text{ km/h} \, .$$
	> 3. *Lettura sul grafico $v$-$t$.* I due rettangoli hanno la stessa area ($10 \text{ km}$), ma il rettangolo più basso ($30 \text{ km/h}$) è tre volte più largo di quello alto ($90 \text{ km/h}$). Poiché la ciclista passa il $75\%$ del tempo a $30 \text{ km/h}$, la media è spostata verso la velocità più bassa.
10. **[F]** Nell'applicazione *Motus* un compagno ti sfida a realizzare un grafico posizione-tempo che contiene un segmento verticale, e poi un grafico velocità-tempo che contiene un segmento verticale. Che cosa rappresenterebbero, fisicamente, i due segmenti? Quale delle due sfide è impossibile anche in linea di principio e quale è «quasi» realizzabile? Fai un esempio di un moto reale che si avvicina al secondo grafico.
	[sol: Un segmento verticale in $s$-$t$ indicherebbe uno spostamento finito in tempo nullo (velocità infinita, impossibile). Un segmento verticale in $v$-$t$ indicherebbe una variazione di velocità in tempo nullo (accelerazione infinita), ma un urto molto breve (come una pallina che rimbalza su un pavimento duro) ci si avvicina moltissimo.]
11. **[F]** Galileo osservò che una sfera che rotola da ferma lungo un piano inclinato percorre, in intervalli di tempo uguali e successivi, spazi che stanno tra loro come i numeri dispari $1 : 3 : 5 : 7 : \dots$ Spiega questo risultato suddividendo in parti uguali l'area sotto il grafico velocità-tempo.
	[hint: Nel grafico $v$-$t$ di un moto che parte da fermo con accelerazione costante la curva è una retta per l'origine. Traccia linee verticali a $t = \Delta t, 2\Delta t, 3\Delta t, \dots$ e conta quanti triangolini uguali al primo stanno in ogni striscia.]
	[sol: Dividendo la base in intervalli uguali $\Delta t$, le strisce sotto la retta $v = at$ contengono rispettivamente $1, 3, 5, 7, \dots$ triangolini congruenti di area $\frac12 a \Delta t^2$.]

	> [!SVOLGIMENTO]
	> Nel grafico $v$-$t$, tra $0$ e $\Delta t$ l'area è un triangolo rettangolo di area $A_1 = \frac12 a \Delta t^2$. Tra $0$ e $n\Delta t$ l'area totale è un triangolo simile di lato $n$ volte maggiore, quindi di area $n^2 A_1$. La striscia tra $(n-1)\Delta t$ e $n\Delta t$ ha pertanto area
	> $$\Delta s_n = \big(n^2 - (n - 1)^2\big) A_1 = (2n - 1)\,A_1$$
	> cioè $1, 3, 5, 7, \dots$ volte l'area del primo triangolino.
	> ```matephis
	> {
	>   "aspectRatio": "2:1",
	>   "xlim": [-0.3, 4.4],
	>   "ylim": [-0.4, 4.5],
	>   "xStep": 1,
	>   "yStep": 1,
	>   "axisLabels": ["$t / \\Delta t$", "$v / (a\\Delta t)$"],
	>   "data": [
	>     { "fn": "x", "domain": [0, 1], "color": "red1", "fill": { "color": "red1", "opacity": 0.25 } },
	>     { "fn": "x", "domain": [1, 2], "color": "red1", "fill": { "color": "blue", "opacity": 0.18 } },
	>     { "fn": "x", "domain": [2, 3], "color": "red1", "fill": { "color": "red1", "opacity": 0.25 } },
	>     { "fn": "x", "domain": [3, 4], "color": "red1", "fill": { "color": "blue", "opacity": 0.18 } },
	>     { "series": [[1, 0], [1, 1]], "color": "black4", "width": 1.2 },
	>     { "series": [[2, 0], [2, 2]], "color": "black4", "width": 1.2 },
	>     { "series": [[3, 0], [3, 3]], "color": "black4", "width": 1.2 },
	>     { "series": [[4, 0], [4, 4]], "color": "black4", "width": 1.2 },
	>     { "points": [[0.65, 0.28, "1"], [1.5, 0.65, "3"], [2.5, 1.15, "5"], [3.5, 1.65, "7"]], "radius": 0 }
	>   ]
	> }
	> ```
12. **[PD]** Lanci una pallina verticalmente verso l'alto davanti a una finestra. Confronta la velocità della pallina quando passa davanti al bordo inferiore della finestra in salita e in discesa, e il tempo impiegato ad attraversare la finestra in salita e in discesa. Giustifica le risposte con il grafico velocità-tempo.
	[hint: Nel grafico $v$-$t$ la retta ha pendenza costante $-g$ ed è simmetrica rispetto all'istante $t_{\text{apice}}$ in cui $v = 0$. Gli spostamenti in salita e in discesa davanti alla finestra sono due trapezi di area uguale e opposta.]
	[sol: La velocità ha lo stesso modulo e verso opposto ($v_{\text{discesa}} = -v_{\text{salita}}$); i tempi di attraversamento della finestra in salita e in discesa sono uguali.]

	> [!SVOLGIMENTO]
	> Nel grafico $v$-$t$ la retta $v(t) = v_0 - gt$ incrocia l'asse dei tempi all'istante $t_{\text{apice}}$ con pendenza costante $-g$. Per simmetria rispetto al punto $(t_{\text{apice}}, 0)$, a uno stesso dislivello $\Delta y$ percorso salendo verso l'apice e scendendo dall'apice corrispondono triangoli congruenti di area uguale e opposta: dunque a ogni quota la velocità in discesa è esattamente l'opposto di quella in salita. Di conseguenza anche i due trapezi che rappresentano l'altezza della finestra in salita e in discesa sono congruenti, quindi hanno la stessa base (lo stesso intervallo di tempo).
13. **[PD]** Dal tetto di un edificio lasci cadere una pallina e, nello stesso istante, una tua amica lancia una seconda pallina verso il basso con velocità $v_0$. Come varia nel tempo la distanza tra le due palline durante la caduta? E come varia la differenza tra le loro velocità? Ragiona sui grafici velocità-tempo delle due palline.
	[hint: Traccia sullo stesso grafico $v$-$t$ (con asse orientato verso il basso) le due rette: hanno la stessa pendenza $g$! Cosa rappresenta l'area compresa tra le due rette?]
	[sol: La differenza tra le velocità resta costante e pari a $v_0$; la distanza tra le palline aumenta linearmente nel tempo come $d(t) = v_0 t$.]

	> [!SVOLGIMENTO]
	> Orientando l'asse verso il basso, le due velocità sono $v_1(t) = gt$ e $v_2(t) = v_0 + gt$. Nel grafico $v$-$t$ sono due rette parallele (stessa pendenza $g$) separate verticalmente da una distanza costante $\Delta v = v_2(t) - v_1(t) = v_0$. La distanza tra le palline all'istante $t$ è la differenza tra le aree sotto le due rette, cioè l'area del rettangolo di altezza $v_0$ e base $t$: $d(t) = v_0 t$, che cresce in modo uniforme nel tempo.
14. **[AD]** Una mongolfiera sale a velocità costante di $3{,}0 \text{ m/s}$. Un passeggero lascia andare un sacchetto di sabbia. Subito dopo il rilascio, il sacchetto sale, scende o rimane fermo rispetto al suolo? Rappresenta il grafico velocità-tempo del sacchetto e quello della mongolfiera nello stesso piano. Dopo quanto tempo il sacchetto si trova di nuovo all'altezza a cui è stato rilasciato? A quale distanza dalla mongolfiera? Prima di avviare la simulazione qui sotto, formula la tua previsione.
	```physics
	{
	  "frames": { "suolo": null, "mongolfiera": { "of": "M", "label": "mongolfiera" } },
	  "views": [
	    { "id": "suolo", "frame": "suolo", "title": "Visto dal suolo", "xlim": [0, 5], "ylim": [0, 8.2], "aspectRatio": "4:3" },
	    { "id": "mongolfiera", "frame": "mongolfiera", "title": "Visto dalla mongolfiera", "xlim": [0, 5], "ylim": [-2.2, 6.0], "aspectRatio": "4:3" }
	  ],
	  "time": { "max": 1.1 },
	  "objects": [
	    { "type": "ground", "from": [-5, 0.3], "to": [10, 0.3], "views": ["suolo"] },
	    { "type": "path", "points": [[-5, 0.3], [10, 0.3]], "color": "black4", "views": ["mongolfiera"] },
	    { "id": "M", "type": "block", "at": [2.0, "4.2 + 3*t"], "size": [1.1, 0.9], "color": "blue", "label": "M" },
	    { "id": "S", "type": "ball", "at": [3.0, "4.2 + 3*t - g*t^2/2"], "radius": 0.34, "color": "red1", "label": "S" },
	    { "type": "velocity", "on": "S", "label": "\\vec v_S", "labelOffset": [16, 0], "color": "red1" },
	    { "type": "path", "points": [[0.2, 4.2], [4.8, 4.2]], "dash": "4 4", "color": "gray", "views": ["suolo"] }
	  ],
	  "readouts": [
	    "t",
	    { "label": "Δy sacchetto (suolo)", "value": "3*t - g*t^2/2", "unit": "m", "digits": 2 },
	    { "label": "distanza da M", "value": "g*t^2/2", "unit": "m", "digits": 2 }
	  ],
	  "graphs": [
	    {
	      "y": ["3", "3 - g*t"],
	      "legend": ["mongolfiera", "sacchetto"],
	      "label": "Velocità rispetto al suolo",
	      "axisLabels": ["t (s)", "v (m/s)"],
	      "colors": ["blue", "red1"],
	      "aspectRatio": "3.2",
	      "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" },
	      "position": "below"
	    }
	  ]
	}
	```
	[hint: Nell'istante del rilascio il sacchetto possiede la stessa velocità della mongolfiera ($v_0 = +3{,}0 \text{ m/s}$).]
	[hint: Nel riferimento della mongolfiera il sacchetto parte da fermo e cade con accelerazione $-g$: così la distanza dalla mongolfiera è immediata!]
	[sol: Rispetto al suolo, subito dopo il rilascio il sacchetto **sale** (con $v_0 = +3{,}0 \text{ m/s}$) rallentando fino a $v = 0$ a $t \approx 0{,}31 \text{ s}$, poi scende. Torna alla quota di rilascio dopo $t = \frac{2 v_0}{g} \approx 0{,}61 \text{ s}$, quando si trova a circa $1{,}8 \text{ m}$ sotto la mongolfiera.]

	> [!SVOLGIMENTO]
	> 1. *Subito dopo il rilascio.* Il sacchetto conserva la velocità iniziale della mongolfiera, $v_0 = +3{,}0 \text{ m/s}$: rispetto al suolo compie quindi un lancio verticale verso l'alto, raggiungendo il punto più alto dopo $t_{\text{apice}} = \frac{v_0}{g} \approx 0{,}31 \text{ s}$ (circa $0{,}46 \text{ m}$ sopra il punto di rilascio).
	> 2. *Ritorno alla quota di rilascio.* Per simmetria (o imponendo $y_S(t) = v_0 t - \frac12 g t^2 = 0$), il sacchetto ripassa alla quota iniziale a
	>    $$t = \frac{2 v_0}{g} = \frac{6{,}0}{9{,}81} \approx 0{,}61 \text{ s} \, .$$
	> 3. *Distanza dalla mongolfiera.* In quell'istante la mongolfiera è salita di $v_0 t = 3{,}0 \cdot 0{,}61 \approx 1{,}84 \text{ m}$ (che coincide con $\frac12 g t^2$, cioè lo spazio di caduta libera del sacchetto visto dalla mongolfiera!).
15. **[EE/F]** Il diagramma del moto in figura mostra le posizioni di due automobili lungo una strada rettilinea, fotografate ogni secondo da $t = 0$ a $t = 5 \text{ s}$. **(a)** Indica in quali istanti (o in quale intervallo di tempo) le due auto hanno la stessa velocità. **(b)** Indica in quali istanti hanno la stessa posizione. (Etkina, 2.68)
	```physics
	{
	  "xlim": [0, 10.6],
	  "ylim": [0, 3.0],
	  "aspectRatio": "5:1",
	  "objects": [
	    { "type": "path", "points": [[0.2, 1.5], [10.4, 1.5]], "arrow": true },
	    { "type": "label", "at": [10.3, 1.15], "text": "$x$" },
	    { "type": "label", "at": [0.7, 2.65], "text": "Auto 1", "color": "red1" },
	    { "type": "label", "at": [0.7, 0.35], "text": "Auto 2", "color": "blue" },
	    { "id": "A1", "type": "particle", "at": ["1.5 + 0.40*t + 0.25*t^2", 2.05], "radius": 4, "color": "red1", "hidden": true },
	    { "id": "A2", "type": "particle", "at": ["0.5 + 1.65*t", 0.95], "radius": 4, "color": "blue", "hidden": true },
	    { "type": "ghosts", "of": "A1", "every": 1, "from": 0, "to": 5, "opacity": 1, "labels": ["0", "1", "2", "3", "4", "5"] },
	    { "type": "ghosts", "of": "A2", "every": 1, "from": 0, "to": 5, "opacity": 1, "labels": ["0", "1", "2", "3", "4", "5"] }
	  ]
	}
	```
	[hint: L'auto 2 si muove a velocità costante (pallini equidistanti); l'auto 1 accelera. Confronta la lunghezza degli spostamenti in ogni intervallo di $1 \text{ s}$: dove gli intervalli hanno la stessa ampiezza?]
	[sol: (a) Hanno la stessa velocità tra $t = 2 \text{ s}$ e $t = 3 \text{ s}$ (esattamente a $t = 2{,}5 \text{ s}$, perché in quell'intervallo di $1 \text{ s}$ percorrono la stessa distanza); (b) hanno la stessa posizione a $t = 1 \text{ s}$ e a $t = 4 \text{ s}$.]

	> [!SVOLGIMENTO]
	> 1. *Stessa posizione.* I pallini corrispondenti allo stesso istante sono allineati verticalmente a $t = 1 \text{ s}$ (l'auto 2 raggiunge e supera l'auto 1) e a $t = 4 \text{ s}$ (l'auto 1, che accelera, raggiunge e supera l'auto 2).
	> 2. *Stessa velocità.* Attenzione all'errore più frequente: avere la stessa posizione **non** significa avere la stessa velocità! L'auto 2 percorre sempre lo stesso tratto in ogni secondo; l'auto 1 percorre un tratto più corto di quello dell'auto 2 tra $1$ e $2 \text{ s}$, un tratto **uguale** tra $2$ e $3 \text{ s}$ e un tratto più lungo tra $3$ e $4 \text{ s}$. Poiché l'auto 1 accelera uniformemente, la sua velocità media nell'intervallo $[2, 3]\text{ s}$ coincide con la velocità istantanea all'istante centrale $t = 2{,}5 \text{ s}$: è lì che le due auto hanno la stessa velocità.
16. **[F]** In auto percorri $2{,}0 \text{ m}$ durante il primo secondo, $4{,}0 \text{ m}$ durante il secondo, $6{,}0 \text{ m}$ durante il terzo, e così via. Il moto è uniformemente accelerato? Spiega. (Etkina, 2.55)
	[hint: Non farti ingannare dal rapporto $1 : 3 : 5$ di Galileo, che vale solo se il corpo parte da fermo! Controlla invece di quanto aumenta lo spazio percorso da un secondo al successivo.]
	[sol: Sì! È un moto uniformemente accelerato con $a = 2{,}0 \text{ m/s}^2$ e velocità iniziale non nulla $v_0 = 1{,}0 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> Le velocità medie nei secondi successivi sono $2{,}0 \text{ m/s}$, $4{,}0 \text{ m/s}$, $6{,}0 \text{ m/s}$, $\dots$: ciascuna aumenta costantemente di $2{,}0 \text{ m/s}$ ogni secondo, quindi l'accelerazione è costante e vale $a = 2{,}0 \text{ m/s}^2$. In un moto uniformemente accelerato la velocità media in un intervallo coincide con la velocità istantanea all'istante centrale: dunque $v(0{,}5 \text{ s}) = 2{,}0 \text{ m/s}$, da cui $v_0 = 2{,}0 - 2{,}0 \cdot 0{,}5 = 1{,}0 \text{ m/s}$. Infatti $s(t) = 1{,}0\,t + 1{,}0\,t^2$ dà $s(0)=0$, $s(1)=2$, $s(2)=6$, $s(3)=12 \text{ m}$, con incrementi successivi di $2, 4, 6 \text{ m}$.
17. **[F]** Un'auto deve compiere un viaggio di $100 \text{ km}$. Percorre i primi $50 \text{ km}$ a una velocità media di $50 \text{ km/h}$. A quale velocità dovrebbe percorrere i secondi $50 \text{ km}$ per ottenere una velocità media di $100 \text{ km/h}$ sull'intero viaggio? Spiega. (Etkina, 2.31)
	[hint: Quanto tempo totale avrebbe a disposizione l'auto per fare $100 \text{ km}$ a $100 \text{ km/h}$? Quanto tempo ha già consumato nei primi $50 \text{ km}$?]
	[sol: È impossibile: per fare $100 \text{ km}$ a una media di $100 \text{ km/h}$ il viaggio dovrebbe durare in tutto $1{,}0 \text{ h}$, ma l'auto ha già impiegato l'intera ora per percorrere i primi $50 \text{ km}$!]

---

## Quiz

1. **[E]** Il grafico rappresenta la posizione di una pallina che rotola lungo una guida rettilinea, in funzione del tempo. Quale descrizione è corretta?
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.4, 6.4],
	  "ylim": [-0.25, 1.25],
	  "xStep": 1,
	  "yStep": 0.25,
	  "axisLabels": ["t", "s"],
	  "axisUnitMeasures": ["s", "m"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "1 - 0.15*x", "domain": [0, 6], "color": "red1" }
	  ]
	}
	```
	- **(a)** La pallina scende lungo un pendio a velocità costante.
	- **(b)** La pallina si muove nel verso negativo a velocità costante di $0{,}15 \text{ m/s}$.
	- **(c)** La pallina rallenta fino a velocità quasi nulla.
	- **(d)** La pallina si muove nel verso negativo con accelerazione costante di $-0{,}15 \text{ m/s}^2$.

	[sol: (b): la pendenza è costante e negativa, $v = -0{,}15 \text{ m/s}$; il grafico non è il disegno di un pendio.]
2. **[E]** Quali dei seguenti grafici rappresentano un moto con velocità costante e diversa da zero?
	```matephis
	{
	  "layout": "row",
	  "labels": "1",
	  "shared": { "aspectRatio": 1, "xlim": [-0.5, 4.5], "ylim": [-0.5, 4.5], "showXNumbers": false, "showYNumbers": false, "axisLabelStyle": "italic" },
	  "plots": [
	    { "axisLabels": ["t", "s"], "data": [ { "fn": "0.5 + 0.8*x", "domain": [0, 4.2], "color": "red1" } ] },
	    { "axisLabels": ["t", "v"], "data": [ { "fn": "0.8*x", "domain": [0, 4.2], "color": "red1" } ] },
	    { "axisLabels": ["t", "v"], "data": [ { "fn": "2.5", "domain": [0, 4.2], "color": "red1" } ] },
	    { "axisLabels": ["t", "a"], "data": [ { "fn": "2.5", "domain": [0, 4.2], "color": "red1" } ] }
	  ]
	}
	```
	- **(a)** 1 e 2.
	- **(b)** 1 e 3.
	- **(c)** 3 e 4.
	- **(d)** Solo 4.

	[sol: (b): nel grafico 2 la velocità cresce, nel grafico 4 l'accelerazione è costante e non nulla.]
3. **[EE]** Il grafico rappresenta la velocità di un carrello in funzione del tempo. In quale intervallo l'accelerazione è massima in modulo?
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.5, 10.5],
	  "ylim": [-1.5, 4.5],
	  "xStep": 1,
	  "yStep": 1,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["s", "m/s"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "0.5*x", "domain": [0, 2], "color": "red1" },
	    { "fn": "1", "domain": [2, 4], "color": "red1" },
	    { "fn": "1 - (x - 4)", "domain": [4, 5], "color": "red1" },
	    { "fn": "2*(x - 5)", "domain": [5, 7], "color": "red1" },
	    { "fn": "4 - (4/3)*(x - 7)", "domain": [7, 10], "color": "red1" }
	  ]
	}
	```
	- **(a)** Tra $0$ e $2 \text{ s}$.
	- **(b)** Tra $4$ e $5 \text{ s}$.
	- **(c)** Tra $5$ e $7 \text{ s}$.
	- **(d)** Tra $7$ e $10 \text{ s}$.

	[sol: (c): l'accelerazione è la pendenza del grafico $v$-$t$; tra $5$ e $7 \text{ s}$ vale $2 \text{ m/s}^2$.]
4. **[EE]** Un sasso viene lasciato cadere da fermo in un pozzo. Dopo $2{,}0 \text{ s}$ di caduta, la sua velocità e lo spazio percorso valgono circa:
	- **(a)** $9{,}8 \text{ m/s}$ e $9{,}8 \text{ m}$.
	- **(b)** $19{,}6 \text{ m/s}$ e $19{,}6 \text{ m}$.
	- **(c)** $19{,}6 \text{ m/s}$ e $39{,}2 \text{ m}$.
	- **(d)** $9{,}8 \text{ m/s}$ e $19{,}6 \text{ m}$.

	[sol: (b): $v = g t \approx 19{,}6 \text{ m/s}$, $s = \frac12 g t^2 \approx 19{,}6 \text{ m}$.]
5. **[EE]** Una palla viene lanciata verticalmente verso l'alto con velocità $15 \text{ m/s}$. Dopo quanto tempo raggiunge il punto più alto?
	- **(a)** Circa $0{,}65 \text{ s}$.
	- **(b)** Circa $1{,}5 \text{ s}$.
	- **(c)** Circa $3{,}1 \text{ s}$.
	- **(d)** Dipende dalla massa della palla.

	[sol: (b): la velocità diminuisce di $9{,}81 \text{ m/s}$ ogni secondo: $t = 15/9{,}81 \approx 1{,}5 \text{ s}$.]
6. **[F]** Il grafico rappresenta la velocità di un oggetto che si muove lungo una retta. In quale istante l'oggetto si trova alla massima distanza dal punto di partenza (nell'intervallo rappresentato)?
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.5, 10.5],
	  "ylim": [-2.5, 2.5],
	  "xStep": 1,
	  "yStep": 1,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["s", "m/s"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "2 - 0.5*x", "domain": [0, 6], "color": "red1" },
	    { "fn": "-1", "domain": [6, 8], "color": "red1" },
	    { "fn": "-1 + 1.5*(x - 8)", "domain": [8, 10], "color": "red1" }
	  ]
	}
	```
	- **(a)** $t = 4 \text{ s}$.
	- **(b)** $t = 6 \text{ s}$.
	- **(c)** $t = 8 \text{ s}$.
	- **(d)** $t = 10 \text{ s}$.

	[hint: L'oggetto si allontana finché $v > 0$ e si riavvicina quando $v < 0$: confronta l'area positiva fino a $t = 4 \text{ s}$ con l'area negativa tra $4$ e $8{,}7 \text{ s}$.]
	[sol: (a): fino a $t = 4 \text{ s}$ l'area positiva è $+4 \text{ m}$; tra $4$ e $8{,}7 \text{ s}$ l'area negativa è circa $-3{,}3 \text{ m}$, poi l'area positiva finale è solo $+1{,}3 \text{ m}$ (posizione finale $\approx +2{,}0 \text{ m}$).]
7. **[F]** Il grafico rappresenta l'accelerazione di un drone che si alza in volo verticalmente, partendo da fermo. Qual è la velocità del drone all'istante $t = 3 \text{ s}$?
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.3, 5.3],
	  "ylim": [-0.5, 4.5],
	  "xStep": 1,
	  "yStep": 1,
	  "axisLabels": ["t", "a"],
	  "axisUnitMeasures": ["s", "m/s²"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "x", "domain": [0, 3], "color": "red1" },
	    { "fn": "0", "domain": [3, 5], "color": "red1" }
	  ]
	}
	```
	- **(a)** $1 \text{ m/s}$.
	- **(b)** $3 \text{ m/s}$.
	- **(c)** $4{,}5 \text{ m/s}$.
	- **(d)** $9 \text{ m/s}$.

	[sol: (c): la variazione di velocità è l'area sotto il grafico $a$-$t$, $\frac12 \cdot 3 \cdot 3 = 4{,}5 \text{ m/s}$.]
8. **[F]** Il primo grafico rappresenta la posizione di un robot aspirapolvere che si muove lungo un corridoio, in funzione del tempo. Quale dei grafici successivi ne rappresenta la velocità?
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.3, 6.3],
	  "ylim": [-0.7, 2.7],
	  "xStep": 1,
	  "yStep": 0.5,
	  "axisLabels": ["t", "s"],
	  "axisUnitMeasures": ["s", "m"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "x", "domain": [0, 2], "color": "red1" },
	    { "fn": "2", "domain": [2, 4], "color": "red1" },
	    { "fn": "2 - 2*(x - 4)", "domain": [4, 5], "color": "red1" },
	    { "fn": "0", "domain": [5, 6], "color": "red1" }
	  ]
	}
	```
	```matephis
	{
	  "layout": "grid",
	  "columns": 4,
	  "mobileColumns": 2,
	  "labels": "a",
	  "shared": { "aspectRatio": 1.3, "xlim": [-0.4, 6.4], "ylim": [-2.6, 2.6], "xStep": 1, "yStep": 1, "showXNumbers": false, "showYNumbers": false, "axisLabels": ["t", "v"], "axisLabelStyle": "italic" },
	  "plots": [
	    { "data": [ { "fn": "x", "domain": [0, 2], "color": "red1" }, { "fn": "2", "domain": [2, 4], "color": "red1" }, { "fn": "2 - 2*(x - 4)", "domain": [4, 5], "color": "red1" }, { "fn": "0", "domain": [5, 6], "color": "red1" } ] },
	    { "data": [ { "fn": "1", "domain": [0, 2], "color": "red1" }, { "fn": "0", "domain": [2, 4], "color": "red1" }, { "fn": "-2", "domain": [4, 5], "color": "red1" }, { "fn": "0", "domain": [5, 6], "color": "red1" } ] },
	    { "data": [ { "fn": "1", "domain": [0, 2], "color": "red1" }, { "fn": "0", "domain": [2, 4], "color": "red1" }, { "fn": "2", "domain": [4, 5], "color": "red1" }, { "fn": "0", "domain": [5, 6], "color": "red1" } ] },
	    { "data": [ { "fn": "2", "domain": [0, 2], "color": "red1" }, { "fn": "0", "domain": [2, 4], "color": "red1" }, { "fn": "-1", "domain": [4, 5], "color": "red1" }, { "fn": "0", "domain": [5, 6], "color": "red1" } ] }
	  ]
	}
	```
	- **(a)** Il grafico a.
	- **(b)** Il grafico b.
	- **(c)** Il grafico c.
	- **(d)** Il grafico d.

	[sol: (b): la velocità è la pendenza nel grafico $s$-$t$: $+1$, $0$, $-2$, $0 \text{ m/s}$.]
9. **[F+]** Il grafico rappresenta la posizione di un'automobile in funzione del tempo; la retta tratteggiata è tangente al grafico nell'istante $t = 2 \text{ s}$. Qual è la velocità dell'auto in quell'istante?
	```matephis
	{
	  "aspectRatio": "3:2",
	  "xlim": [-0.3, 5.3],
	  "ylim": [-2, 32],
	  "xStep": 1,
	  "yStep": 5,
	  "axisLabels": ["t", "s"],
	  "axisUnitMeasures": ["s", "m"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "10 + 8*x - 0.8*x^2", "domain": [0, 5], "color": "red1" },
	    { "fn": "13.2 + 4.8*x", "domain": [0, 4], "color": "black", "dash": "6,4", "width": 2 },
	    { "points": [[2, 22.8]], "radius": 4, "fillColor": "black" }
	  ]
	}
	```
	- **(a)** Circa $4{,}8 \text{ m/s}$.
	- **(b)** Circa $8{,}0 \text{ m/s}$.
	- **(c)** Circa $11{,}4 \text{ m/s}$.
	- **(d)** Circa $22{,}8 \text{ m/s}$.

	[hint: Non dividere $s(2)$ per $2$: leggi invece due punti sulla retta tangente (per esempio a $t = 0$ e $t = 3{,}5 \text{ s}$) e calcola $\Delta s / \Delta t$.]
	[sol: (a): pendenza della tangente, $\frac{32{,}4 - 13{,}2}{4} = 4{,}8 \text{ m/s}$; $11{,}4 \text{ m/s}$ è la pendenza della retta per l'origine.]
10. **[PD]** Una navicella spaziale ha tre motori, ciascuno dei quali produce un'accelerazione costante quando è acceso. All'istante $P$ viene acceso il motore 1; all'istante $Q$ il motore 1 viene spento e viene acceso il motore 3; all'istante $R$ il motore 3 viene spento e viene acceso il motore 2. Dopo l'istante $R$ ogni informazione sulla navicella va perduta. Il grafico riporta la velocità della navicella negli istanti $P$, $Q$ e $R$ (i punti sono uniti da segmenti). Quale affermazione è corretta? (Liberamente tratto da L. McDermott et al., 1987.)
	```matephis
	{
	  "aspectRatio": "3:2",
	  "xlim": [-0.5, 20.5],
	  "ylim": [-50, 850],
	  "xStep": 2,
	  "yStep": 100,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["min", "km/h"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "300 + 25*(x - 6)", "domain": [6, 12], "color": "red1" },
	    { "fn": "450 + 175*(x - 12)", "domain": [12, 14], "color": "red1" },
	    { "fn": "300 + 62.5*(x - 6)", "domain": [6, 14], "color": "black", "dash": "5,5", "width": 1.5 },
	    { "points": [[6, 300]], "radius": 4, "fillColor": "black", "label": "P" },
	    { "points": [[12, 450]], "radius": 4, "fillColor": "black", "label": "Q" },
	    { "points": [[14, 800]], "radius": 4, "fillColor": "black", "label": "R" }
	  ]
	}
	```
	- **(a)** Il motore 1 produce l'accelerazione maggiore.
	- **(b)** Il motore 3 produce l'accelerazione maggiore; l'accelerazione del motore 2 non si può determinare.
	- **(c)** L'accelerazione del motore 2 è la pendenza del segmento tratteggiato $PR$.
	- **(d)** L'accelerazione del motore 1 si ottiene dividendo $450 \text{ km/h}$ per $12 \text{ min}$.

	[hint: Controlla in quale intervallo di tempo è acceso ciascun motore, e ricorda che l'accelerazione è $\Delta v / \Delta t$, non $v / t$.]
	[sol: (b): $a_1$ è la pendenza di $PQ$, $a_3$ di $QR$ (più ripido); il motore 2 si accende dopo $R$, quindi il grafico non dice nulla su di esso.]
11. **[PD]** Da un ponte lasci cadere un sasso e, un secondo dopo, un secondo sasso. Durante la caduta (prima che il primo sasso tocchi l'acqua), la distanza tra i due sassi:
	- **(a)** resta costante.
	- **(b)** aumenta.
	- **(c)** diminuisce.
	- **(d)** prima aumenta, poi diminuisce.

	[hint: Confronta la velocità dei due sassi allo stesso istante $t > 1 \text{ s}$: chi va più veloce?]
	[sol: (b): il primo sasso è sempre più veloce del secondo di $g \cdot 1 \text{ s} \approx 9{,}8 \text{ m/s}$, quindi la distanza aumenta di continuo.]
12. **[AD]** Due auto percorrono lo stesso tragitto rettilineo. L'auto A viaggia a $30 \text{ km/h}$ per metà del **tempo** impiegato e a $60 \text{ km/h}$ per l'altra metà; l'auto B viaggia a $30 \text{ km/h}$ per metà della **distanza** e a $60 \text{ km/h}$ per l'altra metà. Partono insieme: quale arriva prima?
	- **(a)** L'auto A.
	- **(b)** L'auto B.
	- **(c)** Arrivano insieme, perché entrambe hanno velocità media $45 \text{ km/h}$.
	- **(d)** Dipende dalla lunghezza del tragitto.

	[hint: Prova con una lunghezza concreta, per esempio $L = 60 \text{ km}$, e confronta quanto tempo ciascuna auto trascorre alla velocità più bassa.]
	[sol: (a): A ha velocità media $45 \text{ km/h}$; B passa più tempo a $30 \text{ km/h}$ e ha velocità media $40 \text{ km/h}$.]

	> [!SVOLGIMENTO]
	> Per l'auto A, con tempo totale $T_A$: $L = 30 \cdot \frac{T_A}{2} + 60 \cdot \frac{T_A}{2} = 45\,T_A$, quindi $v_{m,A} = 45 \text{ km/h}$.
	> Per l'auto B, ciascuna metà è lunga $L/2$: $T_B = \frac{L/2}{30} + \frac{L/2}{60} = \frac{L}{60} + \frac{L}{120} = \frac{L}{40}$, quindi $v_{m,B} = 40 \text{ km/h}$. L'auto A ha velocità media maggiore e arriva prima, indipendentemente da $L$.
13. **[EE]** Stai viaggiando verso ovest a $12 \text{ m/s}$. Un semaforo a ovest rispetto a te — scelto come origine dell'asse $x$, orientato verso est — diventa giallo quando ti trovi a $20 \text{ m}$ dall'incrocio. Freni con accelerazione di modulo $6{,}0 \text{ m/s}^2$ e ti fermi prima del semaforo. Quali sono i segni delle componenti $x_0$, $v_{0x}$ e $a_x$? (Etkina, 2.9 delle domande a scelta multipla)
	```physics
	{
	  "xlim": [-2, 26],
	  "ylim": [0, 5.5],
	  "aspectRatio": "5:1",
	  "objects": [
	    { "id": "g", "type": "ground", "from": [-1.5, 0.8], "to": [25.5, 0.8] },
	    { "type": "path", "points": [[0, 0.8], [25, 0.8]], "arrow": true },
	    { "type": "label", "at": [25, 0.3], "text": "$x$" },
	    { "type": "particle", "at": [0, 0.8], "radius": 4, "color": "red1", "label": "O (semaforo)" },
	    { "type": "rod", "from": [0, 0.8], "to": [0, 4.2], "width": 4, "color": "black4" },
	    { "type": "ball", "at": [0, 4.3], "radius": 0.4, "color": "orange", "fill": "orange" },
	    { "id": "C", "type": "car", "on": "g", "pos": 21.5, "posUnit": "m", "size": [4.2, 1.4], "color": "blue" },
	    { "type": "velocity", "on": "C", "dir": "left", "mag": 12, "scale": 0.35, "label": "\\vec v_0" },
	    { "type": "dimension", "from": [0, 3.3], "to": [20, 3.3], "offset": 0.3, "label": "20 m" }
	  ]
	}
	```
	- **(a)** $x_0 > 0,\; v_{0x} < 0,\; a_x < 0$.
	- **(b)** $x_0 > 0,\; v_{0x} < 0,\; a_x > 0$.
	- **(c)** $x_0 > 0,\; v_{0x} > 0,\; a_x < 0$.
	- **(d)** $x_0 > 0,\; v_{0x} > 0,\; a_x > 0$.
	- **(e)** $x_0 < 0,\; v_{0x} < 0,\; a_x > 0$.

	[sol: (b): l'auto si trova sul semiasse positivo ($x_0 = +20 \text{ m}$), si muove nel verso negativo ($v_{0x} = -12 \text{ m/s}$) e rallenta, quindi l'accelerazione ha segno opposto alla velocità ($a_x = +6{,}0 \text{ m/s}^2$).]
14. **[EE]** Quale grafico velocità-tempo descrive il moto dell'auto del quiz precedente mentre frena avvicinandosi al semaforo? (Etkina, 2.10 delle domande a scelta multipla)
	```matephis
	{
	  "layout": "grid",
	  "columns": 4,
	  "mobileColumns": 2,
	  "labels": "a",
	  "shared": { "aspectRatio": 1.15, "xlim": [-0.3, 4.3], "ylim": [-3.3, 3.3], "showXNumbers": false, "showYNumbers": false, "axisLabels": ["t", "v"], "axisLabelStyle": "italic" },
	  "plots": [
	    { "data": [ { "fn": "2.6 - 0.85*x", "domain": [0, 3.06], "color": "red1" } ] },
	    { "data": [ { "fn": "2.6 - 0.85*x", "domain": [0, 3.8], "color": "red1" } ] },
	    { "data": [ { "fn": "-2.6 + 0.85*x", "domain": [0, 3.06], "color": "red1" } ] },
	    { "data": [ { "fn": "-0.3 - 0.7*x", "domain": [0, 3.5], "color": "red1" } ] }
	  ]
	}
	```
	- **(a)** Il grafico a.
	- **(b)** Il grafico b.
	- **(c)** Il grafico c.
	- **(d)** Il grafico d.
	- **(e)** Nessuno dei grafici rappresenta il moto.

	[sol: (c): la velocità parte negativa ($-12 \text{ m/s}$) e cresce con pendenza positiva ($+6{,}0 \text{ m/s}^2$) fino a raggiungere zero.]
15. **[EE/F]** La posizione di un oggetto varia nel tempo secondo la legge $x(t) = +12 \text{ m} - (4 \text{ m/s})\,t + (1 \text{ m/s}^2)\,t^2$. Quale delle seguenti affermazioni **non** è vera? (Etkina, 2.5 delle domande a scelta multipla)
	- **(a)** L'oggetto sta accelerando.
	- **(b)** Il modulo della velocità dell'oggetto diminuisce sempre.
	- **(c)** L'oggetto si muove prima nel verso negativo e poi nel verso positivo.
	- **(d)** L'accelerazione dell'oggetto è $+2 \text{ m/s}^2$.
	- **(e)** L'oggetto si ferma per un istante a $t = 2{,}0 \text{ s}$.

	[hint: Confronta la legge data con $x(t) = x_0 + v_0 t + \frac12 a t^2$: attenzione al fattore $\frac12$ davanti ad $a$!]
	[sol: (b): qui $v(t) = -4 + 2t$, quindi $a = +2 \text{ m/s}^2$. La velocità si annulla a $t = 2{,}0 \text{ s}$; dopo quell'istante il modulo della velocità ricomincia a crescere.]
16. **[F]** La figura mostra l'asse $x$ (orientato verso sinistra) e il grafico posizione-tempo di un puntino rosso che all'istante $t = 0$ si trova nel punto $C$. Scegli le **due** affermazioni corrette. (Etkina, 2.7 delle domande a scelta multipla)
	```physics
	{
	  "xlim": [0, 10],
	  "ylim": [0, 1.4],
	  "aspectRatio": "6:1",
	  "objects": [
	    { "type": "path", "points": [[9.4, 0.7], [0.8, 0.7]], "arrow": true },
	    { "type": "label", "at": [0.4, 0.7], "text": "$x$" },
	    { "type": "particle", "at": [1.8, 0.7], "radius": 3, "label": "D", "labelOffset": [-4, -22] },
	    { "type": "particle", "at": [3.5, 0.7], "radius": 4, "color": "red1", "label": "C", "labelOffset": [-4, -22] },
	    { "type": "particle", "at": [5.2, 0.7], "radius": 3, "label": "B", "labelOffset": [-4, -22] },
	    { "type": "particle", "at": [6.9, 0.7], "radius": 3, "label": "0", "labelOffset": [-4, -22] },
	    { "type": "particle", "at": [8.6, 0.7], "radius": 3, "label": "A", "labelOffset": [-4, -22] }
	  ]
	}
	```
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.4, 4.4],
	  "ylim": [-0.5, 3.6],
	  "showXNumbers": false,
	  "showYNumbers": false,
	  "axisLabels": ["t", "x"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "2 + 1.5*x - 0.625*x^2", "domain": [0, 3.3], "color": "red1" },
	    { "series": [[1.2, 0], [1.2, 2.9]], "color": "black4", "dash": "4,4", "width": 1.2 },
	    { "series": [[0, 2.9], [1.2, 2.9]], "color": "black4", "dash": "4,4", "width": 1.2 },
	    { "points": [[0, 2, "C"], [0, 2.9, "D"], [1.2, 0, "$t_1$"], [3.3, 0, "$t_2$"]], "radius": 3, "fillColor": "black" }
	  ]
	}
	```
	- **(a)** All'istante $t_1$ la velocità del puntino era nulla.
	- **(b)** All'istante $t_1$ il modulo della velocità del puntino era massimo.
	- **(c)** All'istante $t_1$ il puntino si trovava nella posizione $D$.
	- **(d)** All'istante $t_2$ il puntino si trovava nella posizione $A$.
	- **(e)** All'istante $t_2$ la velocità del puntino era positiva.

	[sol: (a) e (c): al massimo del grafico $x$-$t$ la tangente è orizzontale ($v = 0$) e la coordinata raggiunge $D$; a $t_2$ il puntino si trova in $0$ (non in $A$) con pendenza negativa.]
17. **[F+]** Quali tra i seguenti grafici $v_y$-$t$ rappresentano un oggetto che **parte da fermo** e, dopo un certo moto, **torna alla posizione iniziale**? Possono essere corrette più risposte. (Etkina, 2.15 delle domande a scelta multipla)
	```matephis
	{
	  "layout": "grid",
	  "columns": 3,
	  "mobileColumns": 2,
	  "labels": "a",
	  "shared": { "aspectRatio": 1.25, "xlim": [-0.3, 4.3], "ylim": [-2.4, 2.4], "showXNumbers": false, "showYNumbers": false, "axisLabels": ["t", "$v_y$"], "axisLabelStyle": "italic" },
	  "plots": [
	    { "data": [
	      { "fn": "x", "domain": [0, 2], "color": "red1" },
	      { "fn": "4 - x", "domain": [2, 4], "color": "red1" }
	    ] },
	    { "data": [
	      { "fn": "2*x", "domain": [0, 1], "color": "red1" },
	      { "fn": "3 - x", "domain": [1, 2], "color": "red1" },
	      { "fn": "x - 1", "domain": [2, 3], "color": "red1" },
	      { "fn": "8 - 2*x", "domain": [3, 4], "color": "red1" }
	    ] },
	    { "data": [
	      { "fn": "-1.6*x", "domain": [0, 1], "color": "red1" },
	      { "fn": "-3.2 + 1.6*x", "domain": [1, 3], "color": "red1" },
	      { "fn": "6.4 - 1.6*x", "domain": [3, 4], "color": "red1" }
	    ] },
	    { "data": [
	      { "fn": "1.6 - 0.8*x", "domain": [0, 4], "color": "red1" }
	    ] },
	    { "data": [
	      { "fn": "1.5", "domain": [0, 1], "color": "red1" },
	      { "fn": "0", "domain": [1, 2], "color": "red1" },
	      { "fn": "-1.5", "domain": [2, 3], "color": "red1" },
	      { "fn": "0", "domain": [3, 4], "color": "red1" }
	    ] }
	  ]
	}
	```
	- **(a)** Solo c.
	- **(b)** c e d.
	- **(c)** c ed e.
	- **(d)** c, d ed e.

	[hint: Verifica entrambe le condizioni: (1) all'istante $t = 0$ deve essere $v_y = 0$; (2) l'area totale con segno sotto la curva deve essere nulla.]
	[sol: (c): in (a) e (b) l'area è tutta positiva; in (d) l'area totale è nulla ma l'oggetto non parte da fermo ($v_y(0) > 0$). Solo (c) ed (e) soddisfano entrambe le condizioni (in (e) l'accelerazione iniziale è idealmente istantanea).]
18. **[F]** Azra vuole determinare la velocità media del treno ad alta velocità Parigi–Lione. Prima di salire a bordo misura la lunghezza del treno $L$ e la distanza $d$ tra due pali consecutivi della linea elettrica lungo i binari. Quale delle seguenti procedure deve usare a bordo del treno? (Etkina, 2.11 delle domande a scelta multipla)
	- **(a)** Dividere la distanza $d$ tra due pali adiacenti per $10$ volte il tempo impiegato a superare $10$ pali.
	- **(b)** Dividere la lunghezza $L$ del treno per $\frac{1}{10}$ del tempo impiegato a superare $10$ pali.
	- **(c)** Contare quanti pali il treno supera in $10 \text{ s}$ e dividere questo numero per $d \cdot 10 \text{ s}$.
	- **(d)** Contare quanti pali il treno supera in $10 \text{ s}$ e moltiplicare questo numero per $\dfrac{d}{10 \text{ s}}$.

	[sol: (d): se in $10 \text{ s}$ passano $N$ intervalli tra pali, la distanza percorsa è $N d$ e la velocità media è $\frac{N d}{10 \text{ s}} = N \cdot \frac{d}{10 \text{ s}}$ (controlla anche le unità di misura: solo (d) dà $\text{m/s}$!).]

---

## Problemi

Per ogni problema fissa un sistema di riferimento (origine, verso positivo, istante $t = 0$) e rappresenta il diagramma del moto prima di cominciare i calcoli. Quando possibile, risolvi il problema in due modi: con le equazioni del moto e ragionando su pendenze e aree nei grafici.

### Moto rettilineo uniforme

1. **Appuntamento in bicicletta [E]** Anna e Bruno abitano lungo la stessa pista ciclabile rettilinea, a $3{,}6 \text{ km}$ di distanza. Partono nello stesso istante, uno verso l'altro: Anna pedala a $5{,}0 \text{ m/s}$, Bruno a $4{,}0 \text{ m/s}$.
	- Scrivi le equazioni del moto dei due ciclisti, con origine nella casa di Anna, e rappresentale nello stesso grafico posizione-tempo.
	- Dopo quanto tempo e in quale punto si incontrano? Ricava il risultato sia algebricamente sia dal grafico.
	- Se Bruno partisse con $2$ minuti di ritardo, dove si incontrerebbero? Come cambia il grafico?

	[sol: Si incontrano dopo $400 \text{ s}$, a $2{,}0 \text{ km}$ dalla casa di Anna; con il ritardo, dopo circa $453 \text{ s}$ dalla partenza di Anna, a circa $2{,}27 \text{ km}$ dalla sua casa.]

	> [!SVOLGIMENTO]
	> 1. *Senza ritardo.* Con origine nella casa di Anna ($s = 0$) e asse verso la casa di Bruno ($3600 \text{ m}$):
	>    $$s_A(t) = 5{,}0\,t, \qquad s_B(t) = 3600 - 4{,}0\,t \, .$$
	>    Imponendo $s_A(t) = s_B(t)$: $9{,}0\,t = 3600 \implies t = 400 \text{ s}$ e $s = 5{,}0 \cdot 400 = 2000 \text{ m} = 2{,}0 \text{ km}$.
	> 2. *Con $2 \text{ min} = 120 \text{ s}$ di ritardo per Bruno.* Per $t \ge 120 \text{ s}$ la legge di Bruno è $s_B(t) = 3600 - 4{,}0\,(t - 120)$ (nel grafico $s$-$t$ resta fermo a $3600 \text{ m}$ fino a $t = 120 \text{ s}$, poi la retta trasla a destra di $120 \text{ s}$). Dall'uguaglianza $5{,}0\,t = 3600 - 4{,}0\,t + 480$ si trova $9{,}0\,t = 4080 \implies t \approx 453 \text{ s}$ e $s \approx 2267 \text{ m} \approx 2{,}27 \text{ km}$.
	> ```physics
	> {
	>   "xlim": [-100, 3700],
	>   "ylim": [0, 600],
	>   "aspectRatio": "5:1",
	>   "params": {
	>     "rit": { "val": 0, "min": 0, "max": 240, "step": 30, "unit": "s", "label": "ritardo Bruno" }
	>   },
	>   "time": { "max": 520, "speed": 40, "stopWhen": "5*t >= (t < rit ? 3600 : 3600 - 4*(t - rit))" },
	>   "objects": [
	>     { "id": "g", "type": "ground", "from": [0, 120], "to": [3600, 120] },
	>     { "id": "A", "type": "ball", "at": ["5*t", 230], "radius": 90, "color": "red1", "label": "A" },
	>     { "id": "B", "type": "ball", "at": ["t < rit ? 3600 : 3600 - 4*(t - rit)", 230], "radius": 90, "color": "blue", "label": "B" }
	>   ],
	>   "readouts": [
	>     "t",
	>     { "label": "s_A", "value": "5*t", "unit": "m", "digits": 0 },
	>     { "label": "s_B", "value": "t < rit ? 3600 : 3600 - 4*(t - rit)", "unit": "m", "digits": 0 }
	>   ],
	>   "graphs": [
	>     {
	>       "y": ["5*t", "t < rit ? 3600 : 3600 - 4*(t - rit)"],
	>       "legend": ["Anna", "Bruno"],
	>       "label": "Posizione",
	>       "axisLabels": ["t (s)", "s (m)"],
	>       "colors": ["red1", "blue"],
	>       "aspectRatio": "3.2",
	>       "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }
	>     }
	>   ]
	> }
	> ```
2. **Il robot aspirapolvere [EE]** Il grafico rappresenta la posizione di un robot aspirapolvere che pulisce un corridoio rettilineo.
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-1, 41],
	  "ylim": [-0.5, 5.5],
	  "xStep": 5,
	  "yStep": 1,
	  "axisLabels": ["t", "s"],
	  "axisUnitMeasures": ["s", "m"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "0.5 + 0.25*x", "domain": [0, 16], "color": "red1" },
	    { "fn": "4.5", "domain": [16, 20], "color": "red1" },
	    { "fn": "4.5 - 0.2*(x - 20)", "domain": [20, 40], "color": "red1" }
	  ]
	}
	```
	- Descrivi a parole il moto del robot e riproducilo con la mano.
	- Calcola la velocità in ciascun tratto e rappresenta il grafico velocità-tempo. Verifica che le aree sotto il grafico velocità-tempo corrispondano agli spostamenti letti nel grafico posizione-tempo.
	- Calcola lo spostamento totale, la distanza totale percorsa e la velocità media nell'intervallo $0$–$40 \text{ s}$.

	[sol: Velocità: $0{,}25 \text{ m/s}$, $0$, $-0{,}20 \text{ m/s}$; spostamento totale nullo, distanza percorsa $8{,}0 \text{ m}$, velocità media nulla.]

	> [!SVOLGIMENTO]
	> 1. *Velocità nei tre tratti* (pendenze di $s$-$t$):
	>    - $[0, 16]\text{ s}$: $v_1 = \dfrac{4{,}5 - 0{,}5}{16} = +0{,}25 \text{ m/s}$ (area $+0{,}25 \cdot 16 = +4{,}0 \text{ m}$);
	>    - $[16, 20]\text{ s}$: $v_2 = 0$ (fermo, area $0$);
	>    - $[20, 40]\text{ s}$: $v_3 = \dfrac{0{,}5 - 4{,}5}{20} = -0{,}20 \text{ m/s}$ (area $-0{,}20 \cdot 20 = -4{,}0 \text{ m}$).
	> 2. *Bilancio totale.* $\Delta s = +4{,}0 - 4{,}0 = 0 \text{ m}$, quindi $v_m = 0$; la distanza percorsa è $\lvert +4{,}0 \rvert + \lvert -4{,}0 \rvert = 8{,}0 \text{ m}$.
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [-1, 41],
	>   "ylim": [-0.35, 0.35],
	>   "xStep": 5,
	>   "yStep": 0.1,
	>   "axisLabels": ["t", "v"],
	>   "axisUnitMeasures": ["s", "m/s"],
	>   "axisLabelStyle": "italic",
	>   "data": [
	>     { "fn": "0.25", "domain": [0, 16], "color": "blue", "fill": { "range": [0, 16], "color": "blue", "opacity": 0.18, "hatch": true } },
	>     { "fn": "0", "domain": [16, 20], "color": "blue" },
	>     { "fn": "-0.2", "domain": [20, 40], "color": "red1", "fill": { "range": [20, 40], "color": "red1", "opacity": 0.18, "hatch": true } }
	>   ]
	> }
	> ```
3. **La corsa della lumaca [EE/F]** Una lumaca procede a $1{,}2 \text{ mm/s}$ verso una foglia di lattuga distante $1{,}5 \text{ m}$. Dopo $10$ minuti, distratta, si ferma per mezz'ora a riposare, poi riparte a $0{,}80 \text{ mm/s}$.
	- Rappresenta il grafico posizione-tempo del moto della lumaca (scegli unità di misura comode!).
	- Dopo quanto tempo dalla partenza la lumaca raggiunge la lattuga?
	- Qual è la sua velocità media sull'intero tragitto? Con quale velocità costante avrebbe dovuto procedere, senza mai fermarsi, per arrivare nello stesso istante?

	[hint: Conviene trasformare la distanza in millimetri ($1500 \text{ mm}$) e i tempi in secondi (oppure le velocità in $\text{cm/min}$).]
	[sol: Circa $3{,}4 \times 10^3 \text{ s}$ ($56 \text{ min}$); velocità media circa $0{,}44 \text{ mm/s}$ (che è anche la velocità costante richiesta).]

	> [!SVOLGIMENTO]
	> 1. *Primo tratto* ($10 \text{ min} = 600 \text{ s}$): la lumaca percorre $s_1 = 1{,}2 \cdot 600 = 720 \text{ mm} = 0{,}72 \text{ m}$.
	> 2. *Sosta:* $30 \text{ min} = 1800 \text{ s}$, spostamento nullo.
	> 3. *Tratto finale:* restano $1500 - 720 = 780 \text{ mm}$, percorsi in $\Delta t_3 = \frac{780}{0{,}80} = 975 \text{ s} \approx 16{,}3 \text{ min}$.
	> 4. *Totale:* $\Delta t_{\text{tot}} = 600 + 1800 + 975 = 3375 \text{ s} \approx 56{,}3 \text{ min}$; $v_m = \frac{1500 \text{ mm}}{3375 \text{ s}} \approx 0{,}44 \text{ mm/s}$. Proprio per definizione di velocità media, è la velocità costante che permetterebbe di coprire $1{,}5 \text{ m}$ nello stesso tempo senza soste.
4. **Il metodo di Mersenne [F]** Nel Seicento Marin Mersenne misurò la velocità del suono così: si poneva di fronte a un muro alto e isolato e batteva le mani con un ritmo regolare, modificandolo finché ogni battito coincideva con l'eco del battito precedente. Supponi che, a $85 \text{ m}$ dal muro, il ritmo giusto sia di $2$ battiti al secondo.
	- Quanto vale la velocità del suono ottenuta?
	- Rappresenta in un grafico posizione-tempo (origine nella posizione di Mersenne, asse verso il muro) il moto dei primi tre impulsi sonori.
	- Se Mersenne fosse in grado di riconoscere una differenza di $0{,}05 \text{ s}$ tra il battito e l'eco, con quale incertezza misurerebbe la velocità del suono? Conviene allontanarsi dal muro?

	[hint: Tra un battito e il successivo l'impulso sonoro compie un viaggio di andata **e** ritorno ($2d = 170 \text{ m}$).]
	[sol: $v = \frac{2 \cdot 85 \text{ m}}{0{,}50 \text{ s}} = 340 \text{ m/s}$; incertezza circa $\pm 10\%$, cioè $\pm 34 \text{ m/s}$: allontanandosi l'intervallo aumenta e l'incertezza relativa diminuisce.]

	> [!SVOLGIMENTO]
	> 1. *Velocità del suono.* Due battiti al secondo corrispondono a un intervallo $T = 0{,}50 \text{ s}$ tra due battiti consecutivi, durante il quale il suono percorre $2d = 170 \text{ m}$: $v = \frac{170}{0{,}50} = 340 \text{ m/s}$.
	> 2. *Incertezza.* Un'incertezza $\delta T = 0{,}05 \text{ s}$ su $T = 0{,}50 \text{ s}$ corrisponde a un'incertezza relativa $\frac{\delta T}{T} = 10\%$, quindi $\delta v \approx \pm 34 \text{ m/s}$. Allontanandosi dal muro $T$ aumenta e $\delta T / T$ diminuisce (finché l'eco resta udibile).
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [-0.05, 1.6],
	>   "ylim": [-5, 95],
	>   "xStep": 0.25,
	>   "yStep": 20,
	>   "axisLabels": ["t", "s"],
	>   "axisUnitMeasures": ["s", "m"],
	>   "axisLabelStyle": "italic",
	>   "data": [
	>     { "fn": "85", "domain": [0, 1.55], "color": "black4", "dash": "5,5", "width": 1.5, "label": "muro" },
	>     { "fn": "340*x", "domain": [0, 0.25], "color": "red1" },
	>     { "fn": "85 - 340*(x - 0.25)", "domain": [0.25, 0.5], "color": "red1" },
	>     { "fn": "340*(x - 0.5)", "domain": [0.5, 0.75], "color": "blue" },
	>     { "fn": "85 - 340*(x - 0.75)", "domain": [0.75, 1.0], "color": "blue" },
	>     { "fn": "340*(x - 1.0)", "domain": [1.0, 1.25], "color": "green" },
	>     { "fn": "85 - 340*(x - 1.25)", "domain": [1.25, 1.5], "color": "green" }
	>   ]
	> }
	> ```
5. **La porta scorrevole automatica [PD]** Le porte scorrevoli automatiche sono dotate di sensori di prossimità regolati per iniziare ad aprire l'anta quando una persona si trova a $2{,}0 \text{ m}$ dalla porta. Il grafico mostra la posizione del bordo di un'anta scorrevole in funzione del tempo, dall'istante $t = 0$ in cui inizia ad aprirsi fino a quando si richiude completamente. (Etkina, 2.91–2.96)
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.4, 12.2],
	  "ylim": [-0.05, 1.05],
	  "xStep": 1,
	  "yStep": 0.1,
	  "axisLabels": ["t", "x"],
	  "axisUnitMeasures": ["s", "m"],
	  "axisLabelStyle": "italic",
	  "data": [
	    {
	      "type": "interpolation",
	      "points": [[0, 0], [0.5, 0.10], [1.0, 0.38], [1.2, 0.50], [1.5, 0.68], [2.0, 0.83], [2.5, 0.88], [3.0, 0.90], [5.5, 0.90], [6.0, 0.83], [7.0, 0.65], [8.0, 0.47], [9.0, 0.30], [10.0, 0.13], [11.0, 0]],
	      "smoothness": 0.2,
	      "color": "red1"
	    }
	  ]
	}
	```
	- Quanto tempo impiega la porta ad aprirsi completamente? E quanto impiega a chiudersi dopo essere rimasta aperta?
	- Una persona cammina a velocità costante di $1{,}15 \text{ m/s}$ verso la porta e la attraversa. A quale distanza dalla porta si trova quando la porta inizia a chiudersi?
	- Qual è la velocità media di apertura della porta? E quale è la sua velocità massima?
	- Una persona larga $50 \text{ cm}$ cammina verso la porta puntando all'apertura. Qual è la massima velocità di cammino che le permette di passare senza urtare l'anta?

	[hint: La velocità massima è la pendenza massima del grafico $x$-$t$ (attorno a $t = 1{,}2 \text{ s}$). Per l'ultimo punto, leggi dal grafico a che istante l'apertura raggiunge $0{,}50 \text{ m}$.]
	[sol: Apertura $3{,}0 \text{ s}$, chiusura $5{,}5 \text{ s}$; persona a circa $4{,}3 \text{ m}$ oltre la porta; $v_{\text{media}} = 0{,}30 \text{ m/s}$, $v_{\max} \approx 0{,}60 \text{ m/s}$; velocità massima della persona circa $1{,}7 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> 1. *Tempi.* Dal grafico, $x$ raggiunge il massimo $0{,}90 \text{ m}$ a $t = 3{,}0 \text{ s}$, resta costante fino a $t = 5{,}5 \text{ s}$ e torna a $0$ a $t = 11{,}0 \text{ s}$: la chiusura dura $11{,}0 - 5{,}5 = 5{,}5 \text{ s}$.
	> 2. *Posizione della persona a $t = 5{,}5 \text{ s}$.* In $5{,}5 \text{ s}$ la persona percorre $1{,}15 \cdot 5{,}5 \approx 6{,}33 \text{ m}$; poiché partiva $2{,}0 \text{ m}$ prima della porta, si trova $6{,}33 - 2{,}0 \approx 4{,}3 \text{ m}$ oltre la porta.
	> 3. *Velocità dell'anta.* Media in apertura: $\frac{0{,}90 \text{ m}}{3{,}0 \text{ s}} = 0{,}30 \text{ m/s}$. Massima (pendenza del tratto più ripido, tra $t = 1{,}0 \text{ s}$ e $t = 1{,}5 \text{ s}$): $\frac{0{,}68 - 0{,}38}{0{,}5} = 0{,}60 \text{ m/s}$.
	> 4. *Velocità massima per passare senza urtare.* La porta raggiunge un varco di $0{,}50 \text{ m}$ a $t \approx 1{,}2 \text{ s}$; per non arrivare prima di $1{,}2 \text{ s}$ partendo da $2{,}0 \text{ m}$, la persona deve camminare al massimo a $v_{\max} = \frac{2{,}0 \text{ m}}{1{,}2 \text{ s}} \approx 1{,}7 \text{ m/s}$. Verifica nella simulazione vista dall'alto cambiando lo slider $v$!
	> ```physics
	> {
	>   "plane": "horizontal",
	>   "xlim": [-0.8, 3.0],
	>   "ylim": [-2.2, 0.8],
	>   "aspectRatio": "5:2",
	>   "cssWidth": "480px",
	>   "params": {
	>     "vp": { "val": 1.15, "min": 0.6, "max": 2.4, "step": 0.05, "unit": "m/s", "label": "v persona" }
	>   },
	>   "time": { "max": 3.5 },
	>   "objects": [
	>     { "type": "path", "points": [[-0.8, 0], [0, 0]], "color": "black", "width": 3 },
	>     { "type": "path", "points": [[0.9, 0], [2.8, 0]], "color": "black", "width": 3 },
	>     { "id": "D", "type": "block", "at": ["0.45 + (t < 3 ? 0.9*(1/(1 + exp(-2.8*(t - 1.1))) - 1/(1 + exp(2.8*1.1))) / (1/(1 + exp(-2.8*1.9)) - 1/(1 + exp(2.8*1.1))) : 0.9)", 0.08], "size": [0.9, 0.1], "color": "blue", "label": "anta" },
	>     { "id": "P", "type": "block", "at": [0.25, "-2.0 + vp*t"], "size": [0.5, 0.24], "color": "red1", "label": "P" }
	>   ],
	>   "readouts": [
	>     "t",
	>     { "label": "varco", "value": "t < 3 ? 0.9*(1/(1 + exp(-2.8*(t - 1.1))) - 1/(1 + exp(2.8*1.1))) / (1/(1 + exp(-2.8*1.9)) - 1/(1 + exp(2.8*1.1))) : 0.9", "unit": "m", "digits": 2 },
	>     { "label": "y persona", "value": "-2.0 + vp*t", "unit": "m", "digits": 2 }
	>   ]
	> }
	> ```

### Moto rettilineo uniformemente accelerato

{:start="6"}
6. **Lo spazio di arresto [EE]** Un'automobilista viaggia a $50 \text{ km/h}$ quando vede un pallone rotolare in strada. Prima di frenare passa un tempo di reazione di $1{,}0 \text{ s}$; poi l'auto rallenta con accelerazione costante di modulo $6{,}0 \text{ m/s}^2$.
	- Rappresenta il grafico velocità-tempo dall'istante in cui l'automobilista vede il pallone a quello in cui l'auto si ferma.
	- Calcola lo spazio percorso durante il tempo di reazione, lo spazio di frenata e lo spazio di arresto totale, sia con le aree sia con le equazioni del moto.
	- Ripeti il calcolo a $70 \text{ km/h}$ e a $50 \text{ km/h}$ con un tempo di reazione di $2{,}0 \text{ s}$ (automobilista che guarda il telefono). Quale dei due fattori incide di più?

	[sol: A $50 \text{ km/h}$: $13{,}9 \text{ m} + 16{,}1 \text{ m} \approx 30 \text{ m}$; a $70 \text{ km/h}$: circa $51 \text{ m}$; a $50 \text{ km/h}$ con $2{,}0 \text{ s}$ di reazione: circa $44 \text{ m}$.]

	> [!SVOLGIMENTO]
	> 1. *A $50 \text{ km/h} = 13{,}89 \text{ m/s}$ con $t_r = 1{,}0 \text{ s}$.* Reazione (rettangolo): $s_r = v_0 t_r \approx 13{,}9 \text{ m}$. Frenata: $t_f = \frac{v_0}{a} = \frac{13{,}89}{6{,}0} \approx 2{,}31 \text{ s}$, area del triangolo $s_f = \frac{v_0^2}{2a} \approx 16{,}1 \text{ m}$. Totale: $30{,}0 \text{ m}$.
	> 2. *A $70 \text{ km/h} = 19{,}44 \text{ m/s}$ con $t_r = 1{,}0 \text{ s}$.* $s_r \approx 19{,}4 \text{ m}$, $s_f = \frac{19{,}44^2}{12} \approx 31{,}5 \text{ m}$, totale $\approx 51 \text{ m}$: aumentare la velocità del $40\%$ quasi raddoppia lo spazio di frenata perché dipende da $v_0^2$.
	> 3. *A $50 \text{ km/h}$ con $t_r = 2{,}0 \text{ s}$.* $s_r \approx 27{,}8 \text{ m}$, $s_f \approx 16{,}1 \text{ m}$, totale $\approx 44 \text{ m}$. Incide di più l'aumento di velocità (ma distrarsi aggiunge comunque quasi $14 \text{ m}$!). Confronta i casi nella simulazione qui sotto.
	> ```physics
	> {
	>   "xlim": [0, 58],
	>   "ylim": [0, 9],
	>   "aspectRatio": "5:1",
	>   "params": {
	>     "vkm": { "val": 50, "min": 30, "max": 90, "step": 10, "unit": "km/h", "label": "v₀" },
	>     "tr": { "val": 1.0, "min": 0.5, "max": 2.5, "step": 0.5, "unit": "s", "label": "t reazione" }
	>   },
	>   "state": { "x": 0, "v": "vkm/3.6" },
	>   "ode": { "x": "v", "v": "t < tr ? 0 : -6" },
	>   "time": { "max": 6, "stopWhen": "v <= 0" },
	>   "compare": [
	>     { "vkm": 70, "tr": 1.0, "label": "70 km/h, t_r = 1 s" },
	>     { "vkm": 50, "tr": 2.0, "label": "50 km/h, t_r = 2 s" }
	>   ],
	>   "objects": [
	>     { "id": "g", "type": "ground", "from": [0, 1.2], "to": [58, 1.2] },
	>     { "id": "C", "type": "car", "on": "g", "pos": "3 + x", "posUnit": "m", "size": [4.2, 1.4], "color": "red1" },
	>     { "type": "velocity", "on": "C", "label": "\\vec v" }
	>   ],
	>   "readouts": [
	>     "t",
	>     { "label": "spazio percorso", "value": "x", "unit": "m", "digits": 1 },
	>     { "label": "v", "value": "v", "unit": "m/s", "digits": 1 }
	>   ],
	>   "graphs": [
	>     { "y": "v", "label": "Velocità", "axisLabels": ["t (s)", "v (m/s)"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "fill": { "upTo": "now", "hatch": true } }
	>   ]
	> }
	> ```
7. **Tra due stazioni [EE/F]** Un treno regionale parte da una stazione e accelera in modo uniforme per $40 \text{ s}$ fino a $25 \text{ m/s}$, prosegue a velocità costante per $2{,}0$ minuti e infine frena in modo uniforme in $50 \text{ s}$, fermandosi alla stazione successiva.
	- Rappresenta i grafici velocità-tempo e accelerazione-tempo del moto.
	- Calcola le accelerazioni nelle tre fasi e la distanza tra le stazioni.
	- Calcola la velocità media. Per quale frazione del tempo il treno viaggia più lentamente della propria velocità media?

	[hint: Nel grafico $v$-$t$ l'intero moto è un trapezio di base maggiore $210 \text{ s}$, base minore $120 \text{ s}$ e altezza $25 \text{ m/s}$.]
	[sol: $a_1 = 0{,}625 \text{ m/s}^2$, $a_2 = 0$, $a_3 = -0{,}50 \text{ m/s}^2$; distanza $4125 \text{ m}$; velocità media circa $19{,}6 \text{ m/s}$; il treno è più lento della velocità media per circa il $34\%$ del tempo.]

	> [!SVOLGIMENTO]
	> 1. *Accelerazioni.* $a_1 = \frac{25}{40} = 0{,}625 \text{ m/s}^2$; $a_2 = 0$; $a_3 = \frac{-25}{50} = -0{,}50 \text{ m/s}^2$.
	> 2. *Distanza e velocità media.* Durata totale $T = 40 + 120 + 50 = 210 \text{ s}$. Area del trapezio nel grafico $v$-$t$:
	>    $$\Delta s = \frac{210 + 120}{2} \cdot 25 = 4125 \text{ m}, \qquad v_m = \frac{4125}{210} \approx 19{,}64 \text{ m/s} \, .$$
	> 3. *Tempo sotto la media.* Il treno raggiunge $19{,}64 \text{ m/s}$ in salita a $t_1 = \frac{19{,}64}{0{,}625} \approx 31{,}4 \text{ s}$, e scende sotto $19{,}64 \text{ m/s}$ negli ultimi $\Delta t_3 = \frac{19{,}64}{0{,}50} \approx 39{,}3 \text{ s}$ di frenata. In tutto $(31{,}4 + 39{,}3)/210 \approx 33{,}7\% \approx 34\%$ del tempo.
8. **Il leone e la zebra [F+]** Una zebra, ferma, si accorge di un leone, anch'esso fermo, a $40 \text{ m}$ di distanza. Nello stesso istante entrambi partono nello stesso verso: il leone accelera a $6{,}0 \text{ m/s}^2$ per $3{,}0 \text{ s}$ e poi corre a velocità costante; la zebra accelera a $4{,}0 \text{ m/s}^2$ per $5{,}0 \text{ s}$ e poi corre a velocità costante.
	- Rappresenta nello stesso piano i grafici velocità-tempo dei due animali. In quale istante hanno la stessa velocità? In quell'istante la distanza tra loro è massima, minima o nessuna delle due?
	- Il leone riesce a raggiungere la zebra? Qual è la distanza minima tra i due animali?
	- Rappresenta i grafici posizione-tempo dei due animali nello stesso piano. Prima rispondi, poi verifica con la simulazione.

	```physics
	{
	  "xlim": [-2, 165],
	  "ylim": [0, 26],
	  "aspectRatio": "5:1",
	  "time": { "max": 7.5 },
	  "objects": [
	    { "id": "g", "type": "ground", "from": [0, 3], "to": [165, 3] },
	    { "id": "L", "type": "block", "on": "g", "pos": "t < 3 ? 3*t^2 : 27 + 18*(t - 3)", "posUnit": "m", "size": [10, 7], "color": "orange", "label": "L" },
	    { "id": "Z", "type": "block", "on": "g", "pos": "40 + (t < 5 ? 2*t^2 : 50 + 20*(t - 5))", "posUnit": "m", "size": [10, 7], "color": "blue", "label": "Z" },
	    { "type": "velocity", "on": "L", "label": "\\vec v_L", "color": "orange" },
	    { "type": "velocity", "on": "Z", "label": "\\vec v_Z", "color": "blue" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "distanza", "value": "(40 + (t < 5 ? 2*t^2 : 50 + 20*(t - 5))) - (t < 3 ? 3*t^2 : 27 + 18*(t - 3))", "unit": "m", "digits": 1 }
	  ],
	  "graphs": [
	    {
	      "y": ["t < 3 ? 6*t : 18", "t < 5 ? 4*t : 20"],
	      "legend": ["leone", "zebra"],
	      "label": "Velocità",
	      "axisLabels": ["t (s)", "v (m/s)"],
	      "colors": ["orange", "blue"],
	      "aspectRatio": "3.2",
	      "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" },
	      "position": "tabs"
	    },
	    {
	      "y": ["t < 3 ? 3*t^2 : 27 + 18*(t - 3)", "40 + (t < 5 ? 2*t^2 : 50 + 20*(t - 5))"],
	      "legend": ["leone", "zebra"],
	      "label": "Posizione",
	      "axisLabels": ["t (s)", "s (m)"],
	      "colors": ["orange", "blue"],
	      "aspectRatio": "3.2",
	      "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" },
	      "position": "tabs"
	    }
	  ]
	}
	```
	[hint: Finché $v_L > v_Z$ il leone guadagna terreno; appena $v_Z > v_L$ la zebra si riallontana. Quanto terreno recupera il leone? È l'area del triangolo compreso tra le due curve in $v$-$t$!]
	[sol: Stessa velocità a $t = 4{,}5 \text{ s}$, quando la distanza è minima ($26{,}5 \text{ m}$): il leone non raggiunge la zebra.]

	> [!SVOLGIMENTO]
	> 1. *Stessa velocità.* Il leone raggiunge la velocità di crociera $v_L = 6{,}0 \cdot 3{,}0 = 18 \text{ m/s}$ a $t = 3{,}0 \text{ s}$; la zebra accelera fino a $20 \text{ m/s}$ a $t = 5{,}0 \text{ s}$. Le due curve $v$-$t$ si incrociano quando $4{,}0\,t = 18 \implies t = 4{,}5 \text{ s}$. Prima di $4{,}5 \text{ s}$ il leone è più veloce e la distanza diminuisce; dopo $4{,}5 \text{ s}$ la zebra è più veloce e la distanza aumenta: dunque a $t = 4{,}5 \text{ s}$ la distanza è **minima**.
	> 2. *Distanza minima.* A $t = 4{,}5 \text{ s}$ il leone ha percorso $s_L = \frac12(6)(3^2) + 18(1{,}5) = 27 + 27 = 54 \text{ m}$; la zebra è partita da $40 \text{ m}$ e ha percorso $\frac12(4)(4{,}5^2) = 40{,}5 \text{ m}$, arrivando a $80{,}5 \text{ m}$. La distanza minima è $80{,}5 - 54 = 26{,}5 \text{ m}$ (equivalente a $40 \text{ m}$ meno l'area del triangolo di vertici $(0,0)$, $(3, 18)$, $(4{,}5, 18)$, che vale $13{,}5 \text{ m}$).
9. **Due auto verso un ponte a senso unico [F+]** L'auto A viaggia verso est a $30 \text{ m/s}$ e l'auto B viaggia verso ovest a $20 \text{ m/s}$ sulla stessa strada rettilinea. Improvvisamente vedono davanti a loro un ponte a senso unico: quando iniziano a frenare contemporaneamente si trovano a $100 \text{ m}$ di distanza l'una dall'altra. La velocità dell'auto A diminuisce di $7{,}0 \text{ m/s}$ ogni secondo, quella dell'auto B di $9{,}0 \text{ m/s}$ ogni secondo. Le due auto si scontrano? Risolvi il problema in due modi: con le equazioni del moto e con i grafici. Prima risolvi, poi verifica con la simulazione. (Etkina, 2.85)
	```physics
	{
	  "xlim": [-5, 108],
	  "ylim": [0, 20],
	  "aspectRatio": "5:1",
	  "state": { "xA": 0, "vA": 30, "xB": 100, "vB": -20 },
	  "ode": {
	    "xA": "vA > 0 ? vA : 0",
	    "vA": "vA > 0 ? -7 : 0",
	    "xB": "vB < 0 ? vB : 0",
	    "vB": "vB < 0 ? 9 : 0"
	  },
	  "time": { "max": 4.6 },
	  "objects": [
	    { "id": "g", "type": "ground", "from": [-5, 2.5], "to": [108, 2.5] },
	    { "id": "A", "type": "car", "on": "g", "pos": "xA + 5", "posUnit": "m", "size": [8.5, 4.2], "color": "red1", "label": "A" },
	    { "id": "B", "type": "car", "on": "g", "pos": "xB + 5", "posUnit": "m", "size": [8.5, 4.2], "color": "blue", "label": "B" },
	    { "type": "velocity", "on": "A", "label": "\\vec v_A", "color": "red1" },
	    { "type": "velocity", "on": "B", "label": "\\vec v_B", "color": "blue" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "x_A", "value": "xA", "unit": "m", "digits": 1 },
	    { "label": "x_B", "value": "xB", "unit": "m", "digits": 1 },
	    { "label": "distanza", "value": "xB - xA", "unit": "m", "digits": 1 }
	  ],
	  "graphs": [
	    { "y": ["xA", "xB"], "legend": ["auto A", "auto B"], "label": "Posizione", "axisLabels": ["t (s)", "x (m)"], "colors": ["red1", "blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" },
	    { "y": ["vA", "vB"], "legend": ["auto A", "auto B"], "label": "Velocità", "axisLabels": ["t (s)", "v (m/s)"], "colors": ["red1", "blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" }
	  ]
	}
	```
	[hint: Calcola separatamente lo spazio di arresto di ciascuna auto: se la loro somma è minore di $100 \text{ m}$, le auto non si toccano (ma attenzione: se fosse maggiore di $100 \text{ m}$, servirebbe l'equazione di incontro perché l'urto avverrebbe prima che entrambe si fermino).]
	[sol: Non si scontrano: A si ferma dopo $64{,}3 \text{ m}$ (in $4{,}29 \text{ s}$), B dopo $22{,}2 \text{ m}$ (in $2{,}22 \text{ s}$); restano separate da circa $13{,}5 \text{ m}$.]

	> [!SVOLGIMENTO]
	> 1. *Con le equazioni.* Con origine nella posizione iniziale di A e asse verso est:
	>    - Auto A: $t_A = \frac{30}{7{,}0} \approx 4{,}29 \text{ s}$, spazio di frenata $d_A = \frac{v_{0A}^2}{2 a_A} = \frac{900}{14} \approx 64{,}3 \text{ m}$ (si ferma a $x_A = 64{,}3 \text{ m}$).
	>    - Auto B: $t_B = \frac{20}{9{,}0} \approx 2{,}22 \text{ s}$, spazio di frenata $d_B = \frac{v_{0B}^2}{2 a_B} = \frac{400}{18} \approx 22{,}2 \text{ m}$ (si ferma a $x_B = 100 - 22{,}2 = 77{,}8 \text{ m}$).
	>    Poiché $d_A + d_B = 86{,}5 \text{ m} < 100 \text{ m}$, le auto si fermano a $13{,}5 \text{ m}$ di distanza.
	> 2. *Con i grafici.* Nel grafico $v$-$t$ le aree dei due triangoli danno direttamente gli spostamenti ($+64{,}3 \text{ m}$ per A e $-22{,}2 \text{ m}$ per B); nel grafico $x$-$t$ le due parabole si appiattiscono orizzontalmente prima di intersecarsi.

### Caduta libera e lancio verticale

{:start="10"}
10. **Il test del righello [EE]** Per misurare il tuo tempo di reazione, un compagno tiene un righello verticale con lo zero tra le tue dita aperte e lo lascia cadere senza preavviso; tu lo afferri il prima possibile. In una prova afferri il righello alla tacca di $18 \text{ cm}$.
	- Calcola il tuo tempo di reazione.
	- Costruisci una tabella che converta la tacca letta (da $5$ a $30 \text{ cm}$, ogni $5 \text{ cm}$) nel tempo di reazione. Le tacche corrispondenti a intervalli di tempo uguali sono equidistanti? Perché?
	- Con quale velocità il righello passa tra le tue dita nell'istante in cui lo afferri?

	[sol: $t = \sqrt{2h/g} \approx 0{,}19 \text{ s}$; velocità circa $1{,}9 \text{ m/s}$. Le tacche non sono equidistanti: lo spazio percorso è proporzionale al quadrato del tempo.]

	> [!SVOLGIMENTO]
	> Da $h = \frac12 g t^2$ si ricava $t = \sqrt{2h/g}$ e $v = gt = \sqrt{2gh}$. Per $h = 0{,}18 \text{ m}$: $t = \sqrt{0{,}36/9{,}81} \approx 0{,}19 \text{ s}$ e $v \approx 1{,}9 \text{ m/s}$.
	>
	> | $h$ (cm) | $5$ | $10$ | $15$ | $20$ | $25$ | $30$ |
	> | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
	> | $t$ (s) | $0{,}10$ | $0{,}14$ | $0{,}17$ | $0{,}20$ | $0{,}23$ | $0{,}25$ |
	>
	> Le tacche corrispondenti a intervalli di tempo uguali si diradano verso l'alto perché $h \propto t^2$ (il righello cade sempre più veloce).
11. **Il gatto e il bicchiere [EE/F]** Il gatto di casa, guardandoti negli occhi, spinge lentamente un bicchiere fino al bordo del tavolo, alto $80 \text{ cm}$, e lo lascia cadere.
	- Quanto tempo hai per afferrare il bicchiere prima che tocchi il pavimento? Con quale velocità lo tocca?
	- Rappresenta il diagramma del moto del bicchiere (posizioni ogni $0{,}05 \text{ s}$) e i grafici posizione-tempo, velocità-tempo e accelerazione-tempo.
	- Il gatto, soddisfatto, ripete l'esperimento da una mensola alta il doppio. Il tempo di caduta raddoppia? E la velocità all'impatto?

	[hint: Esprimi $t$ e $v$ in funzione dell'altezza $h$ e sostituisci $2h$ al posto di $h$.]
	[sol: $t \approx 0{,}40 \text{ s}$, $v \approx 4{,}0 \text{ m/s}$; da altezza doppia tempo e velocità aumentano di un fattore $\sqrt2$.]

	> [!SVOLGIMENTO]
	> 1. Per $h = 0{,}80 \text{ m}$: $t = \sqrt{\frac{2h}{g}} = \sqrt{\frac{1{,}60}{9{,}81}} \approx 0{,}40 \text{ s}$; $v = gt = \sqrt{2gh} \approx 4{,}0 \text{ m/s}$.
	> 2. Raddoppiando l'altezza ($h' = 2h$): $t' = \sqrt{\frac{2(2h)}{g}} = \sqrt{2}\,t \approx 0{,}57 \text{ s}$ e $v' = \sqrt{2g(2h)} = \sqrt{2}\,v \approx 5{,}6 \text{ m/s}$. Non raddoppiano perché sia $t$ sia $v$ crescono come $\sqrt{h}$.
12. **Il salto della pulce [F]** Una pulce salta verticalmente fino a $20 \text{ cm}$ di altezza; la fase di spinta delle zampe dura circa $1{,}0 \text{ ms}$, durante la quale il corpo della pulce si solleva di circa $1 \text{ mm}$.
	- Con quale velocità la pulce lascia il terreno? Ricavala dall'area sotto il grafico velocità-tempo della fase di volo.
	- Calcola l'accelerazione media della pulce durante la spinta ed esprimila come multiplo di $g$. Confrontala con l'accelerazione massima sopportabile da un pilota di caccia (circa $9g$).
	- Rappresenta il grafico velocità-tempo e il grafico accelerazione-tempo di tutto il salto (spinta, salita e ricaduta), anche se non in scala.

	[hint: Nella fase di salita libera la pulce impiega $t_{\text{sal}} = v_0/g$ per fermarsi e l'area del triangolo sotto $v$-$t$ è $\frac12 v_0 t_{\text{sal}} = \frac{v_0^2}{2g} = h$.]
	[sol: $v_0 \approx 2{,}0 \text{ m/s}$; accelerazione media circa $2{,}0 \times 10^3 \text{ m/s}^2$, cioè circa $200\,g$ (oltre venti volte quella di un pilota di caccia).]

	> [!SVOLGIMENTO]
	> 1. *Velocità di decollo.* Dall'area del triangolo in salita, $h = \frac{v_0^2}{2g}$, si ottiene $v_0 = \sqrt{2gh} = \sqrt{2 \cdot 9{,}81 \cdot 0{,}20} \approx 1{,}98 \text{ m/s} \approx 2{,}0 \text{ m/s}$.
	> 2. *Accelerazione durante la spinta.* In $\Delta t = 1{,}0 \times 10^{-3} \text{ s}$ la velocità passa da $0$ a $2{,}0 \text{ m/s}$:
	>    $$a_m = \frac{\Delta v}{\Delta t} = \frac{2{,}0}{1{,}0 \times 10^{-3}} = 2{,}0 \times 10^3 \text{ m/s}^2 \approx 204\,g \, .$$
	>    Controllo di coerenza: con accelerazione costante $2{,}0 \times 10^3 \text{ m/s}^2$ per $1{,}0 \text{ ms}$, lo spostamento in spinta è $\frac12 a_m \Delta t^2 = 1{,}0 \text{ mm}$, in pieno accordo con il dato del problema!
13. **Il rimbalzo della pallina da tennis [F]** Oliver lascia cadere una pallina da tennis da una certa altezza su un pavimento di cemento. Il grafico mostra la velocità $v_y$ della pallina dall'istante del rilascio fino a quando raggiunge l'altezza massima dopo il primo rimbalzo. (Etkina, 2.75)
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.05, 1.05],
	  "ylim": [-5.4, 4.4],
	  "xStep": 0.2,
	  "xStepSecondary": 0.1,
	  "yStep": 1,
	  "axisLabels": ["t", "$v_y$"],
	  "axisUnitMeasures": ["s", "m/s"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "-9.8*x", "domain": [0, 0.5], "color": "red1" },
	    { "fn": "-4.9 + 84*(x - 0.5)", "domain": [0.5, 0.6], "color": "red1" },
	    { "fn": "3.5 - 9.8*(x - 0.6)", "domain": [0.6, 0.957], "color": "red1" }
	  ]
	}
	```
	- Come è orientato l'asse $y$: verso l'alto o verso il basso? Come lo capisci?
	- Determina l'altezza iniziale da cui viene lasciata cadere la pallina e l'altezza massima raggiunta dopo il rimbalzo.
	- Determina la velocità media (in modulo) della pallina durante la caduta, e l'accelerazione media durante il contatto con il pavimento.

	[hint: Durante la caduta libera $v_y$ diventa negativa e decresce con pendenza $-9{,}8 \text{ m/s}^2$. Le altezze si ricavano dalle aree dei due triangoli.]
	[sol: Asse $y$ verso l'alto; altezza iniziale circa $1{,}2 \text{ m}$, altezza di rimbalzo circa $0{,}63 \text{ m}$; velocità media in caduta circa $2{,}5 \text{ m/s}$, accelerazione media durante l'urto $+84 \text{ m/s}^2$.]

	> [!SVOLGIMENTO]
	> 1. *Orientazione dell'asse.* Mentre la pallina cade, $v_y$ è negativa e la pendenza è $-9{,}8 \text{ m/s}^2$: dunque l'asse $y$ è orientato **verso l'alto**.
	> 2. *Altezze tramite le aree.*
	>    - Caduta ($0 \to 0{,}50 \text{ s}$, fino a $v_y = -4{,}9 \text{ m/s}$): area $\Delta y_1 = -\frac12 \cdot 0{,}50 \cdot 4{,}9 \approx -1{,}23 \text{ m}$, quindi $h_i \approx 1{,}2 \text{ m}$.
	>    - Salita dopo il rimbalzo ($0{,}60 \to 0{,}96 \text{ s}$, da $v_y = +3{,}5 \text{ m/s}$ a $0$): area $\Delta y_2 = +\frac12 \cdot 0{,}36 \cdot 3{,}5 \approx +0{,}63 \text{ m}$, quindi $h_f \approx 0{,}63 \text{ m}$.
	> 3. *Velocità media e urto.* In caduta $v_m = \frac{0 + 4{,}9}{2} \approx 2{,}45 \text{ m/s}$. Durante il contatto ($0{,}50 \to 0{,}60 \text{ s}$, $\Delta t = 0{,}10 \text{ s}$), $a_{\text{urto}} = \frac{3{,}5 - (-4{,}9)}{0{,}10} = +84 \text{ m/s}^2$ (circa $8{,}6\,g$ verso l'alto).
	> ```physics
	> {
	>   "xlim": [0, 3.2],
	>   "ylim": [0, 1.6],
	>   "aspectRatio": "2:1",
	>   "state": { "y": 1.325, "v": 0 },
	>   "ode": { "y": "v", "v": "-g" },
	>   "events": [{ "when": "y <= 0.1 && v < 0", "set": { "v": "-0.714*v" } }],
	>   "time": { "max": 0.86 },
	>   "caption": "Simulazione del rimbalzo modellato come istantaneo (stessa quota iniziale e di rimbalzo).",
	>   "objects": [
	>     { "type": "ground", "y": 0 },
	>     { "id": "B", "type": "ball", "at": [1.5, "y"], "radius": 0.1, "color": "green" },
	>     { "type": "velocity", "on": "B", "label": "\\vec v" },
	>     { "type": "ghosts", "of": "B", "every": 0.1, "opacity": 0.35 }
	>   ],
	>   "readouts": [
	>     "t",
	>     { "label": "h", "value": "y - 0.1", "unit": "m", "digits": 2 },
	>     { "label": "v_y", "value": "v", "unit": "m/s", "digits": 1 }
	>   ],
	>   "graphs": [
	>     { "y": "v", "label": "Velocità", "axisLabels": ["t (s)", "v_y (m/s)"], "colors": ["red1"], "aspectRatio": "2:1", "fill": { "upTo": "now", "signed": true, "hatch": true }, "position": "right" }
	>   ]
	> }
	> ```
14. **Quanto è profondo il pozzo? [PD]** Lasci cadere un sasso in un pozzo e senti il rumore del tonfo $2{,}50 \text{ s}$ dopo.
	- Stima la profondità del pozzo trascurando il tempo impiegato dal suono a risalire.
	- Calcola il tempo impiegato dal suono a risalire la profondità stimata, correggi il tempo di caduta e ricalcola la profondità. Ripeti il procedimento finché il risultato non cambia più in modo apprezzabile.
	- Di quale percentuale avresti sbagliato trascurando la velocità del suono? Per pozzi più profondi l'errore aumenta o diminuisce? Spiega.

	[hint: Il tempo totale misurato è $T = t_{\text{caduta}} + t_{\text{suono}} = \sqrt{2h/g} + h/v_s$.]
	[sol: Stima iniziale $30{,}7 \text{ m}$; valore corretto circa $28{,}6 \text{ m}$ (errore di circa il $7\%$, che aumenta con la profondità).]

	> [!SVOLGIMENTO]
	> 1. *Prima stima* ($t_c \approx 2{,}50 \text{ s}$): $h_0 = \frac12 (9{,}81)(2{,}50)^2 \approx 30{,}66 \text{ m}$.
	> 2. *Iterazione:*
	>    - $t_{s,1} = \frac{30{,}66}{340} \approx 0{,}090 \text{ s} \implies t_{c,1} = 2{,}410 \text{ s} \implies h_1 = \frac12 (9{,}81)(2{,}410)^2 \approx 28{,}49 \text{ m}$.
	>    - $t_{s,2} = \frac{28{,}49}{340} \approx 0{,}084 \text{ s} \implies t_{c,2} = 2{,}416 \text{ s} \implies h_2 = \frac12 (9{,}81)(2{,}416)^2 \approx 28{,}63 \text{ m}$.
	>    - $t_{s,3} = \frac{28{,}63}{340} \approx 0{,}084 \text{ s} \implies h_3 \approx 28{,}63 \text{ m}$ (converge!).
	> 3. *Errore.* $(30{,}66 - 28{,}63)/28{,}63 \approx 7{,}1\%$. Per pozzi più profondi il rapporto $t_s / t_c \propto h / \sqrt{h} = \sqrt{h}$ cresce, quindi trascurare il suono produce un errore percentuale sempre maggiore.
15. **L'ascensore e lo smartphone [PD]** Con l'app *phyphox* (accelerazione lineare, senza $g$) misuri la componente verticale dell'accelerazione di un ascensore che parte da fermo dal piano terra. Il grafico (semplificato) è il seguente.
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.5, 16.5],
	  "ylim": [-1.5, 1.5],
	  "xStep": 2,
	  "yStep": 0.5,
	  "axisLabels": ["t", "a"],
	  "axisUnitMeasures": ["s", "m/s²"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "0", "domain": [0, 1], "color": "red1" },
	    { "fn": "1", "domain": [1, 3], "color": "red1" },
	    { "fn": "0", "domain": [3, 13], "color": "red1" },
	    { "fn": "-1", "domain": [13, 15], "color": "red1" },
	    { "fn": "0", "domain": [15, 16], "color": "red1" }
	  ]
	}
	```
	- L'ascensore sale o scende? Rappresenta il grafico velocità-tempo e indica la velocità massima.
	- Sapendo che ogni piano è alto $3{,}0 \text{ m}$, a quale piano arriva l'ascensore?
	- Rappresenta il grafico posizione-tempo e il diagramma del moto. Indica gli intervalli in cui l'ascensore accelera, si muove a velocità costante e rallenta.

	[hint: Ricava prima $v(t)$ come area progressiva sotto il grafico $a$-$t$, poi ricava il dislivello come area del trapezio sotto il grafico $v$-$t$.]
	[sol: Sale; velocità massima $2{,}0 \text{ m/s}$; dislivello $24 \text{ m}$, cioè l'ottavo piano.]

	> [!SVOLGIMENTO]
	> 1. *Velocità.* Tra $1$ e $3 \text{ s}$ l'area sotto $a$-$t$ è $+1{,}0 \cdot 2{,}0 = +2{,}0 \text{ m/s}$ (l'ascensore sale); tra $3$ e $13 \text{ s}$ mantiene $v = 2{,}0 \text{ m/s}$; tra $13$ e $15 \text{ s}$ l'area è $-2{,}0 \text{ m/s}$ e l'ascensore si ferma.
	> 2. *Dislivello.* L'area del trapezio sotto $v$-$t$ (basi $14 \text{ s}$ e $10 \text{ s}$, altezza $2{,}0 \text{ m/s}$) vale $\Delta y = \frac{14 + 10}{2} \cdot 2{,}0 = 24 \text{ m}$, pari a $24 / 3{,}0 = 8$ piani sopra il piano terra.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Velocità $v(t)$", "Posizione $y(t)$"],
	>   "plots": [
	>     {
	>       "aspectRatio": "3:2", "xlim": [-0.5, 16.5], "ylim": [-0.3, 2.5], "xStep": 2, "yStep": 0.5,
	>       "axisLabels": ["t (s)", "v (m/s)"],
	>       "data": [
	>         { "fn": "x < 1 ? 0 : (x < 3 ? x - 1 : (x < 13 ? 2 : (x < 15 ? 2 - (x - 13) : 0)))", "domain": [0, 16], "color": "blue", "fill": { "range": [1, 15], "color": "blue", "opacity": 0.16, "hatch": true } }
	>       ]
	>     },
	>     {
	>       "aspectRatio": "3:2", "xlim": [-0.5, 16.5], "ylim": [-2, 27], "xStep": 2, "yStep": 5,
	>       "axisLabels": ["t (s)", "y (m)"],
	>       "data": [
	>         { "fn": "x < 1 ? 0 : (x < 3 ? 0.5*(x - 1)^2 : (x < 13 ? 2 + 2*(x - 3) : (x < 15 ? 22 + 2*(x - 13) - 0.5*(x - 13)^2 : 24)))", "domain": [0, 16], "color": "red1" }
	>       ]
	>     }
	>   ]
	> }
	> ```
16. **I palloncini d'acqua dall'hotel [PD]** Alcuni ospiti di un hotel stanno facendo cadere dei palloncini d'acqua dalla loro finestra verso il marciapiede. Un palloncino impiega $0{,}15 \text{ s}$ per attraversare la tua finestra, alta $1{,}6 \text{ m}$. A quanti metri sopra il bordo superiore della tua finestra (e indicativamente a quale piano superiore) dovrebbe andare a cercare il personale di sicurezza? Indica le ipotesi fatte. (Etkina, 2.80)
	[hint: Durante i $0{,}15 \text{ s}$ davanti alla tua finestra il palloncino cade con accelerazione $g$ partendo da una velocità incognita $v_{\text{alto}}$: scrivi $h_{\text{fin}} = v_{\text{alto}} \Delta t + \frac12 g \Delta t^2$.]
	[sol: Circa $5{,}0 \text{ m}$ sopra il bordo superiore della tua finestra, cioè circa $2$ piani più in alto (assumendo palloncini lasciati cadere da fermi, resistenza dell'aria trascurabile e circa $3 \text{ m}$ per piano).]

	> [!SVOLGIMENTO]
	> 1. *Velocità al bordo superiore della finestra.* Con asse verso il basso:
	>    $$1{,}6 = v_{\text{alto}} (0{,}15) + \frac{1}{2}(9{,}81)(0{,}15)^2 = 0{,}15\,v_{\text{alto}} + 0{,}110 \implies v_{\text{alto}} = \frac{1{,}490}{0{,}15} \approx 9{,}93 \text{ m/s} \, .$$
	> 2. *Altezza di caduta sopra il bordo superiore.* Se il palloncino è lasciato cadere da fermo:
	>    $$H = \frac{v_{\text{alto}}^2}{2g} = \frac{9{,}93^2}{2 \cdot 9{,}81} \approx 5{,}03 \text{ m} \, .$$
	>    Considerando circa $3 \text{ m}$ per piano e circa $1 \text{ m}$ dal davanzale al pavimento, la finestra di lancio è circa $2$ piani più in alto della tua. Verifica nella simulazione cambiando l'altezza di rilascio $H$!
	> ```physics
	> {
	>   "xlim": [0, 6],
	>   "ylim": [0, 10.5],
	>   "aspectRatio": "4:3",
	>   "cssWidth": "380px",
	>   "params": {
	>     "H": { "val": 5.03, "min": 2, "max": 7, "step": 0.1, "unit": "m", "label": "H sopra finestra" }
	>   },
	>   "time": { "max": 1.4, "stopWhen": "3.0 + H - g*t^2/2 < 0.2" },
	>   "objects": [
	>     { "type": "ground", "y": 0 },
	>     { "type": "wall", "at": [1.8, 0], "height": 10.2, "side": "left" },
	>     { "type": "block", "at": [1.8, 2.2], "size": [0.28, 1.6], "color": "blue", "fill": "blue", "opacity": 0.45 },
	>     { "type": "label", "at": [1.8, 2.2], "anchor": "right", "labelOffset": [-12, 0], "text": "finestra", "color": "blue" },
	>     { "type": "path", "points": [[1.8, 3.0], [4.5, 3.0]], "dash": "4 4", "color": "blue" },
	>     { "type": "path", "points": [[1.8, 1.4], [4.5, 1.4]], "dash": "4 4", "color": "blue" },
	>     { "id": "P", "type": "ball", "at": [2.7, "3.0 + H - g*t^2/2"], "radius": 0.34, "color": "red1" },
	>     { "type": "velocity", "on": "P", "label": "\\vec v", "labelOffset": [16, 0] },
	>     { "type": "dimension", "from": [4.3, 3.0], "to": [4.3, "3.0 + H"], "offset": 0.2, "label": "H" }
	>   ],
	>   "readouts": [
	>     "t",
	>     { "label": "y", "value": "3.0 + H - g*t^2/2", "unit": "m", "digits": 2 },
	>     { "label": "Δt finestra", "value": "sqrt(2*(H + 1.6)/g) - sqrt(2*H/g)", "unit": "s", "digits": 3 }
	>   ]
	> }
	> ```

### Problemi grafici e interattivi

{:start="17"}
17. **La navetta del campus [E]** Il grafico rappresenta la velocità di una navetta elettrica lungo un viale rettilineo durante una breve manovra di $14 \text{ s}$.
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.5, 14.6],
	  "ylim": [-4.8, 6.8],
	  "xStep": 2,
	  "xStepSecondary": 1,
	  "yStep": 2,
	  "yStepSecondary": 1,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["s", "m/s"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "3*x", "domain": [0, 2], "color": "red1" },
	    { "fn": "6", "domain": [2, 6], "color": "red1" },
	    { "fn": "6 - 3*(x - 6)", "domain": [6, 8], "color": "red1" },
	    { "fn": "0", "domain": [8, 10], "color": "red1" },
	    { "fn": "-2*(x - 10)", "domain": [10, 12], "color": "red1" },
	    { "fn": "-4 + 2*(x - 12)", "domain": [12, 14], "color": "red1" },
	    { "points": [[0, 0], [2, 6], [6, 6], [8, 0], [10, 0], [12, -4], [14, 0]], "radius": 3.5, "fillColor": "red1" }
	  ]
	}
	```
	- Determina l'accelerazione della navetta in ciascuno dei sei tratti e traccia il grafico accelerazione-tempo.
	- Calcola lo spostamento totale, la distanza totale percorsa e la velocità media tra $0$ e $14 \text{ s}$.
	- In quale intervallo di tempo la navetta si trova alla massima distanza dal punto di partenza e quanto vale tale distanza?

	[sol: Accelerazioni $+3, 0, -3, 0, -2, +2 \text{ m/s}^2$; spostamento $+28 \text{ m}$, distanza percorsa $44 \text{ m}$, velocità media $2{,}0 \text{ m/s}$; distanza massima $36 \text{ m}$ tra $t = 8 \text{ s}$ e $t = 10 \text{ s}$.]

	> [!SVOLGIMENTO]
	> 1. *Accelerazioni (pendenze di $v$-$t$):* $[0,2]: +3{,}0 \text{ m/s}^2$; $[2,6]: 0$; $[6,8]: -3{,}0 \text{ m/s}^2$; $[8,10]: 0$; $[10,12]: -2{,}0 \text{ m/s}^2$; $[12,14]: +2{,}0 \text{ m/s}^2$.
	> 2. *Aree con segno:*
	>    - Trapezio positivo ($0 \to 8 \text{ s}$): $\Delta s_+ = \frac{8 + 4}{2} \cdot 6 = +36 \text{ m}$ (raggiunto a $t = 8 \text{ s}$ e mantenuto durante la sosta fino a $t = 10 \text{ s}$).
	>    - Triangolo negativo ($10 \to 14 \text{ s}$): $\Delta s_- = -\frac{4 \cdot 4}{2} = -8 \text{ m}$.
	>    - Spostamento totale $\Delta s = 36 - 8 = +28 \text{ m}$; distanza percorsa $36 + 8 = 44 \text{ m}$; velocità media $v_m = \frac{28}{14} = 2{,}0 \text{ m/s}$.
	>
	> Sposta lo slider $T$ qui sotto per osservare l'area con segno accumulata fino all'istante $T$.
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [-0.5, 14.6],
	>   "ylim": [-4.8, 6.8],
	>   "xStep": 2,
	>   "yStep": 2,
	>   "axisLabels": ["t (s)", "v (m/s)"],
	>   "params": { "T": { "val": 14, "min": 0, "max": 14, "step": 0.5, "label": "fino a T (s)" } },
	>   "data": [
	>     {
	>       "fn": "x < 2 ? 3*x : (x < 6 ? 6 : (x < 8 ? 6 - 3*(x - 6) : (x < 10 ? 0 : (x < 12 ? -2*(x - 10) : -4 + 2*(x - 12)))))",
	>       "domain": [0, 14],
	>       "color": "blue",
	>       "fill": { "range": [0, "T"], "signed": true, "hatch": true }
	>     }
	>   ]
	> }
	> ```
18. **Slitta sul piano inclinato [EE]** Una slitta parte da ferma in cima a un piano inclinato lungo $8{,}0 \text{ m}$ e inclinato di $\alpha = 30^\circ$ rispetto all'orizzontale. In assenza di attrito, l'accelerazione lungo il piano vale $a = g \sin\alpha$; con attrito dinamico di coefficiente $\mu$ vale $a = g(\sin\alpha - \mu\cos\alpha)$. Calcola prima i risultati, poi avvia la simulazione e scopri i valori nascosti.
	```physics
	{
	  "xlim": [0, 9.6],
	  "ylim": [0, 5.4],
	  "aspectRatio": "5:2",
	  "magnitudes": "solve",
	  "params": {
	    "alpha": { "val": 30, "min": 15, "max": 40, "step": 1, "unit": "deg", "label": "α" },
	    "mu": { "val": 0, "min": 0, "max": 0.5, "step": 0.05, "label": "μ" }
	  },
	  "time": { "max": 3.5 },
	  "controls": [{ "type": "reveal", "label": "Mostra i valori", "targets": ["type:readout"] }],
	  "objects": [
	    { "type": "ground", "y": 0.3 },
	    { "id": "s", "type": "slope", "at": [0.6, 0.3], "angle": "alpha", "length": 8.8 },
	    { "id": "A", "type": "block", "on": "s", "pos": 8.35, "posUnit": "m", "size": [0.7, 0.45], "mass": 2, "mu": "mu", "forces": "auto", "override": { "*": { "hidden": true } }, "color": "red1" },
	    { "type": "velocity", "on": "A", "label": "\\vec v" },
	    { "type": "ghosts", "of": "A", "every": 0.5, "opacity": 0.35, "labels": "t" },
	    { "type": "angle", "of": "s", "label": "\\alpha" }
	  ],
	  "readouts": [
	    { "label": "t", "value": "t", "unit": "s", "digits": 2, "hidden": true },
	    { "label": "|a|", "value": "A.acc", "unit": "m/s²", "digits": 2, "hidden": true },
	    { "label": "v", "value": "A.speed", "unit": "m/s", "digits": 2, "hidden": true }
	  ]
	}
	```
	- Con $\alpha = 30^\circ$ e $\mu = 0$, calcola l'accelerazione della slitta, il tempo impiegato per percorrere $8{,}0 \text{ m}$ fino alla base e la velocità raggiunta alla base.
	- Avvia la simulazione e osserva le posizioni stroboscopiche ogni $0{,}5 \text{ s}$: confronta gli spazi percorsi nei primi tre intervalli da $0{,}5 \text{ s}$ con la legge di Galileo ($1 : 3 : 5$).
	- Porta lo slider a $\mu = 0{,}25$: calcola la nuova accelerazione, il nuovo tempo di discesa e la velocità finale, poi verifica con i valori della simulazione.

	[sol: Con $\mu = 0$: $a \approx 4{,}91 \text{ m/s}^2$, $t \approx 1{,}81 \text{ s}$, $v \approx 8{,}86 \text{ m/s}$. Con $\mu = 0{,}25$: $a \approx 2{,}78 \text{ m/s}^2$, $t \approx 2{,}40 \text{ s}$, $v \approx 6{,}67 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> 1. *Senza attrito ($\mu = 0$):* $a = 9{,}81 \cdot \sin 30^\circ = 4{,}905 \text{ m/s}^2$. Da $L = \frac12 a t^2$ si ricava $t = \sqrt{\frac{2 \cdot 8{,}0}{4{,}905}} \approx 1{,}81 \text{ s}$ e $v = a t \approx 8{,}86 \text{ m/s}$. Nei primi tre intervalli da $0{,}5 \text{ s}$ la slitta percorre $0{,}61 \text{ m}$, $1{,}84 \text{ m}$ ($3\times$) e $3{,}07 \text{ m}$ ($5\times$).
	> 2. *Con attrito ($\mu = 0{,}25$):* $a' = 9{,}81(\sin 30^\circ - 0{,}25 \cos 30^\circ) \approx 2{,}78 \text{ m/s}^2$, $t' = \sqrt{\frac{16{,}0}{2{,}78}} \approx 2{,}40 \text{ s}$, $v' = a' t' \approx 6{,}67 \text{ m/s}$.
19. **Inseguimento sul rettilineo e cambio di riferimento [F]** All'istante $t = 0$ uno scooter $S$ passa per il punto $x_0 = 24 \text{ m}$ muovendosi a velocità costante $v_S = 10 \text{ m/s}$. Nello stesso istante un'auto $A$ parte da ferma dall'origine $x = 0$ con accelerazione costante $a_A = 2{,}0 \text{ m/s}^2$ nello stesso verso. Il grafico riporta le velocità dei due veicoli in funzione del tempo.
	```matephis
	{
	  "aspectRatio": "5:2",
	  "xlim": [-0.5, 13.5],
	  "ylim": [-1, 26],
	  "xStep": 2,
	  "xStepSecondary": 1,
	  "yStep": 5,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["s", "m/s"],
	  "axisLabelStyle": "italic",
	  "legend": true,
	  "data": [
	    { "fn": "10", "domain": [0, 13], "color": "blue", "label": "scooter $S$" },
	    { "fn": "2*x", "domain": [0, 13], "color": "red1", "label": "auto $A$" }
	  ]
	}
	```
	- Ragionando solo sul grafico $v$-$t$ (senza scrivere ancora la legge oraria parabolica), individua l'istante in cui la distanza tra l'auto e lo scooter è massima e calcola quanto vale tramite le aree.
	- Scrivi le leggi orarie $x_A(t)$ e $x_S(t)$ e determina l'istante e la posizione del sorpasso, nonché la velocità dell'auto in quell'istante.
	- Avvia la simulazione qui sotto e usa il pulsante per cambiare sistema di riferimento (dalla strada allo scooter): descrivi il moto dell'auto visto dal guidatore dello scooter e spiega perché il punto di inversione coincide con l'istante di distanza massima.

	```physics
	{
	  "frames": { "strada": null, "scooter": { "of": "S", "label": "scooter" } },
	  "controls": [{ "type": "frame-toggle" }],
	  "xlim": [-10, 165],
	  "ylim": [0, 25],
	  "aspectRatio": "5:1",
	  "time": { "max": 13 },
	  "objects": [
	    { "id": "g", "type": "ground", "from": [-80, 3], "to": [340, 3] },
	    { "id": "A", "type": "car", "on": "g", "pos": "t^2 + 80", "posUnit": "m", "size": [11, 5.2], "color": "red1", "label": "A" },
	    { "id": "S", "type": "cart", "on": "g", "pos": "24 + 10*t + 80", "posUnit": "m", "size": [9.5, 4.6], "color": "blue", "label": "S" },
	    { "type": "velocity", "on": "A", "label": "\\vec v_A", "color": "red1" },
	    { "type": "velocity", "on": "S", "label": "\\vec v_S", "color": "blue" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "x_S − x_A", "value": "24 + 10*t - t^2", "unit": "m", "digits": 1 },
	    { "label": "v_A − v_S", "value": "2*t - 10", "unit": "m/s", "digits": 1 }
	  ],
	  "graphs": [
	    { "y": ["t^2", "24 + 10*t"], "legend": ["auto A", "scooter S"], "label": "Posizione (strada)", "axisLabels": ["t (s)", "x (m)"], "colors": ["red1", "blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" },
	    { "y": "t^2 - (24 + 10*t)", "label": "Posizione di A rispetto a S", "axisLabels": ["t (s)", "x' (m)"], "colors": ["red1"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" }
	  ]
	}
	```
	[hint: Tra $0$ e $5 \text{ s}$ lo scooter è più veloce dell'auto e aumenta il proprio vantaggio di un'area triangolare nel grafico $v$-$t$.]
	[sol: Distanza massima $49 \text{ m}$ a $t = 5{,}0 \text{ s}$; sorpasso a $t = 12 \text{ s}$, $x = 144 \text{ m}$, con $v_A = 24 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> 1. *Distanza massima dal grafico $v$-$t$.* Le due curve si incrociano a $t = 5{,}0 \text{ s}$ ($2t = 10$). Prima di $5{,}0 \text{ s}$ lo scooter guadagna un ulteriore vantaggio pari all'area del triangolo compreso tra le due rette: $\frac12 \cdot 5{,}0 \cdot 10 = 25 \text{ m}$. Aggiungendo i $24 \text{ m}$ iniziali, la distanza massima è $d_{\max} = 24 + 25 = 49 \text{ m}$.
	> 2. *Sorpasso.* $x_A(t) = t^2$ e $x_S(t) = 24 + 10t$. Imponendo $t^2 = 24 + 10t \iff t^2 - 10t - 24 = 0 \iff (t - 12)(t + 2) = 0$, si trova $t = 12 \text{ s}$, $x = 144 \text{ m}$ e $v_A(12) = 24 \text{ m/s}$.
	> 3. *Riferimento dello scooter.* Rispetto allo scooter, l'auto parte a $x_0' = -24 \text{ m}$ con velocità iniziale $v_0' = -10 \text{ m/s}$ (si allontana all'indietro!) e accelerazione costante $+2{,}0 \text{ m/s}^2$: si ferma per un istante nel punto più arretrato ($x' = -49 \text{ m}$ a $t = 5 \text{ s}$, quando $v' = 0 \iff v_A = v_S$) e poi accelera in avanti fino a raggiungere lo scooter ($x' = 0$) a $t = 12 \text{ s}$.
20. **Accelerazione variabile e simmetria delle aree [F+]** Per garantire il comfort dei passeggeri, un treno metropolitano che parte da fermo non cambia bruscamente accelerazione: la sua accelerazione $a(t)$ cresce linearmente fino a $2{,}0 \text{ m/s}^2$, resta costante e poi torna linearmente a zero secondo il grafico seguente.
	```matephis
	{
	  "aspectRatio": "5:2",
	  "xlim": [-0.5, 18.8],
	  "ylim": [-0.3, 2.5],
	  "xStep": 2,
	  "xStepSecondary": 1,
	  "yStep": 0.5,
	  "axisLabels": ["t", "a"],
	  "axisUnitMeasures": ["s", "m/s²"],
	  "axisLabelStyle": "italic",
	  "data": [
	    { "fn": "0.5*x", "domain": [0, 4], "color": "red1" },
	    { "fn": "2", "domain": [4, 10], "color": "red1" },
	    { "fn": "2 - 0.5*(x - 10)", "domain": [10, 14], "color": "red1" },
	    { "fn": "0", "domain": [14, 18], "color": "red1" },
	    { "points": [[0, 0], [4, 2], [10, 2], [14, 0], [18, 0]], "radius": 3.5, "fillColor": "red1" }
	  ]
	}
	```
	- Calcola la velocità del treno agli istanti $t = 4, 10, 14$ e $18 \text{ s}$ utilizzando le aree sotto il grafico $a$-$t$.
	- Traccia qualitativamente il grafico velocità-tempo $v(t)$, specificando in quali intervalli è curvo (e con quale concavità) e in quali è rettilineo.
	- Senza usare integrali, determina lo spostamento **esatto** del treno tra $0$ e $18 \text{ s}$ sfruttando la simmetria tra le due zone curve del grafico $v$-$t$.

	[hint: La curva $v(t)$ tra $0$ e $4 \text{ s}$ ha la stessa forma della curva tra $10$ e $14 \text{ s}$, ma ribaltata: l'area sotto la prima compensa esattamente lo «spicchio mancante» sopra la seconda fino alla retta $v = 20 \text{ m/s}$!]
	[sol: $v(4) = 4{,}0 \text{ m/s}$, $v(10) = 16 \text{ m/s}$, $v(14) = v(18) = 20 \text{ m/s}$; spostamento esatto $\Delta s = 220 \text{ m}$.]

	> [!SVOLGIMENTO]
	> 1. *Velocità dalle aree sotto $a$-$t$:*
	>    - $0 \to 4 \text{ s}$: triangolo di area $\frac12 \cdot 4 \cdot 2 = 4{,}0 \text{ m/s} \implies v(4) = 4{,}0 \text{ m/s}$ (arco di parabola con concavità verso l'alto perché $a$ cresce).
	>    - $4 \to 10 \text{ s}$: rettangolo di area $6 \cdot 2 = 12 \text{ m/s} \implies v(10) = 16 \text{ m/s}$ (tratto rettilineo di pendenza $2{,}0 \text{ m/s}^2$).
	>    - $10 \to 14 \text{ s}$: triangolo di area $\frac12 \cdot 4 \cdot 2 = 4{,}0 \text{ m/s} \implies v(14) = 20 \text{ m/s}$ (arco di parabola con concavità verso il basso perché $a$ decresce).
	>    - $14 \to 18 \text{ s}$: $a = 0 \implies v(18) = 20 \text{ m/s}$ (retta orizzontale).
	> 2. *Spostamento esatto per simmetria:*
	>    - Sul tratto rettilineo $[4, 10]\text{ s}$, area del trapezio: $\Delta s_2 = \frac{4 + 16}{2} \cdot 6 = 60 \text{ m}$.
	>    - Sul tratto costante $[14, 18]\text{ s}$, area del rettangolo: $\Delta s_4 = 20 \cdot 4 = 80 \text{ m}$.
	>    - Nei due tratti curvi $[0, 4]\text{ s}$ e $[10, 14]\text{ s}$, le rampe di accelerazione sono simmetriche: lo spicchio sotto la curva in $[0, 4]$ ha la stessa area dello spicchio mancante tra la curva e la quota $20 \text{ m/s}$ in $[10, 14]$. Sommando le due aree si ottiene quindi esattamente un rettangolo $4 \text{ s} \times 20 \text{ m/s} = 80 \text{ m}$!
	>    - Totale esatto: $\Delta s = 60 + 80 + 80 = 220 \text{ m}$.
	>
	> Aumenta il numero di rettangoli $n$ nello strumento qui sotto per verificare numericamente il valore $220 \text{ m}$.
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [-0.5, 18.8],
	>   "ylim": [-1, 22.5],
	>   "xStep": 2,
	>   "yStep": 4,
	>   "axisLabels": ["t (s)", "v (m/s)"],
	>   "params": { "n": { "val": 9, "min": 3, "max": 90, "step": 3, "label": "rettangoli n" } },
	>   "data": [
	>     {
	>       "fn": "x < 4 ? 0.25*x^2 : (x < 10 ? 4 + 2*(x - 4) : (x < 14 ? 16 + 2*(x - 10) - 0.25*(x - 10)^2 : 20))",
	>       "domain": [0, 18],
	>       "color": "summer4",
	>       "riemann": { "n": "n", "range": [0, 18], "rule": "mid", "showValue": true, "valueLabel": "\\Delta s \\approx" }
	>     }
	>   ]
	> }
	> ```
21. **Andata e ritorno sul piano inclinato con attrito [PD]** Un blocco viene lanciato verso l'alto lungo un piano inclinato di $\alpha = 30^\circ$ con velocità iniziale $v_0 = 6{,}0 \text{ m/s}$. Tra blocco e piano c'è un attrito di coefficiente $\mu = 0{,}25$ (sia statico sia dinamico): in salita l'attrito si somma alla componente del peso e frena il blocco con accelerazione di modulo $a_{\text{sal}} = g(\sin\alpha + \mu\cos\alpha)$; in discesa si oppone al moto e l'accelerazione lungo il piano ha modulo $a_{\text{disc}} = g(\sin\alpha - \mu\cos\alpha)$.
	- Calcola la distanza $d$ percorsa in salita prima che il blocco si fermi, il tempo di salita $t_{\text{sal}}$, il tempo di discesa $t_{\text{disc}}$ fino al punto di lancio e la velocità $v_f$ con cui vi ritorna.
	- Confronta il tempo totale di andata e ritorno con quello di un blocco identico lanciato sullo stesso piano **senza attrito** ($\mu = 0$): prima di avviare la simulazione, prevedi quale dei due torna prima al punto di partenza!
	- Per quali valori di $\mu$ il blocco, una volta fermo nel punto più alto, non scivola più indietro? Verifica spostando lo slider $\mu$ nella simulazione (la figura sbiadita mostra il caso senza attrito).

	```physics
	{
	  "xlim": [0, 7.6],
	  "ylim": [0, 4.4],
	  "aspectRatio": "2:1",
	  "params": {
	    "v0": { "val": 6.0, "min": 3, "max": 7, "step": 0.5, "unit": "m/s", "label": "v₀" },
	    "mu": { "val": 0.25, "min": 0, "max": 0.7, "step": 0.05, "label": "μ" }
	  },
	  "state": { "s": 1.0, "v": "v0", "stuck": 0 },
	  "ode": {
	    "s": "stuck > 0.5 ? 0 : v",
	    "v": "stuck > 0.5 ? 0 : -g*(sin(30°) + (v >= 0 ? mu : -mu)*cos(30°))",
	    "stuck": "0"
	  },
	  "events": [
	    { "when": "v <= 0 && mu >= tan(30°)", "set": { "v": 0, "stuck": 1 }, "once": true }
	  ],
	  "time": { "max": 3.2, "stopWhen": "s < 0.99 && v < 0" },
	  "compare": [{ "mu": 0, "label": "senza attrito (μ = 0)" }],
	  "objects": [
	    { "type": "ground", "y": 0.3 },
	    { "id": "sl", "type": "slope", "at": [0.4, 0.3], "angle": 30, "length": 7.0 },
	    { "id": "A", "type": "block", "on": "sl", "pos": "s", "posUnit": "m", "size": [0.65, 0.4], "color": "red1" },
	    { "type": "velocity", "on": "A", "label": "\\vec v" },
	    { "type": "angle", "of": "sl", "label": "30^\\circ" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "Δs", "value": "s - 1.0", "unit": "m", "digits": 2 },
	    { "label": "v", "value": "v", "unit": "m/s", "digits": 2 }
	  ],
	  "graphs": [
	    { "y": "v", "label": "Velocità lungo il piano", "axisLabels": ["t (s)", "v (m/s)"], "colors": ["red1"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "460px", "align": "center" }, "fill": { "upTo": "now", "signed": true, "hatch": true }, "position": "tabs" },
	    { "y": "s - 1.0", "label": "Spostamento", "axisLabels": ["t (s)", "Δs (m)"], "colors": ["blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "460px", "align": "center" }, "position": "tabs" }
	  ]
	}
	```
	[hint: Nel grafico $v$-$t$ la retta cambia pendenza (si fa meno ripida) esattamente quando attraversa $v = 0$, perché l'attrito inverte verso. Le aree dei due triangoli (salita e discesa) devono avere lo stesso valore assoluto $d$.]
	[sol: $a_{\text{sal}} \approx 7{,}03 \text{ m/s}^2$, $d \approx 2{,}56 \text{ m}$, $t_{\text{sal}} \approx 0{,}85 \text{ s}$; $a_{\text{disc}} \approx 2{,}78 \text{ m/s}^2$, $t_{\text{disc}} \approx 1{,}36 \text{ s}$, $v_f \approx 3{,}77 \text{ m/s}$. Tempo totale $2{,}21 \text{ s}$: torna **prima** del blocco senza attrito ($2{,}45 \text{ s}$)! Resta fermo in cima se $\mu \ge \tan 30^\circ \approx 0{,}58$.]

	> [!SVOLGIMENTO]
	> 1. *Salita:* $a_{\text{sal}} = 9{,}81(\sin 30^\circ + 0{,}25\cos 30^\circ) \approx 7{,}03 \text{ m/s}^2$; $t_{\text{sal}} = \frac{6{,}0}{7{,}03} \approx 0{,}854 \text{ s}$; $d = \frac{v_0^2}{2 a_{\text{sal}}} \approx 2{,}56 \text{ m}$.
	> 2. *Discesa:* poiché $\mu = 0{,}25 < \tan 30^\circ \approx 0{,}577$, il blocco scivola indietro con $a_{\text{disc}} = 9{,}81(\sin 30^\circ - 0{,}25\cos 30^\circ) \approx 2{,}78 \text{ m/s}^2$. Quindi
	>    $$t_{\text{disc}} = \sqrt{\frac{2d}{a_{\text{disc}}}} \approx 1{,}357 \text{ s}, \qquad v_f = \sqrt{2 a_{\text{disc}} d} = v_0 \sqrt{\frac{\sin\alpha - \mu\cos\alpha}{\sin\alpha + \mu\cos\alpha}} \approx 3{,}77 \text{ m/s} \, .$$
	> 3. *Confronto con $\mu = 0$:* senza attrito $a_0 = 4{,}905 \text{ m/s}^2$, il blocco sale fino a $3{,}67 \text{ m}$ in $1{,}223 \text{ s}$ e torna giù in $2{,}45 \text{ s}$. Con $\mu = 0{,}25$ il tempo totale è $0{,}854 + 1{,}357 = 2{,}21 \text{ s}$: è **minore** perché il blocco percorre molta meno strada! Aumentando però $\mu$ verso $\tan 30^\circ$ (prova $\mu = 0{,}50$ nello slider), la discesa diventa lentissima e il tempo totale supera quello senza attrito, fino a divergere per $\mu \ge \tan 30^\circ$.
22. **Il rimbalzo e l'incontro a mezz'aria [AD]** Una pallina $A$ viene lasciata cadere da ferma da un'altezza $H = 12{,}0 \text{ m}$ sopra un pavimento orizzontale; quando colpisce il pavimento rimbalza istantaneamente verso l'alto con velocità ridotta di un fattore $e \in (0, 1]$ (coefficiente di restituzione: $v_A^+ = e\,\lvert v_A^- \rvert$). Esattamente nell'istante in cui $A$ rimbalza, una seconda pallina $B$ viene lasciata cadere da ferma dalla stessa altezza $H$.
	- Nel caso di rimbalzo elastico ($e = 1$), calcola dopo quanto tempo dal rimbalzo e a quale altezza le due palline si incontrano. Mostra che l'altezza di incontro è una frazione esatta di $H$ indipendente da $g$.
	- Nel caso generale con $e \in (0, 1]$, determina l'altezza di incontro in funzione di $H$ ed $e$. Per quali valori di $e$ le due palline si incontrano prima di toccare il pavimento?
	- Per quali valori di $e$ l'incontro avviene mentre $A$ sta ancora salendo, al suo punto più alto, oppure mentre sta già ricadendo? Verifica esplorando lo slider $e$ nella simulazione qui sotto!

	```physics
	{
	  "xlim": [0, 5],
	  "ylim": [0, 14.0],
	  "aspectRatio": "3:2",
	  "params": {
	    "e": { "val": 1.0, "min": 0.4, "max": 1.0, "step": 0.05, "label": "restituzione e" }
	  },
	  "state": { "yA": 12.55, "vA": 0, "yB": 12.55, "vB": 0, "rel": 0 },
	  "ode": {
	    "yA": "vA",
	    "vA": "-g",
	    "yB": "rel > 0.5 ? vB : 0",
	    "vB": "rel > 0.5 ? -g : 0",
	    "rel": "0"
	  },
	  "events": [
	    { "when": "yA <= 0.55 && vA < 0", "set": { "vA": "-e*vA", "rel": 1 } }
	  ],
	  "time": { "max": 3.15, "stopWhen": "yB <= 0.55" },
	  "objects": [
	    { "type": "ground", "y": 0 },
	    { "id": "A", "type": "ball", "at": [1.6, "yA"], "radius": 0.55, "color": "red1", "label": "A" },
	    { "id": "B", "type": "ball", "at": [3.4, "yB"], "radius": 0.55, "color": "blue", "label": "B" },
	    { "type": "velocity", "on": "A", "label": "\\vec v_A", "labelOffset": [-18, 0], "color": "red1" },
	    { "type": "velocity", "on": "B", "label": "\\vec v_B", "labelOffset": [18, 0], "color": "blue" },
	    { "type": "path", "points": [[0.4, 12.55], [4.6, 12.55]], "dash": "4 4", "color": "gray" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "h_A", "value": "yA - 0.55", "unit": "m", "digits": 2 },
	    { "label": "h_B", "value": "yB - 0.55", "unit": "m", "digits": 2 },
	    { "label": "v_A", "value": "vA", "unit": "m/s", "digits": 1 }
	  ],
	  "graphs": [
	    { "y": ["yA - 0.55", "yB - 0.55"], "legend": ["pallina A", "pallina B"], "label": "Quota", "axisLabels": ["t (s)", "h (m)"], "colors": ["red1", "blue"], "aspectRatio": "3:2", "position": "right" }
	  ]
	}
	```
	[hint: Azzera il cronometro ($t' = 0$) nell'istante del rimbalzo di $A$. Entrambe le palline hanno la stessa accelerazione $-g$, quindi la loro distanza diminuisce a ritmo costante!]
	[hint: Scrivi $y_A(t') = v_0 t' - \frac12 g t'^2$ e $y_B(t') = H - \frac12 g t'^2$, dove $v_0 = e\sqrt{2gH}$: il termine $-\frac12 g t'^2$ si semplifica!]
	[sol: Per $e = 1$: $t' = \sqrt{H/(2g)} \approx 0{,}78 \text{ s}$, $y_{\text{inc}} = \frac34 H = 9{,}0 \text{ m}$. In generale $y_{\text{inc}} = H\left(1 - \frac{1}{4e^2}\right)$ per $e > \frac12$: se $e > \frac{1}{\sqrt2} \approx 0{,}71$ si incontrano mentre $A$ sale, a $e = \frac{1}{\sqrt2}$ nell'apice di $A$ ($y = \frac12 H$), e per $\frac12 < e < \frac{1}{\sqrt2}$ mentre $A$ sta già ricadendo.]

	> [!SVOLGIMENTO]
	> 1. *Equazioni dal rimbalzo ($t' = 0$).* All'impatto con il suolo $A$ ha velocità $v_{\text{imp}} = \sqrt{2gH}$, quindi riparte verso l'alto con $v_0 = e\sqrt{2gH}$. Per $t' \ge 0$ (prima di un eventuale secondo rimbalzo di $A$):
	>    $$y_A(t') = e\sqrt{2gH}\,t' - \frac12 g t'^2, \qquad y_B(t') = H - \frac12 g t'^2 \, .$$
	>    Uguagliando le quote, il termine $-\frac12 g t'^2$ si cancella:
	>    $$e\sqrt{2gH}\,t' = H \implies t' = \frac{1}{e}\sqrt{\frac{H}{2g}} \, .$$
	> 2. *Altezza di incontro e soglia $e > 1/2$.* Sostituendo $t'$ in $y_B(t')$:
	>    $$y_{\text{inc}} = H - \frac12 g \cdot \frac{H}{2g e^2} = H\left(1 - \frac{1}{4e^2}\right) \, .$$
	>    Per $e = 1$ si trova $y_{\text{inc}} = \frac34 H = 9{,}0 \text{ m}$ a $t' \approx 0{,}78 \text{ s}$ (metà del tempo di caduta $t_{\text{cad}} = \sqrt{2H/g} \approx 1{,}56 \text{ s}$). Perché l'incontro avvenga sopra il suolo serve $y_{\text{inc}} > 0 \iff 4e^2 > 1 \iff e > \frac12$. Proprio a $e = \frac12$, il tempo di volo del rimbalzo di $A$ ($\frac{2v_0}{g} = 4e\sqrt{\frac{H}{2g}}$) coincide esattamente con $t_{\text{cad}}$: $A$ e $B$ toccano il suolo insieme!
	> 3. *Regimi di salita e discesa di $A$.* All'istante dell'incontro la velocità di $A$ è
	>    $$v_A(t') = e\sqrt{2gH} - g\cdot\frac{1}{e}\sqrt{\frac{H}{2g}} = \sqrt{\frac{gH}{2}}\left(2e - \frac{1}{e}\right) \, .$$
	>    Dunque $v_A(t') > 0$ (incontro in salita) per $2e^2 > 1 \iff e > \frac{1}{\sqrt2} \approx 0{,}707$, $v_A(t') = 0$ (incontro all'apice di $A$, a quota $H/2$) per $e = \frac{1}{\sqrt2}$, e $v_A(t') < 0$ (incontro in discesa) per $\frac12 < e < \frac{1}{\sqrt2}$.
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [0.42, 1.05],
	>   "ylim": [-0.08, 0.9],
	>   "xStep": 0.1,
	>   "yStep": 0.25,
	>   "axisLabels": ["$e$", "$y_{\\text{inc}} / H$"],
	>   "legend": true,
	>   "data": [
	>     { "fn": "1 - 1/(4*x^2)", "domain": [0.5, 0.7071], "color": "orange", "label": "A in discesa" },
	>     { "fn": "1 - 1/(4*x^2)", "domain": [0.7071, 1.0], "color": "red1", "label": "A in salita" },
	>     { "points": [[0.5, 0], [0.7071, 0.5], [1.0, 0.75]], "radius": 4, "fillColor": "black" }
	>   ]
	> }
	> ```

### Esperimenti e problemi da olimpiade

{:start="23"}
23. **La rotaia a cuscino d'aria [F]** Un carrello scende lungo una rotaia a cuscino d'aria leggermente inclinata, partendo da fermo. Un sensore di moto registra le posizioni riportate in tabella.

	| $t$ (s) | $0{,}0$ | $0{,}5$ | $1{,}0$ | $1{,}5$ | $2{,}0$ | $2{,}5$ | $3{,}0$ |
	| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
	| $s$ (cm) | $0{,}0$ | $3{,}1$ | $12{,}4$ | $28{,}2$ | $49{,}6$ | $77{,}9$ | $112{,}1$ |

	- Rappresenta i dati in un grafico posizione-tempo e traccia una curva che li interpoli. Il moto è uniforme?
	- Calcola la velocità media in ciascun intervallo di $0{,}5 \text{ s}$ e riportala in un grafico velocità-tempo, all'istante centrale di ciascun intervallo. Che andamento osservi? Ricava l'accelerazione del carrello.
	- Sapendo che l'accelerazione lungo un piano inclinato privo di attrito vale $g \sin\alpha$, stima l'angolo di inclinazione della rotaia.

	[hint: Le velocità medie nei sei intervalli (in $\text{cm/s}$) sono $6{,}2,\; 18{,}6,\; 31{,}6,\; 42{,}8,\; 56{,}6,\; 68{,}4$, da riportare agli istanti $0{,}25,\; 0{,}75,\; \dots,\; 2{,}75 \text{ s}$.]
	[sol: Accelerazione circa $0{,}25 \text{ m/s}^2$; inclinazione circa $1{,}5^\circ$.]

	> [!SVOLGIMENTO]
	> I punti $(t, s)$ giacciono su una parabola $s = \frac12 a t^2$ (il moto non è uniforme). Riportando le velocità medie $v_m = \Delta s / \Delta t$ all'istante centrale di ogni intervallo si ottengono punti allineati su una retta passante per l'origine con pendenza $a \approx 24{,}9 \text{ cm/s}^2 \approx 0{,}25 \text{ m/s}^2$. Da $\sin\alpha = \frac{a}{g} \approx \frac{0{,}25}{9{,}81} \approx 0{,}0255$ si ricava $\alpha \approx 1{,}5^\circ$.
	> ```matephis
	> {
	>   "layout": "grid",
	>   "columns": 2,
	>   "mobileColumns": 1,
	>   "labels": ["Posizione $s(t)$", "Velocità media $v_m(t)$"],
	>   "plots": [
	>     {
	>       "aspectRatio": "4:3", "xlim": [-0.2, 3.2], "ylim": [-5, 125], "xStep": 0.5, "yStep": 20,
	>       "axisLabels": ["t (s)", "s (cm)"],
	>       "data": [
	>         { "fn": "12.45*x^2", "domain": [0, 3.1], "color": "blue", "dash": "5,4" },
	>         { "points": [[0, 0], [0.5, 3.1], [1.0, 12.4], [1.5, 28.2], [2.0, 49.6], [2.5, 77.9], [3.0, 112.1]], "radius": 4, "fillColor": "red1" }
	>       ]
	>     },
	>     {
	>       "aspectRatio": "4:3", "xlim": [-0.2, 3.2], "ylim": [-5, 78], "xStep": 0.5, "yStep": 15,
	>       "axisLabels": ["t (s)", "v (cm/s)"],
	>       "data": [
	>         { "fn": "24.9*x", "domain": [0, 3.0], "color": "blue", "dash": "5,4" },
	>         { "points": [[0.25, 6.2], [0.75, 18.6], [1.25, 31.6], [1.75, 42.8], [2.25, 56.6], [2.75, 68.4]], "radius": 4, "fillColor": "red1" }
	>       ]
	>     }
	>   ]
	> }
	> ```
24. **L'esperimento del peluche sul pavimento [F+]** Mentre fanno da babysitter al fratellino, Chrisso e Devin notano che un peluche scivola sul pavimento di legno liscio e rallenta sempre in modo molto regolare. Ipotizzano che il giocattolo rallenti con una **decelerazione costante**, indipendente dalla velocità iniziale con cui lo spingono. Per cinque spinte diverse misurano la distanza percorsa $d$ dal momento in cui lo lasciano fino all'arresto e il corrispondente intervallo di tempo $t$:

	| Prova | $1$ | $2$ | $3$ | $4$ | $5$ |
	| :--- | :--- | :--- | :--- | :--- | :--- |
	| $d$ (m) | $0{,}96$ | $2{,}84$ | $1{,}72$ | $2{,}53$ | $0{,}62$ |
	| $t$ (s) | $0{,}65$ | $1{,}12$ | $0{,}87$ | $1{,}05$ | $0{,}53$ |

	- I dati confermano l'ipotesi dei ragazzi? Spiega (suggerimento: pensa alla relazione tra $d$ e $t$ per un moto che rallenta fino a fermarsi con accelerazione costante).
	- In caso affermativo, determina l'accelerazione media di frenata del peluche e la massima velocità iniziale con cui è stato spinto. (Etkina, 2.71)

	[hint: Se un corpo si ferma in tempo $t$ con decelerazione costante $a$, la sua velocità iniziale è $v_0 = at$ e lo spazio di arresto vale $d = \frac12 v_0 t = \frac12 a t^2$: calcola il rapporto $2d / t^2$ per ciascuna prova!]
	[sol: Sì: $2d/t^2$ è quasi costante in tutte e cinque le prove, con decelerazione media $a \approx 4{,}5 \text{ m/s}^2$; la velocità iniziale massima (prova 2) è $v_0 = 2d/t \approx 5{,}1 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> In un moto uniformemente decelerato fino a $v = 0$, $v_0 = a t$ e quindi $d = \frac12 a t^2 \iff a = \frac{2d}{t^2}$ e $v_0 = \frac{2d}{t}$. Calcolando per le cinque prove:
	> - Prova 1: $a = 4{,}54 \text{ m/s}^2$, $v_0 = 2{,}95 \text{ m/s}$;
	> - Prova 2: $a = 4{,}53 \text{ m/s}^2$, $v_0 = 5{,}07 \text{ m/s}$;
	> - Prova 3: $a = 4{,}54 \text{ m/s}^2$, $v_0 = 3{,}95 \text{ m/s}$;
	> - Prova 4: $a = 4{,}59 \text{ m/s}^2$, $v_0 = 4{,}82 \text{ m/s}$;
	> - Prova 5: $a = 4{,}41 \text{ m/s}^2$, $v_0 = 2{,}34 \text{ m/s}$.
	>
	> Nel grafico $d$ in funzione di $t^2$ i cinque punti si allineano su una retta passante per l'origine di pendenza $\frac12 a \approx 2{,}26 \text{ m/s}^2$, confermando pienamente l'ipotesi ($a \approx 4{,}5 \text{ m/s}^2$, $v_{\max} \approx 5{,}1 \text{ m/s}$).
	> ```matephis
	> {
	>   "aspectRatio": "2:1",
	>   "xlim": [-0.05, 1.35],
	>   "ylim": [-0.15, 3.15],
	>   "xStep": 0.2,
	>   "yStep": 0.5,
	>   "axisLabels": ["$t^2$ (s²)", "$d$ (m)"],
	>   "data": [
	>     { "fn": "2.26*x", "domain": [0, 1.3], "color": "blue", "dash": "5,4" },
	>     { "points": [[0.2809, 0.62], [0.4225, 0.96], [0.7569, 1.72], [1.1025, 2.53], [1.2544, 2.84]], "radius": 4, "fillColor": "red1" }
	>   ]
	> }
	> ```
25. **Il gerride sull'acqua [PD]** I gerridi (o *insetti pattinatori*) si muovono sulla superficie degli stagni spingendo l'acqua con le zampe. Il grafico velocità-tempo di un gerride lungo $17 \text{ mm}$ che si muove in linea retta è stato ricostruito da un video ad alta velocità: partito da fermo, l'insetto accelera con due spinte successive e poi scivola fino a fermarsi. La velocità sull'asse verticale è espressa in **lunghezze corporee al secondo** ($\text{L/s}$). Stima: (a) la velocità massima in $\text{m/s}$; (b) l'accelerazione massima in $\text{m/s}^2$; (c) lo spostamento totale in $\text{m}$. (Etkina, 2.76)
	```matephis
	{
	  "aspectRatio": "2:1",
	  "xlim": [-0.02, 0.43],
	  "ylim": [-4, 74],
	  "xStep": 0.1,
	  "xStepSecondary": 0.05,
	  "yStep": 10,
	  "axisLabels": ["t", "v"],
	  "axisUnitMeasures": ["s", "L/s"],
	  "axisLabelStyle": "italic",
	  "data": [
	    {
	      "type": "interpolation",
	      "points": [[0.00, 0], [0.04, 1], [0.06, 5], [0.08, 25], [0.10, 44], [0.12, 49], [0.14, 51], [0.16, 57], [0.18, 65], [0.20, 66], [0.22, 57], [0.25, 40], [0.28, 22], [0.31, 13], [0.35, 5], [0.40, 0]],
	      "smoothness": 0.2,
	      "color": "green"
	    }
	  ]
	}
	```
	[hint: Ogni rettangolino della griglia ($0{,}05 \text{ s} \times 10 \text{ L/s}$) corrisponde a uno spostamento di $0{,}5 \text{ L} = 8{,}5 \text{ mm}$. Per l'accelerazione massima cerca il tratto più ripido, tra $0{,}06$ e $0{,}10 \text{ s}$.]
	[sol: (a) $v_{\max} \approx 1{,}1 \text{ m/s}$; (b) $a_{\max} \approx 17 \text{ m/s}^2$ (circa $1{,}7\,g$); (c) spostamento totale $\approx 0{,}19 \text{ m}$ ($19 \text{ cm}$, circa $11$ lunghezze corporee).]

	> [!SVOLGIMENTO]
	> 1. *Velocità massima.* Il picco è a $v_{\max} \approx 66 \text{ L/s}$; moltiplicando per $1 \text{ L} = 0{,}017 \text{ m}$ si ottiene $v_{\max} \approx 66 \cdot 0{,}017 \approx 1{,}12 \text{ m/s}$.
	> 2. *Accelerazione massima.* La pendenza massima si ha nella prima spinta, tra $t = 0{,}06 \text{ s}$ ($v \approx 5 \text{ L/s}$) e $t = 0{,}10 \text{ s}$ ($v \approx 44 \text{ L/s}$):
	>    $$a_{\max} \approx \frac{44 - 5}{0{,}04} \text{ L/s}^2 \approx 975 \text{ L/s}^2 \approx 975 \cdot 0{,}017 \approx 16{,}6 \text{ m/s}^2 \approx 17 \text{ m/s}^2 \, .$$
	> 3. *Spostamento totale.* Contando i quadretti sotto la curva (circa $22$–$23$ rettangolini da $0{,}5 \text{ L}$, cioè circa $11{,}2 \text{ L}$): $\Delta s \approx 11{,}2 \cdot 0{,}017 \approx 0{,}19 \text{ m}$.
26. **Le due palline [AD]** Una pallina viene lasciata cadere da ferma da un'altezza $H = 10 \text{ m}$; nello stesso istante, una seconda pallina viene lanciata verticalmente verso l'alto da terra, esattamente sotto la prima, con velocità $v_0 = 12 \text{ m/s}$.
	- Dopo quanto tempo e a quale altezza le due palline si incontrano? Mostra che il tempo di incontro non dipende da $g$ e spiega perché, ragionando sui grafici velocità-tempo (o sulla distanza tra le palline).
	- Nell'istante dell'incontro, la seconda pallina sta salendo o scendendo?
	- Quale velocità minima deve avere la seconda pallina perché l'incontro avvenga prima che la prima tocchi terra? Verifica cambiando lo slider $v_0$ nella simulazione!

	```physics
	{
	  "xlim": [0, 5],
	  "ylim": [0, 11.6],
	  "aspectRatio": "3:2",
	  "params": {
	    "v0": { "val": 12, "min": 4, "max": 16, "step": 0.5, "unit": "m/s", "label": "v₀" }
	  },
	  "time": { "max": 1.45, "stopWhen": "10.48 - g*t^2/2 <= 0.48" },
	  "objects": [
	    { "type": "ground", "y": 0 },
	    { "id": "A", "type": "ball", "at": [1.7, "10.48 - g*t^2/2"], "radius": 0.48, "color": "blue", "label": "1" },
	    { "id": "B", "type": "ball", "at": [3.3, "max(0.48, 0.48 + v0*t - g*t^2/2)"], "radius": 0.48, "color": "red1", "label": "2" },
	    { "type": "velocity", "on": "A", "label": "\\vec v_1", "labelOffset": [-18, 0], "color": "blue" },
	    { "type": "velocity", "on": "B", "label": "\\vec v_2", "labelOffset": [18, 0], "color": "red1" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "y₁", "value": "10 - g*t^2/2", "unit": "m", "digits": 2 },
	    { "label": "y₂", "value": "max(0, v0*t - g*t^2/2)", "unit": "m", "digits": 2 },
	    { "label": "v₂", "value": "v0 - g*t", "unit": "m/s", "digits": 1 }
	  ],
	  "graphs": [
	    { "y": ["10 - g*t^2/2", "max(0, v0*t - g*t^2/2)"], "legend": ["pallina 1", "pallina 2"], "label": "Quota", "axisLabels": ["t (s)", "y (m)"], "colors": ["blue", "red1"], "aspectRatio": "3:2", "position": "right" }
	  ]
	}
	```
	[hint: Entrambe le palline hanno la stessa accelerazione $-g$: che cosa succede alla loro velocità relativa $v_2 - v_1$?]
	[sol: Si incontrano dopo $H/v_0 \approx 0{,}83 \text{ s}$, a circa $6{,}6 \text{ m}$ da terra, mentre la seconda pallina sta ancora salendo; serve $v_0 > \sqrt{gH/2} \approx 7{,}0 \text{ m/s}$.]

	> [!SVOLGIMENTO]
	> 1. *Incontro indipendente da $g$.* $y_1(t) = H - \frac12 g t^2$ e $y_2(t) = v_0 t - \frac12 g t^2$. Poiché entrambe subiscono la stessa accelerazione $-g$, la loro velocità relativa è costante ($v_2 - v_1 = v_0$) e si avvicinano a ritmo costante come in assenza di gravità: $H - v_0 t = 0 \implies t = \frac{H}{v_0} = \frac{10}{12} \approx 0{,}83 \text{ s}$. La quota di incontro è $y = 10 - \frac12(9{,}81)(0{,}833)^2 \approx 6{,}6 \text{ m}$.
	> 2. *Salita o discesa.* A $t = 0{,}83 \text{ s}$, $v_2 = 12 - 9{,}81 \cdot 0{,}833 \approx +3{,}8 \text{ m/s} > 0$: la seconda pallina sta ancora salendo.
	> 3. *Velocità minima.* L'incontro avviene sopra il suolo se $t < t_{\text{cad}} = \sqrt{2H/g}$, cioè $\frac{H}{v_0} < \sqrt{\frac{2H}{g}} \iff v_0 > \sqrt{\frac{gH}{2}} \approx 7{,}0 \text{ m/s}$.
27. **Il lanciatore distratto [AD]** Un giocoliere lancia verticalmente delle palline, tutte con la stessa velocità, a intervalli regolari di $0{,}40 \text{ s}$; ogni pallina raggiunge un'altezza di $1{,}8 \text{ m}$ sopra la mano.
	- Quanto tempo resta in aria ciascuna pallina? Quante palline sono contemporaneamente in aria (in media)?
	- Rappresenta nello stesso grafico posizione-tempo il moto di tre palline consecutive. A quali altezze si incrociano le palline che salgono con quelle che scendono?
	- Il giocoliere vuole tenere in aria in media una pallina in più, mantenendo lo stesso intervallo tra due lanci. A quale altezza deve lanciare le palline?

	```physics
	{
	  "xlim": [0, 5.2],
	  "ylim": [0, 3.9],
	  "aspectRatio": "3:2",
	  "params": {
	    "h": { "val": 1.8, "min": 1.0, "max": 3.5, "step": 0.1, "unit": "m", "label": "altezza h" }
	  },
	  "time": { "max": 2.0 },
	  "objects": [
	    { "type": "ground", "y": 0.1 },
	    { "id": "P1", "type": "ball", "at": [1.6, "0.26 + max(0, sqrt(2*g*h)*t - g*t^2/2)"], "radius": 0.16, "color": "red1", "label": "1" },
	    { "id": "P2", "type": "ball", "at": [2.6, "0.26 + (t > 0.4 ? max(0, sqrt(2*g*h)*(t - 0.4) - g*(t - 0.4)^2/2) : 0)"], "radius": 0.16, "color": "blue", "label": "2" },
	    { "id": "P3", "type": "ball", "at": [3.6, "0.26 + (t > 0.8 ? max(0, sqrt(2*g*h)*(t - 0.8) - g*(t - 0.8)^2/2) : 0)"], "radius": 0.16, "color": "green", "label": "3" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "T volo", "value": "2*sqrt(2*h/g)", "unit": "s", "digits": 2 },
	    { "label": "palline in aria", "value": "2*sqrt(2*h/g)/0.4", "digits": 1 }
	  ],
	  "graphs": [
	    {
	      "y": [
	        "max(0, sqrt(2*g*h)*t - g*t^2/2)",
	        "t > 0.4 ? max(0, sqrt(2*g*h)*(t - 0.4) - g*(t - 0.4)^2/2) : 0",
	        "t > 0.8 ? max(0, sqrt(2*g*h)*(t - 0.8) - g*(t - 0.8)^2/2) : 0"
	      ],
	      "legend": ["pallina 1", "pallina 2", "pallina 3"],
	      "label": "Quote delle tre palline",
	      "axisLabels": ["t (s)", "y (m)"],
	      "colors": ["red1", "blue", "green"],
	      "aspectRatio": "3:2",
	      "position": "right"
	    }
	  ]
	}
	```
	[hint: Due parabole identiche traslate di $\Delta t$ si incrociano per simmetria esattamente a metà strada tra i loro due vertici!]
	[sol: Tempo di volo circa $1{,}21 \text{ s}$, circa $3$ palline in aria; gli incroci avvengono a $1{,}60 \text{ m}$ e a $1{,}02 \text{ m}$; per avere $4$ palline in aria il tempo di volo deve essere $1{,}60 \text{ s}$ e l'altezza circa $3{,}14 \text{ m}$.]

	> [!SVOLGIMENTO]
	> 1. *Tempo di volo.* $v_0 = \sqrt{2gh} = \sqrt{2 \cdot 9{,}81 \cdot 1{,}8} \approx 5{,}94 \text{ m/s}$, tempo di salita $t_s = v_0/g \approx 0{,}606 \text{ s}$, tempo di volo $T = 2 t_s \approx 1{,}21 \text{ s}$. Il numero medio di palline in aria è $N = T / 0{,}40 \approx 3{,}0$.
	> 2. *Altezze di incrocio.* Le parabole 1 e 2 hanno vertici a $t_s$ e $t_s + 0{,}40 \text{ s}$, quindi si incrociano per simmetria a $t = t_s + 0{,}20 \text{ s}$ (cioè $0{,}20 \text{ s}$ dopo il vertice della pallina 1): $y_{12} = h - \frac12 g (0{,}20)^2 \approx 1{,}80 - 0{,}20 = 1{,}60 \text{ m}$. Le parabole 1 e 3 hanno vertici distanti $0{,}80 \text{ s}$ e si incrociano $0{,}40 \text{ s}$ dopo il vertice della 1: $y_{13} = h - \frac12 g (0{,}40)^2 \approx 1{,}80 - 0{,}78 = 1{,}02 \text{ m}$.
	> 3. *Quattro palline.* Serve $T' = 4 \cdot 0{,}40 = 1{,}60 \text{ s}$, cioè tempo di salita $t_s' = 0{,}80 \text{ s}$ e altezza $h' = \frac12 g (0{,}80)^2 \approx 3{,}14 \text{ m}$ (un aumento del $74\%$: l'altezza cresce con il quadrato del numero di palline!).
28. **Rimbalzi sulla piattaforma in salita [TD]** Una pallina viene lasciata cadere da ferma da un'altezza $H = 5{,}0 \text{ m}$ sopra una piattaforma orizzontale molto pesante che all'istante $t = 0$ si trova a quota $y = 0$ e **sale** a velocità costante $u = 2{,}0 \text{ m/s}$. Ogni rimbalzo sulla piattaforma è perfettamente elastico: nel sistema di riferimento solidale alla piattaforma la pallina inverte istantaneamente la propria velocità relativa senza perderne in modulo ($v_{\text{dopo}}' = -v_{\text{prima}}'$).
	- Passa al sistema di riferimento della piattaforma: con quale velocità iniziale si muove la pallina in questo riferimento? Determina l'istante $t_1$ del primo urto e la velocità della pallina rispetto al suolo subito dopo il primo rimbalzo.
	- Determina l'intervallo di tempo $\Delta T$ tra due rimbalzi consecutivi e l'altezza massima $h_{\max}'$ raggiunta dalla pallina **sopra la piattaforma** dopo ogni rimbalzo. Dipendono dal numero d'ordine del rimbalzo?
	- Ritorna ora al riferimento del suolo: l'istante in cui la pallina raggiunge la quota massima rispetto al suolo coincide con l'istante in cui raggiunge la massima distanza dalla piattaforma? Calcola la quota massima rispetto al suolo raggiunta dopo il primo rimbalzo e mostra di quanto aumenta a ogni rimbalzo successivo.

	```physics
	{
	  "frames": { "suolo": null, "piattaforma": { "of": "P", "label": "piattaforma" } },
	  "views": [
	    { "id": "suolo", "frame": "suolo", "title": "Visto dal suolo", "xlim": [0, 4.5], "ylim": [-0.8, 14.5], "aspectRatio": "4:3" },
	    { "id": "piattaforma", "frame": "piattaforma", "title": "Visto dalla piattaforma", "xlim": [0, 4.5], "ylim": [-1.0, 6.6], "aspectRatio": "4:3" }
	  ],
	  "params": {
	    "u": { "val": 2.0, "min": 0, "max": 4.0, "step": 0.5, "unit": "m/s", "label": "u piattaforma" }
	  },
	  "state": { "yb": 5.65, "vb": 0 },
	  "ode": { "yb": "vb", "vb": "-g" },
	  "events": [
	    { "when": "yb <= u*t + 0.65 && vb < u", "set": { "vb": "2*u - vb" } }
	  ],
	  "time": { "max": 4.8 },
	  "objects": [
	    { "type": "ground", "y": 0, "views": ["suolo"] },
	    { "id": "P", "type": "block", "at": [2.25, "u*t"], "size": [2.6, 0.45], "color": "blue" },
	    { "type": "label", "at": [2.25, "u*t"], "labelOffset": [0, -16], "text": "P", "color": "blue" },
	    { "id": "B", "type": "ball", "at": [2.25, "yb"], "radius": 0.425, "color": "red1" },
	    { "type": "velocity", "on": "B", "label": "\\vec v", "labelOffset": [18, 0], "color": "red1" }
	  ],
	  "readouts": [
	    "t",
	    { "label": "y suolo", "value": "yb - 0.65", "unit": "m", "digits": 2 },
	    { "label": "y − y_P", "value": "yb - u*t - 0.65", "unit": "m", "digits": 2 }
	  ],
	  "graphs": [
	    { "y": ["yb - 0.65", "u*t"], "legend": ["pallina (suolo)", "piattaforma"], "label": "Quote rispetto al suolo", "axisLabels": ["t (s)", "y (m)"], "colors": ["red1", "blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" },
	    { "y": "yb - u*t - 0.65", "label": "Quota sopra la piattaforma", "axisLabels": ["t (s)", "y' (m)"], "colors": ["green"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" }
	  ]
	}
	```
	[hint: Poiché la piattaforma sale a velocità **costante**, il suo sistema di riferimento è inerziale: l'accelerazione della pallina resta $-g$, ma la velocità iniziale diventa $v_0' = -u$.]
	[hint: Se $v_{\text{prima}}$ è la velocità della pallina rispetto al suolo prima dell'urto, la velocità relativa è $v_{\text{prima}}' = v_{\text{prima}} - u$; invertendola si ha $v_{\text{dopo}}' = u - v_{\text{prima}}$, da cui $v_{\text{dopo}} = u + v_{\text{dopo}}' = 2u - v_{\text{prima}}$.]
	[hint: La distanza dalla piattaforma è massima quando $v' = 0$ (cioè $v_{\text{suolo}} = u$), mentre la quota rispetto al suolo è massima quando $v_{\text{suolo}} = 0$.]
	[sol: $t_1 = \frac{-u + \sqrt{u^2 + 2gH}}{g} \approx 0{,}83 \text{ s}$, $v_1^+ = u + \sqrt{u^2 + 2gH} \approx 12{,}1 \text{ m/s}$; $\Delta T = \frac{2\sqrt{u^2 + 2gH}}{g} \approx 2{,}06 \text{ s}$, $h_{\max}' = H + \frac{u^2}{2g} \approx 5{,}20 \text{ m}$ (uguali a ogni rimbalzo!). I due massimi non coincidono: il picco rispetto al suolo avviene $\frac{u}{g} \approx 0{,}20 \text{ s}$ più tardi, a $y_{\max,1} \approx 9{,}12 \text{ m}$, e cresce di $u\,\Delta T \approx 4{,}12 \text{ m}$ a ogni rimbalzo.]

	> [!SVOLGIMENTO]
	> 1. *Nel riferimento della piattaforma.* La piattaforma è ferma in $y' = 0$ e la pallina parte da $y_0' = H$ con velocità $v_0' = -u$ e accelerazione $-g$:
	>    $$y'(t) = H - u t - \frac12 g t^2 \, .$$
	>    Imponendo $y'(t_1) = 0$ e scegliendo la radice positiva:
	>    $$t_1 = \frac{-u + \sqrt{u^2 + 2gH}}{g} = \frac{-2{,}0 + \sqrt{4 + 98{,}1}}{9{,}81} \approx 0{,}826 \text{ s} \, .$$
	>    La velocità relativa subito prima dell'urto è $v_{1,-}' = -u - g t_1 = -\sqrt{u^2 + 2gH} \approx -10{,}10 \text{ m/s}$. Dopo il rimbalzo elastico $v_{1,+}' = +\sqrt{u^2 + 2gH}$, quindi nel riferimento del suolo
	>    $$v_1^+ = u + v_{1,+}' = u + \sqrt{u^2 + 2gH} \approx 12{,}10 \text{ m/s} \, .$$
	> 2. *Periodicità dei rimbalzi.* Nel riferimento della piattaforma il moto dopo il primo rimbalzo è una successione infinita di rimbalzi elastici identici su un pavimento fermo con velocità di partenza $v_+' = \sqrt{u^2 + 2gH}$! Pertanto **tutti** gli intervalli tra rimbalzi consecutivi sono uguali e valgono
	>    $$\Delta T = \frac{2 v_+'}{g} = \frac{2\sqrt{u^2 + 2gH}}{g} \approx 2{,}06 \text{ s}$$
	>    e a ogni rimbalzo la pallina risale sopra la piattaforma fino alla stessa quota relativa
	>    $$h_{\max}' = \frac{(v_+')^2}{2g} = H + \frac{u^2}{2g} \approx 5{,}20 \text{ m} \, .$$
	> 3. *Massimo rispetto al suolo.* La distanza dalla piattaforma è massima quando $v' = 0$, cioè quando la pallina sta ancora salendo rispetto al suolo con velocità $v = u$ (all'istante $t_1 + v_+'/g \approx 1{,}86 \text{ s}$). La quota rispetto al suolo raggiunge il massimo un tempo $\frac{u}{g} \approx 0{,}204 \text{ s}$ più tardi (a $t \approx 2{,}06 \text{ s}$), quando $v = 0$. All'istante del primo rimbalzo la piattaforma è a $y_P(t_1) = u t_1 \approx 1{,}65 \text{ m}$, quindi
	>    $$y_{\max, 1} = u t_1 + \frac{(v_1^+)^2}{2g} = 1{,}65 + \frac{12{,}10^2}{19{,}62} \approx 9{,}12 \text{ m} \, .$$
	>    Poiché a ogni rimbalzo successivo la pallina riparte con la stessa velocità $v_1^+$ da una piattaforma salita di $u\,\Delta T \approx 4{,}12 \text{ m}$, la quota massima rispetto al suolo cresce esattamente di $u\,\Delta T = \frac{2u\sqrt{u^2 + 2gH}}{g} \approx 4{,}12 \text{ m}$ a ogni rimbalzo.
29. **La pallina tra due pareti in avvicinamento [ED]** Due pareti verticali $A$ e $B$ si trovano all'istante $t = 0$ a distanza $L_0 = 10{,}0 \text{ m}$ l'una dall'altra ($x_A(0) = 0$, $x_B(0) = L_0$) e si muovono l'una verso l'altra con velocità costante di modulo $u = 1{,}0 \text{ m/s}$ ($v_A = +u$, $v_B = -u$). Una pallina puntiforme parte all'istante $t = 0$ dalla parete $A$ verso $B$ con velocità iniziale $v_0 = 3{,}0 \text{ m/s}$ ($v_0 > u$) e rimbalza elasticamente avanti e indietro tra le due pareti: ogni volta che colpisce una parete che si muove verso di lei a velocità $u$, la pallina inverte il verso e il modulo della sua velocità aumenta di $2u$.
	- Determina la velocità $\lvert v_n \rvert$ della pallina subito dopo l'$n$-esimo rimbalzo e trova la relazione che lega la distanza $L_n$ tra le pareti all'$n$-esimo rimbalzo alla distanza precedente $L_{n-1}$.
	- Ricava la formula chiusa di $L_n$ in funzione di $L_0$, $v_0$, $u$ ed $n$ (nel caso particolare $v_0 = 3u$, mostra che si semplifica in modo sorprendente!). Calcola dopo quanti rimbalzi la distanza tra le pareti si riduce a $1{,}0 \text{ m}$ e qual è allora la velocità della pallina.
	- Dimostra che, al crescere del numero di rimbalzi ($L_n \to 0$), il prodotto $\lvert v_n \rvert \cdot L_n$ tende a una costante finita (un *invariante adiabatico*, lo stesso principio che riscalda un gas compresso lentamente e accelera i raggi cosmici nel meccanismo di Fermi!).
	- Calcola la distanza totale $D_n$ percorsa dalla pallina fino all'$n$-esimo rimbalzo nel caso $v_0 = 3u$: pur avvenendo lo scontro tra le pareti in un tempo finito $T = L_0 / (2u) = 5{,}0 \text{ s}$, la distanza totale percorsa dalla pallina resta finita o diverge all'infinito? Confronta con il celebre problema della mosca a velocità costante tra due treni!

	```physics
	{
	  "xlim": [-0.7, 10.7],
	  "ylim": [0, 3.2],
	  "aspectRatio": "5:1",
	  "params": {
	    "v0": { "val": 3.0, "min": 2.0, "max": 5.0, "step": 0.5, "unit": "m/s", "label": "v₀" },
	    "u": { "val": 1.0, "min": 0.5, "max": 1.5, "step": 0.25, "unit": "m/s", "label": "u pareti" }
	  },
	  "state": { "x": 0.22, "v": "v0" },
	  "ode": { "x": "v", "v": "0" },
	  "events": [
	    { "when": "x >= 10 - u*t && v > -u", "set": { "v": "-2*u - v" } },
	    { "when": "x <= u*t && v < u", "set": { "v": "2*u - v" } }
	  ],
	  "time": { "max": 4.7, "dt": 0.001, "stopWhen": "10 - 2*u*t < 0.8" },
	  "objects": [
	    { "type": "ground", "y": 0.3 },
	    { "id": "WA", "type": "block", "at": ["u*t - 0.225", 1.35], "size": [0.45, 2.1], "color": "blue" },
	    { "id": "WB", "type": "block", "at": ["10 - u*t + 0.225", 1.35], "size": [0.45, 2.1], "color": "blue" },
	    { "type": "label", "at": ["u*t - 0.225", 2.75], "text": "A", "color": "blue" },
	    { "type": "label", "at": ["10 - u*t + 0.225", 2.75], "text": "B", "color": "blue" },
	    { "id": "P", "type": "particle", "at": ["x", 1.35], "radius": 7, "color": "red1" },
	    { "type": "velocity", "on": "P", "label": "\\vec v", "labelOffset": [0, 14], "color": "red1", "scale": 0.07 }
	  ],
	  "readouts": [
	    "t",
	    { "label": "L(t)", "value": "10 - 2*u*t", "unit": "m", "digits": 2 },
	    { "label": "|v|", "value": "abs(v)", "unit": "m/s", "digits": 1 },
	    { "label": "|v|·L", "value": "abs(v)*(10 - 2*u*t)", "unit": "m²/s", "digits": 1 }
	  ],
	  "graphs": [
	    { "y": ["x", "u*t", "10 - u*t"], "legend": ["pallina", "parete A", "parete B"], "label": "Diagramma spazio-tempo", "axisLabels": ["t (s)", "x (m)"], "colors": ["red1", "blue", "blue"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" },
	    { "y": "v", "label": "Velocità della pallina", "axisLabels": ["t (s)", "v (m/s)"], "colors": ["red1"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" },
	    { "y": "abs(v)*(10 - 2*u*t)", "label": "Prodotto |v|·L", "axisLabels": ["t (s)", "|v|·L (m²/s)"], "colors": ["green"], "aspectRatio": "3.2", "plot": { "fullWidth": false, "cssWidth": "520px", "align": "center" }, "position": "tabs" }
	  ]
	}
	```
	[hint: Tra il rimbalzo $(n-1)$ e il rimbalzo $n$, la pallina si avvicina alla parete opposta con velocità relativa $\lvert v_{n-1} \rvert + u$; in quell'intervallo $\Delta t_n = \frac{L_{n-1}}{\lvert v_{n-1} \rvert + u}$ le due pareti si avvicinano di $2u\,\Delta t_n$.]
	[hint: Scrivi $\frac{L_n}{L_{n-1}} = \frac{\lvert v_{n-1} \rvert - u}{\lvert v_{n-1} \rvert + u}$ e sostituisci $\lvert v_{n-1} \rvert = v_0 + 2(n-1)u$: moltiplicando i rapporti da $k = 1$ a $n$, quasi tutti i fattori si semplificano a telescopio!]
	[hint: Per la distanza totale con $v_0 = 3u$, esprimi la lunghezza $d_k = \lvert v_{k-1} \rvert \Delta t_k$ della $k$-esima tratta come frazione di $L_0$ e confrontala con la serie armonica $\sum \frac{1}{k}$.]
	[sol: $\lvert v_n \rvert = v_0 + 2nu$; $L_n = L_0 \frac{v_0 - u}{v_0 + (2n - 1)u}$ (per $v_0 = 3u$ diventa $L_n = \frac{L_0}{n + 1}$). A $L = 1{,}0 \text{ m}$ sono avvenuti $n = 9$ rimbalzi e $\lvert v_9 \rvert = 21 \text{ m/s}$. Al limite $n \to \infty$, $\lvert v_n \rvert L_n \to L_0(v_0 - u) = 20 \text{ m}^2/\text{s}$. La distanza totale $D_n = \frac{L_0}{2}\left(1 + \frac{1}{n+1} + 2\sum_{k=2}^{n}\frac{1}{k}\right)$ **diverge** all'infinito!]

	> [!SVOLGIMENTO]
	> 1. *Ricorrenza per velocità e distanza.* A ogni rimbalzo il modulo della velocità cresce di $2u$, quindi dopo $n$ rimbalzi
	>    $$\lvert v_n \rvert = v_0 + 2 n u \, .$$
	>    Durante la $n$-esima traversata (dal rimbalzo $n-1$ al rimbalzo $n$), la pallina e la parete opposta si avvicinano con velocità relativa $\lvert v_{n-1} \rvert + u$, impiegando un tempo
	>    $$\Delta t_n = \frac{L_{n-1}}{\lvert v_{n-1} \rvert + u} \, .$$
	>    In questo tempo le due pareti si avvicinano di $2u\,\Delta t_n$, quindi
	>    $$L_n = L_{n-1} - 2u\,\Delta t_n = L_{n-1}\,\frac{\lvert v_{n-1} \rvert - u}{\lvert v_{n-1} \rvert + u} = L_{n-1}\,\frac{v_0 + (2n - 3)u}{v_0 + (2n - 1)u} \, .$$
	> 2. *Prodotto telescopico.* Moltiplicando i rapporti da $k = 1$ a $n$, ogni denominatore si semplifica con il numeratore successivo:
	>    $$L_n = L_0 \prod_{k=1}^{n} \frac{v_0 + (2k - 3)u}{v_0 + (2k - 1)u} = L_0\,\frac{v_0 - u}{v_0 + (2n - 1)u} \, .$$
	>    Nel caso $v_0 = 3u$ ($v_0 = 3{,}0 \text{ m/s}$, $u = 1{,}0 \text{ m/s}$) si ha $v_0 - u = 2u$ e $v_0 + (2n - 1)u = 2(n + 1)u$, da cui la formula sorprendentemente semplice
	>    $$L_n = \frac{L_0}{n + 1}, \qquad \lvert v_n \rvert = (2n + 3)u \, .$$
	>    Perché $L_n = 1{,}0 \text{ m} = L_0 / 10$ servono $n = 9$ rimbalzi, dopo i quali $\lvert v_9 \rvert = 21 \text{ m/s}$ (all'istante $t_9 = \frac{L_0 - L_9}{2u} = 4{,}50 \text{ s}$).
	> 3. *Invariante adiabatico.* Moltiplicando $\lvert v_n \rvert$ per $L_n$:
	>    $$\lvert v_n \rvert \cdot L_n = L_0 (v_0 - u)\,\frac{v_0 + 2nu}{v_0 + (2n - 1)u} \xrightarrow[n \to \infty]{} L_0(v_0 - u) = 20 \text{ m}^2/\text{s} \, .$$
	>    Più le pareti si avvicinano, più la velocità cresce inversamente alla distanza ($v \propto 1/L$), esattamente come nella compressione adiabatica di un gas unidimensionale (dove $T \propto v^2 \propto L^{-2}$, con esponente $\gamma = 3$).
	> 4. *Distanza totale percorsa.* Con $v_0 = 3u$, nella $k$-esima tratta ($k \ge 1$) la pallina viaggia a velocità $(2k + 1)u$ per un tempo $\Delta t_k = \frac{L_0 / k}{(2k + 2)u}$, percorrendo
	>    $$d_k = \frac{2k + 1}{2k(k + 1)}\,L_0 = \frac{L_0}{2}\left(\frac{1}{k} + \frac{1}{k + 1}\right) \, .$$
	>    Sommando da $k = 1$ a $n$:
	>    $$D_n = \frac{L_0}{2}\left(1 + \frac{1}{n + 1} + 2\sum_{k=2}^{n}\frac{1}{k}\right) \, .$$
	>    Poiché la serie armonica $\sum_{k=1}^{\infty}\frac{1}{k}$ diverge, la pallina percorre una **distanza infinita** in un tempo finito ($5{,}0 \text{ s}$)! A differenza del problema della mosca a velocità costante $v$ (dove la distanza è finita, $vT$), qui la velocità diverge come $1/(T - t)$ e l'area sotto il grafico $\lvert v(t) \rvert$ non è più finita.
	> ```matephis
	> {
	>   "aspectRatio": "5:2",
	>   "xlim": [-0.2, 5.2],
	>   "ylim": [-0.5, 10.6],
	>   "xStep": 0.5,
	>   "yStep": 2,
	>   "axisLabels": ["t (s)", "x (m)"],
	>   "legend": true,
	>   "legendPosition": "bottom-right",
	>   "data": [
	>     { "fn": "x", "domain": [0, 5], "color": "blue", "label": "parete A" },
	>     { "fn": "10 - x", "domain": [0, 5], "color": "blue", "dash": "5,4", "label": "parete B" },
	>     {
	>       "type": "interpolation",
	>       "points": [[0, 0], [2.5, 7.5], [3.3333, 3.3333], [3.75, 6.25], [4.0, 4.0], [4.1667, 5.8333], [4.2857, 4.2857], [4.375, 5.625], [4.4444, 4.4444], [4.5, 5.5]],
	>       "smoothness": 0,
	>       "color": "red1",
	>       "label": "pallina"
	>     }
	>   ]
	> }
	> ```
