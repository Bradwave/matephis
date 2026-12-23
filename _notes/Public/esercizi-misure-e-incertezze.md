---
title: Esercizi su misure, incertezze e densità
feed: show
tags:
  - fisica
  - esercizi
  - misure
  - incertezze
  - densità
---
Una raccolta di esercizi (anche pratici, da svolgere a casa o al banco), quesiti, quiz e problemi di allenamento per la relazione di laboratorio su misure, incertezze, propagazione e densità. La teoria è nella pagina [[Misure, incertezze e propagazione]]; gli approfondimenti su massa inerziale, massa gravitazionale e caduta libera sono in [[Massa, caduta libera e densità]].

Dove non diversamente indicato, usa le convenzioni di classe:
- per una misura singola, l'incertezza $\delta x$ è la sensibilità dello strumento;
- l'incertezza va scritta con una sola cifra significativa e il valore medio $\overline{x}$ va arrotondato alla stessa posizione decimale.

Cosa significano T, E, EE, F? Consulta la [[scala di difficoltà degli esercizi]].

> [!DETAILS] Prima di cominciare: quattro controlli rapidi
>
> In ogni esercizio di misura conviene controllare sempre quattro cose prima di consegnare:
> 1. *Strumento:* hai indicato portata e sensibilità (con le unità di misura)?
> 2. *Scrittura:* l'incertezza ha una sola cifra significativa e il valore medio termina alla stessa cifra decimale? Hai scritto l'unità di misura?
> 3. *Propagazione:* per somme e differenze le incertezze assolute si *sommano*; per prodotti e quozienti si sommano le incertezze relative $\delta_r = \frac{\delta x}{\overline{x}}$ (oppure si calcolano valore massimo e minimo).
> 4. *Controllo finale:* il risultato è plausibile? Gli intervalli sono compatibili? Quale singola grandezza ha pesato di più sull'incertezza relativa finale?

---

## Esercizi

### Misure pratiche (a casa o al banco)

> [!NOTA] Per ciascuna attività annota sul quaderno portata e sensibilità degli strumenti che usi, i dati grezzi in tabella, il risultato nella forma $\overline{x} \pm \delta x$ (con unità di misura) e l'incertezza relativa $\delta_r = \frac{\delta x}{\overline{x}}$ in percentuale.

1. **[T]** **Lo spessore di un foglio.** Prendi un libro di testo e un righello (sensibilità $1 \text{ mm}$).
	1. Prova a misurare lo spessore di un singolo foglio direttamente: perché non ci riesci con il righello? [sol: Lo spessore di un foglio ($\approx 0{,}1 \text{ mm}$) è molto più piccolo della sensibilità del righello ($1 \text{ mm}$).]
	2. Misura lo spessore di $100$ *fogli* (attenzione: quante pagine numerate corrispondono a $100$ fogli?) escludendo la copertina. [hint: Ogni foglio ha due facciate numerate, quindi $100$ fogli vanno per esempio da pagina $1$ a pagina $200$.] [sol: $100$ fogli corrispondono a $200$ pagine numerate; valore tipico intorno a $8\text{–}12 \pm 1 \text{ mm}$.]
	3. Ricava lo spessore di un singolo foglio con la sua incertezza e la sua incertezza relativa. [sol: Se $100$ fogli misurano $9 \pm 1 \text{ mm}$, allora un foglio misura $0{,}09 \pm 0{,}01 \text{ mm}$ ($\delta_r \approx 11\%$).]
	4. Ripeti con $200$ fogli: come cambiano $\delta s$ e $\delta_r$? [sol: Raddoppiando i fogli, sia l'incertezza assoluta sia quella relativa si dimezzano (circa $0{,}005 \text{ mm}$ e $5\text{–}6\%$).]
2. **[E]** **L'area della tua mano.** Appoggia una mano ben aperta su un foglio a quadretti del quaderno e tracciane il contorno con una matita.
	1. Misura il lato di un quadretto (o meglio: misura $10$ quadretti di fila e dividi per $10$!) e trova l'area di un singolo quadretto in $\text{cm}^2$. [sol: Su quadretti da $0{,}5 \text{ cm}$, l'area di un quadretto è $0{,}25 \text{ cm}^2$; su quadretti da $0{,}4 \text{ cm}$ è $0{,}16 \text{ cm}^2$.]
	2. Conta i quadretti completamente interni al contorno ($A_{\min}$) e quelli anche solo toccati dal contorno ($A_{\max}$), poi calcola $\overline{A} = \frac{A_{\max} + A_{\min}}{2}$, $\delta A = \frac{A_{\max} - A_{\min}}{2}$ e $\delta_r$. [sol: Valore tipico per una mano su quadretti da $0{,}5 \text{ cm}$: $110\text{–}160 \text{ cm}^2$ con $\delta_r \approx 10\text{–}15\%$.]
	3. Come potresti dimezzare all'incirca l'incertezza senza cambiare mano? [sol: Usando una griglia più fitta (per esempio carta millimetrata).]
3. **[E]** **Un pendolo: 1 oscillazione contro 10 oscillazioni.** Lega un piccolo oggetto (una gomma o un mazzo di chiavi) a uno spago o a un laccio lungo circa $60\text{–}100 \text{ cm}$, oppure usa la simulazione qui sotto. Con il cronometro del telefono (o con i pulsanti avvia/pausa della scena):
	1. misura cinque volte il tempo di *una* oscillazione completa (andata e ritorno), calcola $\overline{T_1} \pm \delta T_1$ e $\delta_r$;
	2. misura cinque volte il tempo di *dieci* oscillazioni complete, calcola $\overline{t_{10}} \pm \delta t_{10}$, poi dividi per $10$ per trovare $\overline{T_{10}} \pm \delta T_{10}$ e $\delta_r$;
	3. confronta i due risultati: sono compatibili? Quale metodo è più preciso e perché? [sol: I due risultati dovrebbero essere compatibili, ma la misura su $10$ oscillazioni ha un'incertezza (assoluta e relativa) $5\text{–}10$ volte più piccola, perché il tempo di reazione si distribuisce su $10$ oscillazioni invece che su una sola.]
	```physics
	{
	  "xlim": [-1.4, 1.4],
	  "ylim": [-1.6, 0.25],
	  "aspectRatio": "4:3",
	  "params": {
	    "L": { "val": 0.9, "min": 0.6, "max": 1.25, "step": 0.05, "random": true, "slider": false }
	  },
	  "state": { "th": 0.22, "w": 0 },
	  "ode": { "th": "w", "w": "-(g / L) * sin(th)" },
	  "time": { "max": 30 },
	  "objects": [
	    { "type": "ceiling", "from": [-0.8, 0], "to": [0.8, 0] },
	    { "id": "P", "type": "pendulum", "pivot": [0, 0], "length": "L", "theta": "th", "bob": 0.09, "color": "red1", "showVertical": true }
	  ],
	  "controls": [
	    { "type": "reveal", "label": "Mostra il periodo vero", "targets": ["type:readout"] }
	  ],
	  "readouts": [
	    { "label": "$T_{\\text{vero}}$", "value": "2 * pi * sqrt(L / g)", "unit": "s", "digits": 2, "hidden": true }
	  ],
	  "caption": "Avvia con ▷, conta 1 o 10 oscillazioni complete e premi pausa. Usa «Nuovi valori» per cambiare la lunghezza nascosta."
	}
	```
4. **[E]** **Dieci monete sulla bilancia da cucina.** Se hai in casa una bilancia da cucina (sensibilità tipica $1 \text{ g}$), misura una moneta da $1 \text{ €}$ e poi dieci monete identiche insieme. Se non hai una bilancia a casa, usa questi dati reali (bilancia con sensibilità $1 \text{ g}$): una moneta segna $8 \text{ g}$; dieci monete segnano $75 \text{ g}$.
	1. Scrivi la massa di una singola moneta dalla prima misura e calcola $\delta_r$. [sol: $8 \pm 1 \text{ g}$, $\delta_r \approx 13\%$]
	2. Ricava massa, incertezza e $\delta_r$ di una singola moneta dalla pesata di dieci monete. [sol: $7{,}5 \pm 0{,}1 \text{ g}$, $\delta_r \approx 1{,}3\%$]
	3. I due risultati sono compatibili? Quanto è migliorata la precisione? [sol: Sì: $[7;\,9]$ e $[7{,}4;\,7{,}6]$ si sovrappongono; l'incertezza relativa si è ridotta di dieci volte.]
5. **[EE]** **Densità di un oggetto di casa.** Scegli un oggetto a forma di parallelepipedo (per esempio un panetto di burro, un mazzo di carte nella scatola, un libro senza copertina sporgente o un cartone di succo pieno). Se non hai una bilancia da cucina, usa i dati di un mazzo di carte: $a = 9{,}1 \pm 0{,}1 \text{ cm}$, $b = 6{,}6 \pm 0{,}1 \text{ cm}$, $c = 1{,}8 \pm 0{,}1 \text{ cm}$, $m = 98 \pm 1 \text{ g}$.
	1. Calcola l'incertezza relativa di ciascuna delle quattro misure ($a, b, c, m$). [sol: $\delta_{r,a} = 1{,}1\%$, $\delta_{r,b} = 1{,}5\%$, $\delta_{r,c} = 5{,}6\%$, $\delta_{r,m} = 1{,}0\%$]
	2. Calcola il volume $V = a \cdot b \cdot c$ con la sua incertezza. [sol: $V = 108 \pm 9 \text{ cm}^3$ ($\delta_{r,V} = 8{,}2\%$)]
	3. Calcola la densità $\rho = m/V$ con incertezza assoluta e relativa. [sol: $\rho = 0{,}91 \pm 0{,}08 \text{ g/cm}^3$ ($\delta_{r,\rho} = 9{,}2\%$)]
	4. Quale singolo strumento cambieresti per migliorare la densità finale? [sol: Il righello (con un calibro per misurare lo spessore $c$, che da solo pesa per il $5{,}6\%$), non la bilancia!]
6. **[E]** **Il baricentro di una sagoma irregolare.** Determina sperimentalmente il baricentro di una figura piana irregolare e verificane la posizione. Ti servono: cartoncino rigido (ad esempio quello di una scatola di pasta o cereali), forbici, righello, matita, uno spillo o un chiodo sottile, filo da cucito (o spago sottile) e un piccolo peso (una rondella, una vite o una chiave).

	*Procedimento:*

	1. Ritaglia dal cartoncino una sagoma irregolare e non simmetrica, abbastanza grande da poterci lavorare bene (indicativamente $15\text{–}20 \text{ cm}$ di lato).
	2. Pratica almeno *tre fori* vicino al bordo, ben distanziati tra loro. Ogni foro deve essere leggermente più largo dello spillo o del chiodo, in modo che la sagoma possa oscillare liberamente senza attrito.
	3. Costruisci un filo a piombo legando il pesetto a un capo del filo.
	4. Sospendi la sagoma da uno dei fori infilandoci lo spillo (puoi piantarlo in un pannello di sughero, in un cartone spesso, o tenerlo fermo orizzontalmente) e appendi allo stesso spillo anche il filo a piombo.
	5. Quando sia la sagoma sia il filo sono fermi, segna con la matita un paio di punti sul cartoncino lungo la verticale del filo. Rimuovi la sagoma e traccia la retta con il righello.
	6. Ripeti l'operazione per tutti gli altri fori.
	7. Una volta individuato il baricentro, esegui una verifica pratica: prova a mettere la sagoma in equilibrio appoggiandola nel punto trovato sulla punta di una matita (o di uno stuzzicadenti).

	*Nella relazione:*

	- Documenta l'esperimento con una fotografia della sagoma con le rette tracciate e una della prova di equilibrio (non devi stampare le foto: inseriscile se scrivi la relazione al computer, oppure inviale in formato digitale se consegni la relazione su carta).
	- Descrivi cosa osservi nel punto in cui si incrociano le rette: si incontrano esattamente in un unico punto? Se no, come hai deciso dove posizionare il baricentro e come puoi stimare l'incertezza sulla sua posizione?
	- Indica quali sono le principali fonti di errore di questo metodo.
	- *Prova aggiuntiva (facoltativa):* ripeti il procedimento con una sagoma a forma di **C** o di **L** e commenta dove cade il punto che trovi.

7. **[EE]** **La grammatura della carta.** La *grammatura* $\sigma$ di un foglio di carta è definita come il rapporto tra la sua massa $m$ e la sua area $A$:

	$$\sigma = \frac{m}{A}$$

	e si esprime abitualmente in $\text{g/m}^2$. L'obiettivo è misurare la grammatura di un tipo di carta, verificare se il rapporto tra massa e superficie resta costante al variare della quantità di fogli e determinare il risultato completo di incertezza. Ti servono: una bilancia da cucina, un righello o un metro e almeno $40\text{–}50$ fogli tutti uguali. Puoi usare fogli A4 da stampante, fogli protocollo, post-it, oppure pagine di un giornale o di una rivista (togliendo copertina e graffette).

	*Procedimento:*

	1. Annota sensibilità e portata della bilancia e del righello.
	2. Misura direttamente i lati $a$ e $b$ di un foglio (non usare dimensioni prese da internet o dalla confezione). Calcola l'area $A$ di un singolo foglio (in $\text{m}^2$) e determina la sua incertezza applicando le regole di propagazione dell'incertezza.
	3. Prova a pesare *un solo foglio* sulla bilancia da cucina e calcola l'incertezza relativa $\frac{\delta m}{m}$ su questa misura di massa.
	4. Pesa poi gruppi via via più numerosi di fogli: per esempio $10, 20, 30, 40$ e $50$ fogli (puoi scegliere anche quantità diverse, purché tu raccolga almeno $5$ misure; se usi post-it o fogli piccoli, aumenta pure le quantità).
	5. Per ciascun gruppo di $N$ fogli, calcola l'area totale $A_{\text{tot}} = N \cdot A$ (in $\text{m}^2$) e il rapporto $\sigma = \frac{m_{\text{tot}}}{A_{\text{tot}}}$.
	6. Applica la propagazione dell'incertezza per determinare l'incertezza assoluta e relativa su $\sigma$ per ciascuna misura (o almeno per $1$ foglio, una misura intermedia e la misura con il numero massimo di fogli).

	*Promemoria sull'area totale di $N$ fogli:* indicando con $\frac{\delta X}{X}$ l'incertezza relativa di una misura $X$, poiché il numero di fogli $N$ è un numero esatto, l'incertezza relativa sull'area totale $A_{\text{tot}} = N \cdot A$ non cambia rispetto a quella del singolo foglio: $\frac{\delta A_{\text{tot}}}{A_{\text{tot}}} = \frac{\delta A}{A}$ (ovvero $\delta A_{\text{tot}} = N \cdot \delta A$).

	*Nella relazione:*

	- Riporta una fotografia del tuo allestimento (senza stamparla), la tabella completa con i dati misurati e calcolati, le unità di misura e le incertezze.
	- Mostra esplicitamente tutti i passaggi della propagazione dell'incertezza per l'area $A$ e per almeno un valore di $\sigma$.
	- Confronta i valori di $\sigma$ trovati nei diversi casi: sono compatibili tra loro? Puoi affermare che il rapporto massa/superficie $m_{\text{tot}}/A_{\text{tot}}$ è costante?
	- Scrivi la tua stima finale della grammatura nella forma $(\sigma \pm \delta\sigma)\;\text{g/m}^2$ con il corretto numero di cifre significative, motivando la scelta fatta tra le varie misure.
	- Rispondi brevemente: perché conviene pesare molti fogli insieme invece di uno solo? Nella misura con il maggior numero di fogli, pesa di più sull'incertezza finale l'errore sulla massa o quello sull'area?
	- Se disponi ancora della confezione della carta, confronta alla fine il tuo intervallo di misura con il valore stampato sull'etichetta.

8. **[F]** **Il rapporto $h/t^2$ in caduta libera (bonus).** Lascia cadere un oggetto piccolo e compatto (per esempio una pallina pesante, una monetina o un dado di metallo) da almeno $4\text{–}5$ altezze diverse $h$, misura il tempo di caduta $t$ e verifica se il rapporto $h/t^2$ rimane costante al variare dell'altezza, stimandone il valore.

	Con le altezze che si hanno a disposizione in casa, i tempi di caduta sono molto brevi e usare un cronometro a mano introduce un errore troppo grande. Dovrai quindi ideare un metodo più preciso per misurare $t$, scegliendo una delle due possibilità seguenti (o proponendone una tua):

	- *App Phyphox:* l'app gratuita *Phyphox* (per Android e iOS) contiene lo strumento *Cronometro acustico*, che avvia e ferma il conteggio grazie a due suoni captati dal microfono. Tocca a te capire come generare un suono netto nel momento esatto del rilascio e uno all'impatto, oltre a verificare dove posizionare il telefono e come regolare la soglia sonora.
	- *Video con lo smartphone:* puoi filmare la caduta (preferibilmente in *slow-motion*, controllando a quanti fotogrammi al secondo registra davvero il telefono) e leggere i tempi dai fotogrammi. Prima di registrare, ragiona su come individuare con precisione partenza e arrivo, su quale riferimento metrico inserire nell'inquadratura e su come evitare distorsioni dovute alla prospettiva.

	*Nella relazione:* descrivi chiaramente il sistema che hai ideato per misurare $h$ e $t$ (con una foto dell'allestimento, senza stamparla) e gli accorgimenti usati per ridurre gli errori; esegui più prove per ogni altezza, riporta tabella e calcolo di $h/t^2$ con stima delle incertezze, e commenta i risultati ottenuti e i limiti del tuo metodo.

### Misure dirette, cifre significative e compatibilità

1. **[T]** **Trova e correggi l'errore.** Ciascuna delle seguenti misure è scritta in modo scorretto. Riscrivila correttamente rispettando la regola di una sola cifra significativa sull'incertezza e l'allineamento decimale:
	1. $L = 14{,}32 \pm 0{,}3 \text{ cm}$ [sol: $14{,}3 \pm 0{,}3 \text{ cm}$]
	2. $m = 48{,}6 \pm 0{,}02 \text{ g}$ [sol: $48{,}60 \pm 0{,}02 \text{ g}$]
	3. $t = 0{,}453 \pm 0{,}024 \text{ s}$ [sol: $0{,}45 \pm 0{,}02 \text{ s}$]
	4. $V = 124{,}7 \pm 3{,}2 \text{ mL}$ [sol: $125 \pm 3 \text{ mL}$]
	5. $\rho = 1{,}028 \pm 0{,}046 \text{ g/cm}^3$ [sol: $1{,}03 \pm 0{,}05 \text{ g/cm}^3$]
	6. $d = 1240 \pm 28 \text{ m}$ [sol: $1240 \pm 30 \text{ m}$]
2. **[T]** Indica quante cifre significative ha ciascuno dei seguenti valori (scritti senza incertezza esplicita):
	1. $4{,}20 \text{ cm}$ [sol: $3$]
	2. $0{,}035 \text{ kg}$ [sol: $2$ (gli zeri iniziali non contano)]
	3. $0{,}0350 \text{ kg}$ [sol: $3$ (lo zero finale dopo la virgola conta)]
	4. $205 \text{ s}$ [sol: $3$]
	5. $3{,}0 \cdot 10^2 \text{ m}$ [sol: $2$]
3. **[T]** Ordina dalla più precisa alla meno precisa le seguenti misure, calcolando per ciascuna l'incertezza relativa $\delta_r = \frac{\delta x}{\overline{x}}$ in percentuale:
	- $A = 12{,}0 \pm 0{,}2 \text{ cm}$
	- $B = 450 \pm 5 \text{ cm}$
	- $C = 2{,}5 \pm 0{,}1 \text{ s}$

	[sol: $\delta_{r,A} = 1{,}7\%$; $\delta_{r,B} = 1{,}1\%$; $\delta_{r,C} = 4{,}0\%$. Dalla più precisa alla meno precisa: $B$, poi $A$, poi $C$ (anche se $B$ ha l'incertezza assoluta più grande!).]
4. **[E]** Cinque studenti cronometrano la caduta di una pallina con un cronometro di sensibilità $0{,}01 \text{ s}$ e ottengono:

	$$0{,}82 \text{ s}, \quad 0{,}78 \text{ s}, \quad 0{,}85 \text{ s}, \quad 0{,}80 \text{ s}, \quad 0{,}85 \text{ s}$$

	Calcola il valore medio $\overline{t}$, l'incertezza $\delta t$ (con la semidispersione), scrivi il risultato in forma corretta e calcola $\delta_r$ in percentuale.
	[sol: $\overline{t} = 0{,}82 \text{ s}$; $\delta t = \frac{0{,}85 - 0{,}78}{2} = 0{,}035 \text{ s} \to 0{,}04 \text{ s}$; risultato: $t = 0{,}82 \pm 0{,}04 \text{ s}$; $\delta_r \approx 4\text{–}5\%$.]
5. **[E]** Un gruppo misura sei volte la lunghezza di un tavolo con un metro a nastro di sensibilità $0{,}1 \text{ cm}$ e annota i valori seguenti (in $\text{cm}$):

	$$120{,}4 \quad 120{,}6 \quad 120{,}2 \quad 102{,}5 \quad 120{,}5 \quad 120{,}3$$

	1. Osserva i dati prima di fare conti: c'è un valore sospetto? Che cosa può essere successo? [sol: $102{,}5 \text{ cm}$ è quasi $18 \text{ cm}$ diverso dagli altri: probabilmente sono state scambiate due cifre ($102$ al posto di $120$) trascrivendo il dato.]
	2. Scartato lo sbaglio evidente, calcola $\overline{L} \pm \delta L$ e l'incertezza relativa $\delta_r$. [sol: $L = 120{,}4 \pm 0{,}2 \text{ cm}$, $\delta_r \approx 0{,}17\%$]
6. **[E]** Per misurare il periodo di un pendolo, un gruppo cronometra $5$ volte la durata di $10$ oscillazioni complete (sensibilità del cronometro $0{,}1 \text{ s}$):

	$$14{,}2 \text{ s}, \quad 14{,}5 \text{ s}, \quad 14{,}1 \text{ s}, \quad 14{,}4 \text{ s}, \quad 14{,}3 \text{ s}$$

	1. Determina $\overline{t_{10}} \pm \delta t_{10}$. [sol: $14{,}3 \pm 0{,}2 \text{ s}$]
	2. Ricava il periodo di una singola oscillazione $\overline{T} \pm \delta T$ e l'incertezza relativa $\delta_r$. [sol: $T = 1{,}43 \pm 0{,}02 \text{ s}$, $\delta_r = 1{,}4\%$ (la stessa di $t_{10}$!)]
7. **[E]** La figura rappresenta una macchia disegnata su carta a quadretti di lato $1 \text{ cm}$ (area di ciascun quadretto: $1 \text{ cm}^2$). Determina $A_{\min}$, $A_{\max}$, scrivi l'area nella forma $\overline{A} \pm \delta A$ e calcola l'incertezza relativa $\delta_r$. Solo dopo aver contato, premi il pulsante per verificare.
	```physics
	{
	  "xlim": [0, 7],
	  "ylim": [0, 6],
	  "aspectRatio": "7:6",
	  "grid": 1,
	  "axes": false,
	  "objects": [
	    { "id": "in1", "type": "block", "at": [2.5, 2.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "in2", "type": "block", "at": [2.5, 3.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "in3", "type": "block", "at": [3.5, 2.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "in4", "type": "block", "at": [3.5, 3.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "in5", "type": "block", "at": [4.5, 2.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "in6", "type": "block", "at": [4.5, 3.5], "size": [1, 1], "fill": "#4ebf6255", "color": "#4ebf62", "hidden": true },
	    { "id": "b01", "type": "block", "at": [1.5, 1.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b02", "type": "block", "at": [1.5, 2.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b03", "type": "block", "at": [1.5, 3.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b04", "type": "block", "at": [1.5, 4.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b05", "type": "block", "at": [2.5, 1.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b06", "type": "block", "at": [2.5, 4.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b07", "type": "block", "at": [3.5, 1.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b08", "type": "block", "at": [3.5, 4.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b09", "type": "block", "at": [4.5, 1.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b10", "type": "block", "at": [4.5, 4.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b11", "type": "block", "at": [5.5, 1.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b12", "type": "block", "at": [5.5, 2.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b13", "type": "block", "at": [5.5, 3.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    { "id": "b14", "type": "block", "at": [5.5, 4.5], "size": [1, 1], "fill": "#ff912a38", "color": "#ff912a", "hidden": true },
	    {
	      "type": "path",
	      "parametric": {
	        "x": "3.7 + (2.05 + 0.35*cos(2*t) + 0.25*sin(t) - 0.25*cos(3*t))*cos(t)",
	        "y": "2.85 + (2.05 + 0.35*cos(2*t) + 0.25*sin(t) - 0.25*cos(3*t))*sin(t)",
	        "t": [0, 6.2832]
	      },
	      "color": "red1",
	      "width": 2.4
	    }
	  ],
	  "controls": [
	    { "type": "reveal", "label": "Mostra quadretti interni e di bordo", "targets": ["in*", "b*"] }
	  ],
	  "caption": "Ogni quadretto della griglia ha lato 1 cm. Conta prima i quadretti interamente dentro (area minima), poi aggiungi quelli attraversati dal bordo (area massima)."
	}
	```

	[sol: Quadretti interni $A_{\min} = 6 \text{ cm}^2$; quadretti sul bordo $= 14$, quindi $A_{\max} = 20 \text{ cm}^2$. $\overline{A} = \frac{20 + 6}{2} = 13 \text{ cm}^2$, $\delta A = \frac{20 - 6}{2} = 7 \text{ cm}^2$; $A = 13 \pm 7 \text{ cm}^2$ ($\delta_r \approx 54\%$).]
8. **[E]** **Compatibilità.** Quattro gruppi misurano la densità dello stesso campione d'acqua e ottengono:
	- Gruppo 1: $0{,}99 \pm 0{,}02 \text{ g/cm}^3$
	- Gruppo 2: $1{,}02 \pm 0{,}01 \text{ g/cm}^3$
	- Gruppo 3: $0{,}94 \pm 0{,}02 \text{ g/cm}^3$
	- Gruppo 4: $1{,}04 \pm 0{,}03 \text{ g/cm}^3$

	Rappresenta i quattro intervalli su una retta graduata e rispondi:
	1. Quali gruppi sono compatibili con il valore atteso $1{,}00 \text{ g/cm}^3$? [sol: Solo il Gruppo 1 ($[0{,}97;\,1{,}01]$); G2 e G4 si fermano a $1{,}01$.]
	2. Il Gruppo 1 è compatibile con il Gruppo 2? E con il Gruppo 4? [sol: Sì in entrambi i casi, al limite: gli intervalli si toccano in $1{,}01 \text{ g/cm}^3$.]
	3. Che cosa puoi ipotizzare per il Gruppo 3? [sol: $[0{,}92;\,0{,}96]$ è incompatibile con tutti gli altri: probabile errore sistematico (per esempio tara errata o bolla d'aria nella buretta).]

### Propagazione dell'incertezza

1. **[E]** **Strisce di carta: somma e differenza.** Due strisce rappresentano le misure $A = 5{,}2 \pm 0{,}4 \text{ cm}$ e $B = 2{,}8 \pm 0{,}3 \text{ cm}$.
	1. Prima di usare la simulazione, prevedi $A + B$ con incertezza assoluta e relativa. [sol: $8{,}0 \pm 0{,}7 \text{ cm}$ ($\delta_r = 9\%$)]
	2. Prevedi $A - B$ con incertezza assoluta e relativa. [sol: $2{,}4 \pm 0{,}7 \text{ cm}$ ($\delta_r = 29\%$)]
	3. Verifica con le strisce interattive qui sotto, piegando le zone di incertezza (selettori $s_A$ e $s_B$: $-1$ minimo, $0$ valore medio, $+1$ massimo) per ottenere il massimo e il minimo prima della somma e poi della differenza. [sol: Per massimizzare $A - B$ si prende $A_{\max}$ ($s_A = +1$) e $B_{\min}$ ($s_B = -1$): $5{,}6 - 2{,}5 = 3{,}1 \text{ cm}$.]
	```physics
	{
	  "xlim": [0, 10],
	  "ylim": [0, 3.2],
	  "aspectRatio": "16:5",
	  "params": {
	    "modo": { "val": 0, "min": 0, "max": 1, "step": 1, "slider": false },
	    "sA": { "val": 0, "min": -1, "max": 1, "step": 1, "label": "piega A (-1 min, 0 medio, +1 max)" },
	    "sB": { "val": 0, "min": -1, "max": 1, "step": 1, "label": "piega B (-1 min, 0 medio, +1 max)" }
	  },
	  "objects": [
	    { "type": "path", "points": [[0.6, 0.3], [0.6, 2.9]], "color": "black", "width": 3 },
	    { "type": "block", "at": ["0.6 + (5.2 + sA*0.4)/2", 2.2], "size": ["5.2 + sA*0.4", 0.5], "color": "red1", "fill": "#e64b2c22", "label": "A" },
	    { "type": "block", "at": ["0.6 + 5.2", 2.2], "size": [0.8, 0.5], "color": "red1", "fill": "#e64b2c44", "opacity": 0.6 },
	    { "type": "path", "points": [[5.4, 1.95], [5.4, 2.45]], "color": "red1", "dash": "4 3", "width": 1.3 },
	    { "type": "path", "points": [[5.8, 1.95], [5.8, 2.45]], "color": "red1", "width": 1.8 },

	    { "type": "block", "at": ["0.6 + (1 - modo)*(5.2 + sA*0.4) + (2.8 + sB*0.3)/2", 1.3], "size": ["2.8 + sB*0.3", 0.5], "color": "blue", "fill": "#257fbe22", "label": "B" },
	    { "type": "block", "at": ["0.6 + (1 - modo)*(5.2 + sA*0.4) + 2.8", 1.3], "size": [0.6, 0.5], "color": "blue", "fill": "#257fbe44", "opacity": 0.6 },

	    { "type": "dimension", "from": [0.6, 0.55], "to": ["0.6 + 5.2 + sA*0.4 + 2.8 + sB*0.3", 0.55], "offset": 0, "unit": "cm", "digits": 1, "color": "black", "show": "modo < 0.5" },
	    { "type": "dimension", "from": ["0.6 + 2.8 + sB*0.3", 0.55], "to": ["0.6 + 5.2 + sA*0.4", 0.55], "offset": 0, "unit": "cm", "digits": 1, "color": "black", "show": "modo > 0.5" }
	  ],
	  "controls": [
	    { "type": "toggle", "label": "Passa a differenza (A − B)", "param": "modo", "on": 1, "off": 0 }
	  ],
	  "readouts": [
	    { "label": "A", "value": "5.2 + sA*0.4", "unit": "cm", "digits": 1 },
	    { "label": "B", "value": "2.8 + sB*0.3", "unit": "cm", "digits": 1 },
	    { "label": "risultato", "value": "modo < 0.5 ? (5.2 + sA*0.4) + (2.8 + sB*0.3) : (5.2 + sA*0.4) - (2.8 + sB*0.3)", "unit": "cm", "digits": 1 }
	  ],
	  "caption": "Il bordo spesso a sinistra è l'inizio della misura; la zona colorata più intensa è la fascia di incertezza."
	}
	```
2. **[E]** Dati $a = 18{,}4 \pm 0{,}3 \text{ cm}$ e $b = 12{,}1 \pm 0{,}2 \text{ cm}$, calcola $a + b$ e $a - b$ con incertezza assoluta e relativa. Perché l'incertezza relativa della differenza è molto maggiore di quella della somma?
	[sol: $a + b = 30{,}5 \pm 0{,}5 \text{ cm}$ ($\delta_r = 1{,}6\%$); $a - b = 6{,}3 \pm 0{,}5 \text{ cm}$ ($\delta_r = 7{,}9\%$). L'incertezza assoluta resta $0{,}5 \text{ cm}$, ma viene divisa per un valore medio quasi cinque volte più piccolo.]
3. **[EE]** **La pila di libri.** Vuoi misurare lo spessore di un libro sottile. Invece di misurarlo direttamente, misuri con un righello (sensibilità $0{,}1 \text{ cm}$) l'altezza di una pila di libri con quel libro in cima ($H_1 = 24{,}6 \pm 0{,}1 \text{ cm}$) e poi senza quel libro ($H_2 = 23{,}2 \pm 0{,}1 \text{ cm}$).
	1. Calcola lo spessore $s = H_1 - H_2$ con incertezza assoluta e relativa. [sol: $s = 1{,}4 \pm 0{,}2 \text{ cm}$, $\delta_{r,s} = 14\%$]
	2. Confronta $\delta_{r,s}$ con l'incertezza relativa che avresti ottenuto misurando direttamente il libro ($1{,}4 \pm 0{,}1 \text{ cm}$). Che lezione ne ricavi sulla sottrazione di due misure vicine? [sol: Direttamente avresti ottenuto $\delta_r = 7\%$ (metà incertezza!). Sottrarre due numeri grandi e vicini raddoppia l'incertezza assoluta lasciando un valore medio piccolo, quindi fa esplodere l'incertezza relativa.]
4. **[E]** Misuri i lati di una cartolina con un righello: $b = 14{,}5 \pm 0{,}1 \text{ cm}$ e $h = 8{,}2 \pm 0{,}1 \text{ cm}$.
	1. Calcola il perimetro $P = 2b + 2h$ con la sua incertezza. [sol: $45{,}4 \pm 0{,}4 \text{ cm}$]
	2. Calcola l'area $A = b \cdot h$ con la regola delle incertezze relative, poi verifica il risultato calcolando $A_{\min}$ e $A_{\max}$. [sol: $A = 119 \pm 2 \text{ cm}^2$ ($\delta_{r,A} = 1{,}9\%$; $A_{\min} = 116{,}64 \text{ cm}^2$, $A_{\max} = 121{,}18 \text{ cm}^2$)]
5. **[EE]** **Il metodo del bordo.** Le strisce $I = 20{,}0 \pm 0{,}4 \text{ cm}$ e $J = 10{,}0 \pm 0{,}3 \text{ cm}$ formano base e altezza di un rettangolo.
	1. Calcola $\delta_{r,I}$, $\delta_{r,J}$ e l'area $A = I \cdot J$ con la sua incertezza. [sol: $\delta_{r,I} = 2{,}0\%$, $\delta_{r,J} = 3{,}0\%$, $\delta_{r,A} = 5{,}0\%$; $A = 200 \pm 10 \text{ cm}^2$]
	2. Qualcuno propone: «$\delta A = \delta I + \delta J = 0{,}7 \text{ cm}^2$». Perché questa formula è sbagliata già guardando le unità di misura? [sol: $\delta I + \delta J$ è una lunghezza (in $\text{cm}$), non un'area (in $\text{cm}^2$)!]
	3. Se potessi migliorare la misura di un solo lato (dimezzandone l'incertezza), quale sceglieresti tra $I$ e $J$? Motiva con i numeri. [sol: Conviene migliorare $J$: ha l'incertezza relativa maggiore ($3{,}0\%$ contro $2{,}0\%$) perché il bordo lungo $I$ ($20 \text{ cm} \cdot 0{,}3 \text{ cm} = 6 \text{ cm}^2$) pesa più del bordo lungo $J$ ($10 \text{ cm} \cdot 0{,}4 \text{ cm} = 4 \text{ cm}^2$).]
6. **[EE]** Un blocchetto di marmo ha massa $m = 216 \pm 1 \text{ g}$ e volume $V = 80 \pm 2 \text{ cm}^3$. Calcola la densità $\rho = m/V$ (in $\text{g/cm}^3$ e in $\text{kg/m}^3$) sia con la regola delle incertezze relative sia con il metodo di $\rho_{\max}$ e $\rho_{\min}$.
	[hint: Ricorda che $1 \text{ g/cm}^3 = 1000 \text{ kg/m}^3$.]
	[sol: $\delta_{r,m} = 0{,}46\%$, $\delta_{r,V} = 2{,}5\%$, $\delta_{r,\rho} \approx 3{,}0\%$; $\rho = 2{,}70 \pm 0{,}08 \text{ g/cm}^3$ (cioè $2700 \pm 80 \text{ kg/m}^3$). Con min/max: $\rho_{\min} = 2{,}622$, $\rho_{\max} = 2{,}782 \implies 2{,}70 \pm 0{,}08 \text{ g/cm}^3$.]

---

## Quesiti

1. **[T]** Un tuo compagno misura la lunghezza del banco con un righello da $1 \text{ mm}$ e dice: «Ho ottenuto $130{,}2 \pm 0{,}1 \text{ cm}$, quindi ho fatto un errore di un millimetro». Sei d'accordo con il modo in cui ha usato la parola *errore*? Spiega la differenza tra *incertezza* ed *errore*.
	[sol: No: $0{,}1 \text{ cm}$ è l'incertezza della misura, dovuta al limite dello strumento (non si può eliminare). Un errore (sbaglio) sarebbe per esempio leggere male la tacca o partire da $1 \text{ cm}$ invece che da $0$.]
2. **[T]** Classifica ciascuna situazione come *errore casuale* o *errore sistematico*, motivando la scelta:
	1. cronometri cinque volte la caduta di una gomma dal banco e ottieni tempi leggermente diversi; [sol: casuale]
	2. pesi cinque volte un bicchiere d'acqua su una bilancia digitale dimenticandoti di premere «tara» (a vuoto la bilancia segnava $1{,}4 \text{ g}$); [sol: sistematico]
	3. misuri un foglio con un righello che ha l'estremità iniziale consumata di circa $2 \text{ mm}$; [sol: sistematico]
	4. leggi sempre il menisco della buretta guardando dall'alto invece che all'altezza dell'occhio. [sol: sistematico (parallasse)]
3. **[T]** Hai a disposizione due bilance: la bilancia A ha portata $200 \text{ g}$ e sensibilità $0{,}01 \text{ g}$; la bilancia B ha portata $5 \text{ kg}$ e sensibilità $1 \text{ g}$. Quale sceglieresti per misurare ciascuna massa? Motiva ogni scelta.
	1. Una moneta da $1 \text{ €}$ (circa $7{,}5 \text{ g}$). [sol: A: rientra nella portata ed è molto più sensibile.]
	2. Un dizionario (circa $1{,}8 \text{ kg}$). [sol: B: la massa supera la portata di A.]
	3. $50 \text{ mL}$ d'acqua in un becher da $40 \text{ g}$. [sol: A: circa $90 \text{ g} < 200 \text{ g}$, con sensibilità cento volte migliore.]
4. **[E]** In laboratorio una studentessa pesa cinque volte lo stesso dado metallico su una bilancia da cucina (sensibilità $1 \text{ g}$) e ottiene sempre lo stesso valore: $18 \text{ g}$, $18 \text{ g}$, $18 \text{ g}$, $18 \text{ g}$, $18 \text{ g}$. Calcola la semidispersione $\frac{x_{\max} - x_{\min}}{2}$ e conclude: «$m = 18 \pm 0 \text{ g}$, quindi la misura è esatta!». Dov'è l'inganno? Come va scritta correttamente la misura?
	[sol: La semidispersione vale $0$ solo perché lo strumento è troppo poco sensibile per cogliere piccole variazioni. L'incertezza non può mai essere inferiore alla sensibilità: $m = 18 \pm 1 \text{ g}$.]
5. **[E]** Un cronometro digitale segna i centesimi di secondo ($0{,}01 \text{ s}$). Per misurare il periodo di un pendolo, un gruppo cronometra $10$ oscillazioni una sola volta e trova $16{,}42 \text{ s}$, poi scrive $T = 1{,}642 \pm 0{,}001 \text{ s}$. Che cosa c'è che non va in quell'incertezza?
	[hint: Chi avvia e ferma il cronometro? Quanto vale all'incirca il tempo di reazione umano?]
	[sol: Il cronometro segna $0{,}01 \text{ s}$, ma il tempo di reazione umano è intorno a $0{,}1\text{–}0{,}2 \text{ s}$: è quello (non la sensibilità del display) a dominare l'incertezza di $t_{10}$. Ripetendo la misura di $10$ oscillazioni si ottiene un'incertezza realistica intorno a $0{,}02 \text{ s}$ sul singolo periodo, non $0{,}001 \text{ s}$.]
6. **[E]** Un amico dice: «Un sasso cade più velocemente di un foglio di carta perché ha massa maggiore: più un oggetto è pesante, più cade in fretta». Come gli dimostreresti, usando solo un libro, una gomma e un foglio di carta, che la sua spiegazione non regge? Prima di avviare la simulazione qui sotto, prevedi che cosa succede quando si toglie l'aria dalla stanza, poi verifica.
	```physics
	{
	  "xlim": [0, 5],
	  "ylim": [0, 4.0],
	  "aspectRatio": "4:3",
	  "params": {
	    "aria": { "val": 1, "min": 0, "max": 1, "step": 1, "slider": false }
	  },
	  "state": { "y1": 3.5, "v1": 0, "s1": 1, "y2": 3.5, "v2": 0, "s2": 1 },
	  "ode": {
	    "y1": "s1 * v1",
	    "v1": "s1 * (-g - aria * 0.1 * v1 * abs(v1))",
	    "s1": "0",
	    "y2": "s2 * v2",
	    "v2": "s2 * (-g - aria * 12 * v2 * abs(v2))",
	    "s2": "0"
	  },
	  "events": [
	    { "when": "y1 <= 0.35", "set": { "s1": 0, "v1": 0, "y1": 0.35 }, "once": true },
	    { "when": "y2 <= 0.25", "set": { "s2": 0, "v2": 0, "y2": 0.25 }, "once": true }
	  ],
	  "time": { "max": 4.2, "stopWhen": "s1 < 0.5 && s2 < 0.5" },
	  "objects": [
	    { "id": "suolo", "type": "ground", "from": [0, 0.2], "to": [5, 0.2] },
	    { "id": "gomma", "type": "block", "at": [1.5, "y1"], "size": [0.45, 0.3], "color": "red1", "fill": "#e64b2c33", "label": "gomma" },
	    { "id": "foglio", "type": "block", "at": [3.5, "y2"], "size": [0.8, 0.08], "color": "blue", "fill": "#257fbe33", "label": "foglio" }
	  ],
	  "controls": [
	    { "type": "toggle", "label": "Vuoto (senza aria)", "param": "aria", "on": 0, "off": 1 }
	  ],
	  "readouts": [
	    { "label": "$h_{\\text{gomma}}$", "value": "y1 - 0.35", "unit": "m", "digits": 2 },
	    { "label": "$h_{\\text{foglio}}$", "value": "y2 - 0.25", "unit": "m", "digits": 2 }
	  ],
	  "caption": "Lascia cadere gomma e foglio nell'aria, poi premi «Vuoto (senza aria)» e ripeti."
	}
	```

	[sol: Appoggiando il foglio sopra il libro (che taglia l'aria) oppure appallottolando il foglio, i due oggetti arrivano a terra insieme. Nell'aria è la resistenza dell'aria a frenare il foglio aperto; nel vuoto cadono allo stesso modo indipendentemente dalla massa.]
7. **[EE]** Qual è la differenza tra *massa inerziale* e *massa gravitazionale*? Descrivi due semplici esperimenti: uno per confrontare la massa inerziale di due oggetti (senza usare una bilancia) e uno per confrontare la loro massa gravitazionale (senza lasciarli cadere).
	[sol: La massa inerziale misura quanto è difficile mettere in moto o fermare un corpo (per esempio spingendo due carrelli o due bottiglie su un tavolo liscio con la stessa spinta). La massa gravitazionale misura quanto intensamente la Terra attira un corpo (per esempio appendendolo a una molla o appoggiandolo su una bilancia a molla e osservando di quanto si deforma la molla).]
8. **[EE]** Un blocchetto di legno galleggia nell'acqua, mentre una graffetta d'acciaio molto più leggera va a fondo. Perché non basta dire «il legno è più leggero dell'acciaio»? Che grandezza bisogna confrontare?
	[sol: Non conta la massa totale ma la *densità* ($\rho = m/V$): l'acciaio ha densità molto maggiore dell'acqua ($\approx 7{,}9 \text{ g/cm}^3 > 1{,}0 \text{ g/cm}^3$), mentre il legno ha densità minore dell'acqua ($\approx 0{,}5\text{–}0{,}8 \text{ g/cm}^3$).]

---

## Quiz

1. **[T]** Quale tra le seguenti misure è scritta correttamente (rispettando la regola di una sola cifra significativa sull'incertezza)?
	- **(a)** $12{,}45 \pm 0{,}2 \text{ cm}$
	- **(b)** $12{,}4 \pm 0{,}23 \text{ cm}$
	- **(c)** $12{,}4 \pm 0{,}2 \text{ cm}$
	- **(d)** $12 \pm 0{,}2 \text{ cm}$

	[sol: (c): l'incertezza ha una sola cifra significativa (decimi) e il valore medio si ferma ai decimi.]
2. **[T]** Quale delle seguenti affermazioni sugli errori sistematici è corretta?
	- **(a)** Si eliminano ripetendo la misura molte volte e calcolando la media.
	- **(b)** Spostano tutte le misure sempre nello stesso verso, per eccesso o per difetto.
	- **(c)** Sono dovuti esclusivamente al tempo di reazione umano.
	- **(d)** Rendono l'incertezza relativa sempre uguale a zero.

	[sol: (b): ripetere la misura riduce solo gli errori casuali, non quelli sistematici.]
3. **[T]** Quale tra queste misure è la più precisa?
	- **(a)** $10{,}0 \pm 0{,}5 \text{ cm}$
	- **(b)** $100 \pm 2 \text{ cm}$
	- **(c)** $5{,}0 \pm 0{,}2 \text{ s}$
	- **(d)** $20 \pm 1 \text{ g}$

	[sol: (b): ha l'incertezza relativa più piccola ($\delta_r = 2\%$, contro $5\%$ per (a), $4\%$ per (c) e $5\%$ per (d)).]
4. **[E]** Due lunghezze misurano $A = 10{,}0 \pm 0{,}3 \text{ cm}$ e $B = 6{,}0 \pm 0{,}2 \text{ cm}$. Quanto vale $A - B$ con la sua incertezza?
	- **(a)** $4{,}0 \pm 0{,}1 \text{ cm}$
	- **(b)** $4{,}0 \pm 0{,}2 \text{ cm}$
	- **(c)** $4{,}0 \pm 0{,}3 \text{ cm}$
	- **(d)** $4{,}0 \pm 0{,}5 \text{ cm}$

	[sol: (d): nella differenza, esattamente come nella somma, le incertezze assolute si sommano ($0{,}3 + 0{,}2 = 0{,}5 \text{ cm}$).]
5. **[E]** Un gruppo ottiene per la densità di un liquido $\rho_1 = 0{,}96 \pm 0{,}03 \text{ g/mL}$. Con quale tra i seguenti risultati *non* è compatibile?
	- **(a)** $1{,}00 \pm 0{,}02 \text{ g/mL}$
	- **(b)** $0{,}92 \pm 0{,}02 \text{ g/mL}$
	- **(c)** $1{,}02 \pm 0{,}01 \text{ g/mL}$
	- **(d)** $0{,}99 \pm 0{,}01 \text{ g/mL}$

	[sol: (c): gli intervalli $[0{,}93;\,0{,}99]$ e $[1{,}01;\,1{,}03]$ non si sovrappongono.]
6. **[E]** In una stanza completamente priva d'aria lasci cadere contemporaneamente, dalla stessa altezza, una sfera di ferro da $1 \text{ kg}$ e una piuma da $1 \text{ g}$. Che cosa succede?
	- **(a)** Arriva molto prima la sfera di ferro, perché ha massa maggiore.
	- **(b)** Arrivano a terra nello stesso istante.
	- **(c)** La piuma resta sospesa, perché nel vuoto non c'è gravità.
	- **(d)** Arriva prima la sfera solo se viene lasciata da più di $2 \text{ m}$.

	[sol: (b): nel vuoto non c'è resistenza dell'aria (ma la gravità agisce normalmente!) e tutti i corpi cadono allo stesso modo.]
7. **[EE]** Per misurare la densità di un cubetto metallico ottieni $\delta_{r,m} = 0{,}2\%$ sulla massa e $\delta_{r,V} = 8\%$ sul volume. Se potessi comprare una bilancia dieci volte più sensibile, l'incertezza relativa sulla densità $\delta_{r,\rho}$:
	- **(a)** diventerebbe circa dieci volte più piccola;
	- **(b)** si dimezzerebbe;
	- **(c)** cambierebbe pochissimo, restando intorno all'$8\%$;
	- **(d)** diventerebbe zero.

	[sol: (c): $\delta_{r,\rho} = \delta_{r,m} + \delta_{r,V}$ passa da $8{,}2\%$ a $8{,}02\%$; il collo di bottiglia è la misura del volume, non la massa.]

---

## Problemi

### Allenamento alla relazione e alla prova in classe

Questi problemi riproducono l'analisi dati richiesta nella relazione di laboratorio e nella prova in classe (con tabelle di dati, propagazione dell'incertezza, compatibilità e scelta dello strumento da migliorare). Per confrontare i risultati usa la tabella di riferimento qui sotto:

| Sostanza | Densità di riferimento ($\text{g/cm}^3$ o $\text{g/mL}$) |
| :--- | :---: |
| Alcool etilico | $0{,}79$ |
| Olio di semi | $0{,}92$ |
| Acqua (a $20\text{ °C}$) | $1{,}00$ |
| Alluminio | $2{,}70$ |
| Ferro | $7{,}87$ |
| Ottone | $8{,}5$ |
| Rame | $8{,}96$ |

1. **[E]** **Densità di un liquido sconosciuto con buretta e becher.** Un gruppo misura la densità di un liquido trasparente usando una buretta (portata $50 \text{ mL}$, sensibilità $0{,}1 \text{ mL}$), un becher e una bilancia digitale (portata $500 \text{ g}$, sensibilità $0{,}1 \text{ g}$). La massa del becher vuoto è $m_0 = 42{,}3 \pm 0{,}1 \text{ g}$ (non usano il tasto tara).
	- *Prova 1 (volume piccolo):* versano $V_1 = 5{,}2 \pm 0{,}1 \text{ mL}$; la bilancia segna $m_{\text{tot},1} = 47{,}1 \pm 0{,}1 \text{ g}$.
	- *Prova 2 (volume grande):* continuano fino a $V_2 = 45{,}4 \pm 0{,}1 \text{ mL}$; la bilancia segna $m_{\text{tot},2} = 84{,}1 \pm 0{,}1 \text{ g}$.

	1. Per ciascuna prova calcola la massa del liquido $m = m_{\text{tot}} - m_0$ con la sua incertezza assoluta e relativa. [sol: Prova 1: $m_1 = 4{,}8 \pm 0{,}2 \text{ g}$ ($\delta_{r,m} = 4{,}2\%$); Prova 2: $m_2 = 41{,}8 \pm 0{,}2 \text{ g}$ ($\delta_{r,m} = 0{,}48\%$)]
	2. Calcola $\delta_{r,V}$ e la densità $\rho \pm \delta \rho$ nelle due prove. [sol: Prova 1: $\delta_{r,V} = 1{,}9\%$, $\rho_1 = 0{,}92 \pm 0{,}06 \text{ g/mL}$; Prova 2: $\delta_{r,V} = 0{,}22\%$, $\rho_2 = 0{,}921 \pm 0{,}006 \text{ g/mL}$]
	3. Di quale liquido si tratta, in base alla tabella? I due risultati sono compatibili tra loro? [sol: Olio di semi ($0{,}92 \text{ g/mL}$): entrambe le prove sono compatibili tra loro e solo con l'olio.]
	4. Osserva $\delta_{r,m}$ e $\delta_{r,V}$ nella Prova 2: quale singolo passaggio o strumento cambieresti per ridurre l'incertezza finale? Motiva con i dati. [sol: In entrambe le prove $\delta_{r,m}$ è più del doppio di $\delta_{r,V}$, anche perché sottrarre $m_0$ raddoppia $\delta m$ a $0{,}2 \text{ g}$: conviene usare una bilancia più sensibile ($0{,}01 \text{ g}$) oppure azzerare con il tasto tara.]
2. **[EE]** **Densità di un solido regolare.** Un parallelepipedo metallico viene misurato con una bilancia (portata $200 \text{ g}$, sensibilità $0{,}1 \text{ g}$) e un righello (portata $30 \text{ cm}$, sensibilità $0{,}1 \text{ cm}$):

	$$m = 64{,}8 \pm 0{,}1 \text{ g}, \qquad a = 4{,}0 \pm 0{,}1 \text{ cm}, \qquad b = 3{,}0 \pm 0{,}1 \text{ cm}, \qquad c = 2{,}0 \pm 0{,}1 \text{ cm}$$

	1. Organizza i dati in una tabella completa di unità di misura, incertezza assoluta e incertezza relativa (in $\%$). [sol: $\delta_{r,m} = 0{,}15\%$; $\delta_{r,a} = 2{,}5\%$; $\delta_{r,b} = 3{,}3\%$; $\delta_{r,c} = 5{,}0\%$]
	2. Calcola il volume $V = a \cdot b \cdot c$ con la sua incertezza. [sol: $V = 24 \pm 3 \text{ cm}^3$ ($\delta_{r,V} = 10{,}8\%$)]
	3. Calcola la densità $\rho = m/V$ con incertezza assoluta e relativa, e verifica con quale metallo della tabella è compatibile. [sol: $\rho = 2{,}7 \pm 0{,}3 \text{ g/cm}^3$ ($\delta_{r,\rho} = 11\%$): compatibile con l'alluminio ($2{,}70 \text{ g/cm}^3$).]
	4. Quale singolo strumento cambieresti se dovessi ripetere l'esperienza domani? Perché? [sol: Il righello (sostituendolo con un calibro da $0{,}05 \text{ mm}$): l'incertezza sul volume ($10{,}8\%$, dominata dallo spigolo più corto $c$) è settanta volte maggiore di quella sulla massa ($0{,}15\%$)!]
3. **[F]** **Densità di un solido irregolare per immersione.** Per trovare la densità di un bullone metallico dalla forma irregolare, un gruppo usa una bilancia (portata $500 \text{ g}$, sensibilità $0{,}1 \text{ g}$) e un cilindro graduato (portata $100 \text{ mL}$, sensibilità $1 \text{ mL}$):
	- massa del bullone asciutto: $m = 94{,}2 \pm 0{,}1 \text{ g}$;
	- livello iniziale dell'acqua nel cilindro: $V_i = 50 \pm 1 \text{ mL}$;
	- livello finale dopo l'immersione del bullone: $V_f = 62 \pm 1 \text{ mL}$.

	1. Calcola il volume del bullone $V = V_f - V_i$ con incertezza assoluta e relativa. [sol: $V = 12 \pm 2 \text{ mL}$ ($= 12 \pm 2 \text{ cm}^3$), $\delta_{r,V} = 17\%$]
	2. Calcola la densità $\rho \pm \delta \rho$ sia con le incertezze relative sia con il metodo di massimo e minimo. [sol: $\rho = 8 \pm 1 \text{ g/cm}^3$ ($\delta_{r,\rho} \approx 17\%$; con min/max: $\rho_{\min} = 6{,}7$, $\rho_{\max} = 9{,}4 \implies 8 \pm 1 \text{ g/cm}^3$)]
	3. Confronta l'intervallo ottenuto con la tabella: riesci a stabilire con certezza se il bullone è di ferro, ottone o rame? Spiega. [sol: No: l'intervallo $[7;\,9] \text{ g/cm}^3$ è compatibile con ferro ($7{,}87$), ottone ($8{,}5$) e rame ($8{,}96$).]
	4. Quale singolo strumento cambieresti per risolvere il dubbio? [sol: Il cilindro graduato: con un cilindro più stretto (sensibilità $0{,}2 \text{ mL}$ o $0{,}5 \text{ mL}$) l'incertezza sul volume scenderebbe drasticamente.]
	5. Che cosa succederebbe al valore calcolato di $\rho$ (risulterebbe più grande o più piccolo del vero?) se sotto il bullone restassero intrappolate delle bollicine d'aria? Si tratta di un errore casuale o sistematico? [sol: Le bolle fanno sembrare il volume $V$ più grande del vero, quindi la densità $\rho = m/V$ risulta più piccola del vero: è un errore sistematico.]

> [!DETAILS] Checklist prima di consegnare la relazione
>
> - *Strumenti:* hai scritto portata e sensibilità di ogni strumento usato?
> - *Procedura:* un compagno assente riuscirebbe a ripetere l'esperienza leggendo solo la tua sezione?
> - *Tabelle:* ogni colonna ha nome della grandezza, unità di misura e incertezza (assoluta e relativa)?
> - *Calcoli:* hai mostrato almeno un calcolo esplicito di propagazione dell'incertezza, arrotondando $\delta$ a una sola cifra significativa?
> - *Conclusioni:* hai verificato la compatibilità con il valore atteso (o con altri gruppi), distinto errori casuali e sistematici, e motivato con i tuoi numeri quale strumento cambieresti?
