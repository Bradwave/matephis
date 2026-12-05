---
title: Misure, incertezze e propagazione
feed: show
tags:
  - fisica
  - teoria
  - misure
  - incertezze
  - densità
---
Una guida sintetica su che cos'è l'incertezza di misura, come si stima nei casi più comuni, come si scrive correttamente un risultato e come l'incertezza si propaga nei calcoli, fino al calcolo della densità. Gli esercizi sono in [[Esercizi su misure, incertezze e densità]]; il significato di massa inerziale, massa gravitazionale e caduta libera è approfondito in [[Massa, caduta libera e densità]].

---

## 1. Incertezza ed errore

Quando misuriamo una grandezza fisica con uno strumento non otteniamo mai un numero esatto: otteniamo un intervallo di valori plausibili attorno a una stima centrale $\overline{x}$:

$$x = (\overline{x} \pm \delta x)\;\text{unità}$$

dove $\overline{x}$ è il *valore medio* (o la stima migliore) e $\delta x$ è l'*incertezza assoluta* (sempre positiva, con la stessa unità di misura di $\overline{x}$). La scrittura significa che il valore vero della grandezza si trova plausibilmente nell'intervallo $[\overline{x} - \delta x,\; \overline{x} + \delta x]$.

Incertezza ed errore non sono la stessa cosa:
- l'*incertezza* è inevitabile: dipende dai limiti dello strumento, dalla variabilità della procedura e dall'oggetto stesso. Si può ridurre, ma mai azzerare;
- l'*errore* (nel linguaggio comune, uno sbaglio) è evitabile: leggere la tacca sbagliata, copiare male una cifra, usare lo strumento nel modo scorretto.

In laboratorio si distinguono inoltre due tipi di fonti di incertezza:
- *errori casuali:* oscillano in modo imprevedibile, a volte per eccesso e a volte per difetto (per esempio il tempo di reazione al cronometro). Si riducono ripetendo la misura e facendo la media;
- *errori sistematici:* spostano tutte le misure sempre nello stesso verso (per esempio una bilancia non azzerata, un righello con lo zero consumato o leggere sempre un menisco dall'alto). Ripetere la misura *non* li elimina: bisogna individuarli e correggere lo strumento o la procedura.

Ogni strumento di misura si descrive con due caratteristiche:
- *portata:* il valore massimo che lo strumento può misurare;
- *sensibilità:* la più piccola variazione che lo strumento riesce a distinguere (la divisione più piccola su una scala graduata, o l'ultima cifra su un display digitale).

---

## 2. Come determinare l'incertezza di una misura diretta

### Misura singola
Se esegui una sola misura con uno strumento affidabile, l'incertezza è pari alla sensibilità dello strumento:

$$\delta x = \text{sensibilità}$$

*Esempio:* un quaderno misurato una volta con un righello da $1 \text{ mm}$ ($0{,}1 \text{ cm}$) lungo $29{,}7 \text{ cm}$ si scrive $L = 29{,}7 \pm 0{,}1 \text{ cm}$.

> [!APPROFONDIMENTO] Mezza sensibilità («accuratezza» di lettura)
>
> Su alcuni strumenti analogici con tacche ben distanziate (come la buretta da $50 \text{ mL}$ con divisioni da $0{,}1 \text{ mL}$) l'occhio riesce spesso a distinguere se il menisco cade su una tacca oppure a metà tra due tacche: in quel caso si può stimare un'incertezza pari a mezza sensibilità ($0{,}05 \text{ mL}$).
>
> È una scelta legittima quando lo dichiari esplicitamente nella relazione. Ricorda però che in metrologia formale la parola *accuratezza* indica quanto la misura è vicina al valore vero (assenza di errori sistematici), mentre la mezza divisione riguarda la risoluzione di lettura dello strumento. In caso di dubbio, usare l'intera sensibilità è sempre prudente.

### Misure ripetute
Quando ripeti $n$ volte la stessa misura (ottenendo $x_1, x_2, \dots, x_n$), la stima migliore è la media aritmetica e l'incertezza è la *semidispersione massima*:

$$\overline{x} = \frac{x_1 + x_2 + \dots + x_n}{n}, \qquad \delta x = \frac{x_{\max} - x_{\min}}{2}$$

*Attenzione:* se tutte le misure danno lo stesso numero (o quasi), la semidispersione può venire più piccola della sensibilità (persino zero!). L'incertezza non può mai scendere sotto la sensibilità dello strumento:

$$\delta x = \max\!\left(\text{sensibilità},\; \frac{x_{\max} - x_{\min}}{2}\right)$$

### Misura singola di una ripetizione
Se vuoi misurare una grandezza molto piccola o rapida — lo spessore di un foglio, la massa di una moneta, il periodo $T$ di un pendolo — conviene misurare $N$ ripetizioni insieme e poi dividere per $N$ sia il valore sia l'incertezza:

$$\overline{T} = \frac{\overline{t_N}}{N}, \qquad \delta T = \frac{\delta t_N}{N}$$

*Esempio:* misurando $10$ oscillazioni di un pendolo ottieni $t_{10} = 14{,}3 \pm 0{,}2 \text{ s}$. Dividendo per $10$ ottieni $T = 1{,}43 \pm 0{,}02 \text{ s}$: l'incertezza si riduce di un fattore $10$.

*Attenzione al cronometro:* anche se un cronometro digitale segna $0{,}01 \text{ s}$, quando lo avvii e lo fermi a mano l'incertezza su $t_{10}$ è dominata dal tempo di reazione ($\approx 0{,}1\text{–}0{,}2 \text{ s}$), non dalla cifra sul display. Per stimarla in modo onesto conviene ripetere qualche volta la misura delle $10$ oscillazioni.

### Misura diretta di un'area irregolare
Su carta a quadretti, per una figura dal contorno irregolare si contano:
- $A_{\min}$: l'area dei quadretti completamente interni alla figura;
- $A_{\max}$: l'area dei quadretti interni più quelli attraversati dal bordo.

Allora il valore medio e l'incertezza sono:

$$\overline{A} = \frac{A_{\max} + A_{\min}}{2}, \qquad \delta A = \frac{A_{\max} - A_{\min}}{2}$$

Più piccoli sono i quadretti, più la fascia di bordo si assottiglia e più $\delta A$ diminuisce.

---

## 3. Scrivere una misura e cifre significative

Le *cifre significative* sono le cifre di una misura di cui conosciamo davvero il significato (tutte le cifre certe più la prima cifra incerta). Con l'incertezza esplicita la regola consiste di due passi:

1. Arrotonda $\delta x$ a una sola cifra significativa.
2. Arrotonda $\overline{x}$ alla stessa posizione decimale di $\delta x$ (aggiungendo uno zero finale se serve!).

| Scritto male | Perché non va bene | Scritto bene |
| :--- | :--- | :--- |
| $14{,}32 \pm 0{,}3 \text{ cm}$ | $\overline{x}$ ha i centesimi, $\delta x$ i decimi | $14{,}3 \pm 0{,}3 \text{ cm}$ |
| $48{,}6 \pm 0{,}02 \text{ g}$ | $\overline{x}$ si ferma ai decimi, $\delta x$ ai centesimi | $48{,}60 \pm 0{,}02 \text{ g}$ |
| $0{,}453 \pm 0{,}024 \text{ s}$ | $\delta x$ ha due cifre significative | $0{,}45 \pm 0{,}02 \text{ s}$ |
| $1243 \pm 28 \text{ m}$ | $\delta x$ va arrotondata alle decine ($30$) | $1240 \pm 30 \text{ m}$ |

Quando un numero compare senza $\pm \delta x$:
- gli zeri iniziali non sono cifre significative ($0{,}035$ ha $2$ cifre significative);
- gli zeri in mezzo e gli zeri finali dopo la virgola sono cifre significative ($205$ ha $3$ cifre; $4{,}20$ ha $3$ cifre; $0{,}0350$ ha $3$ cifre);
- in notazione scientifica ($a \cdot 10^n$ con $1 \le a < 10$) si contano solo le cifre di $a$: per esempio $(1{,}24 \pm 0{,}03)\cdot 10^3 \text{ m}$.

> [!APPROFONDIMENTO] Quando tenere due cifre sull'incertezza
>
> Arrotondare $\delta x$ da $0{,}14$ a $0{,}1$ cambia l'incertezza di quasi un terzo! Per questo molti fisici tengono due cifre significative su $\delta x$ quando la prima cifra è $1$ (o $1$ e $2$): per esempio $12{,}34 \pm 0{,}14 \text{ cm}$ invece di $12{,}3 \pm 0{,}1 \text{ cm}$. Nei nostri esercizi, salvo diversa indicazione, usiamo la regola più semplice di una sola cifra significativa.

---

## 4. Incertezza relativa e compatibilità

Un'incertezza di $1 \text{ cm}$ è enorme se misuri una matita ($15 \text{ cm}$), ma minuscola se misuri un corridoio ($2000 \text{ cm}$). Per giudicare quanto è precisa una misura si usa l'*incertezza relativa*, che indichiamo con $\delta_r$ oppure direttamente come rapporto $\frac{\delta x}{\overline{x}}$:

$$\delta_r = \frac{\delta x}{\overline{x}} \qquad \text{(in percentuale: } \delta_r\% = \frac{\delta x}{\overline{x}} \cdot 100\%\text{)}$$

L'incertezza relativa è un numero puro (senza unità di misura): più è piccola, più la misura è precisa.
- Matita: $\delta_r = \frac{1 \text{ cm}}{15 \text{ cm}} = 0{,}067 \approx 7\%$.
- Corridoio: $\delta_r = \frac{1 \text{ cm}}{2000 \text{ cm}} = 0{,}0005 = 0{,}05\%$.

### Compatibilità tra due misure
Due misure $\overline{x_1} \pm \delta x_1$ e $\overline{x_2} \pm \delta x_2$ sono *compatibili* se i loro intervalli si sovrappongono almeno in un punto, cioè se la distanza tra i valori medi non supera la somma delle incertezze:

$$\lvert \overline{x_1} - \overline{x_2} \rvert \le \delta x_1 + \delta x_2$$

Allo stesso modo, una misura è compatibile con un valore di riferimento $x_{\text{rif}}$ (per esempio la densità dell'acqua $1{,}00 \text{ g/cm}^3$) se $x_{\text{rif}}$ cade dentro l'intervallo $[\overline{x} - \delta x,\; \overline{x} + \delta x]$.

---

## 5. Propagazione dell'incertezza

Quando una grandezza si calcola a partire da altre misure (una *misura indiretta*, come perimetro, area o densità), le incertezze delle grandezze di partenza si propagano al risultato.

### Somma e differenza (le strisce di carta)
Immagina ogni misura come una striscia di carta con il bordo spesso all'inizio e la zona di incertezza pieghevole alla fine: piegata lungo la linea tratteggiata dà il valore minimo, distesa dà il valore massimo.

- *Somma ($A + B$):* mettendo le strisce una dopo l'altra, il massimo è $(A + \delta A) + (B + \delta B)$ e il minimo è $(A - \delta A) + (B - \delta B)$.
- *Differenza ($A - B$):* sovrapponendo $B$ ad $A$ a partire dal bordo spesso, per ottenere la differenza più grande bisogna prendere $A$ al massimo e $B$ al minimo, e viceversa per la più piccola!

In entrambi i casi le incertezze assolute si *sommano*:

$$\delta(A + B) = \delta A + \delta B, \qquad \delta(A - B) = \delta A + \delta B$$

```physics
{
  "xlim": [0, 10],
  "ylim": [0, 3.2],
  "aspectRatio": "16:5",
  "params": {
    "modo": { "val": 0, "min": 0, "max": 1, "step": 1, "slider": false },
    "sA": { "val": 0, "min": -1, "max": 1, "step": 1, "label": "striscia A (-1 min, 0 medio, +1 max)" },
    "sB": { "val": 0, "min": -1, "max": 1, "step": 1, "label": "striscia B (-1 min, 0 medio, +1 max)" }
  },
  "objects": [
    { "type": "path", "points": [[0.6, 0.3], [0.6, 2.9]], "color": "black", "width": 3 },
    { "type": "block", "at": ["0.6 + (5.0 + sA*0.5)/2", 2.2], "size": ["5.0 + sA*0.5", 0.5], "color": "red1", "fill": "#e64b2c22", "label": "A" },
    { "type": "block", "at": ["0.6 + 5.0", 2.2], "size": [1.0, 0.5], "color": "red1", "fill": "#e64b2c44", "opacity": 0.6 },
    { "type": "path", "points": [[5.1, 1.95], [5.1, 2.45]], "color": "red1", "dash": "4 3", "width": 1.3 },
    { "type": "path", "points": [[5.6, 1.95], [5.6, 2.45]], "color": "red1", "width": 1.8 },

    { "type": "block", "at": ["0.6 + (1 - modo)*(5.0 + sA*0.5) + (3.0 + sB*0.4)/2", 1.3], "size": ["3.0 + sB*0.4", 0.5], "color": "blue", "fill": "#257fbe22", "label": "B" },
    { "type": "block", "at": ["0.6 + (1 - modo)*(5.0 + sA*0.5) + 3.0", 1.3], "size": [0.8, 0.5], "color": "blue", "fill": "#257fbe44", "opacity": 0.6 },

    { "type": "dimension", "from": [0.6, 0.55], "to": ["0.6 + 5.0 + sA*0.5 + 3.0 + sB*0.4", 0.55], "offset": 0, "unit": "cm", "digits": 1, "color": "black", "show": "modo < 0.5" },
    { "type": "dimension", "from": ["0.6 + 3.0 + sB*0.4", 0.55], "to": ["0.6 + 5.0 + sA*0.5", 0.55], "offset": 0, "unit": "cm", "digits": 1, "color": "black", "show": "modo > 0.5" }
  ],
  "controls": [
    { "type": "toggle", "label": "Passa a differenza (A − B)", "param": "modo", "on": 1, "off": 0 }
  ],
  "readouts": [
    { "label": "A", "value": "5.0 + sA*0.5", "unit": "cm", "digits": 1 },
    { "label": "B", "value": "3.0 + sB*0.4", "unit": "cm", "digits": 1 },
    { "label": "risultato", "value": "modo < 0.5 ? (5.0 + sA*0.5) + (3.0 + sB*0.4) : (5.0 + sA*0.5) - (3.0 + sB*0.4)", "unit": "cm", "digits": 1 }
  ],
  "caption": "Esplora il valore massimo e minimo di A + B e di A − B piegando le zone di incertezza."
}
```

*Conseguenza pratica:* sottrarre due misure grandi e molto vicine tra loro è pericoloso, perché le incertezze assolute si sommano mentre il valore medio diventa piccolo, facendo crescere enormemente l'incertezza relativa.

### Prodotto e quoziente (il rettangolo e il metodo del bordo)
Appoggiando due strisce $I \pm \delta I$ e $J \pm \delta J$ lungo i lati di un rettangolo, il rettangolo può variare tra $A_{\min} = (I - \delta I)(J - \delta J)$ e $A_{\max} = (I + \delta I)(J + \delta J)$.

Calcolando la semidifferenza, il quadratino d'angolo $\delta I \cdot \delta J$ si cancella esattamente:

$$\delta A = \frac{A_{\max} - A_{\min}}{2} = I\,\delta J + J\,\delta I$$

Dividendo entrambi i membri per l'area media $\overline{A} = I \cdot J$ otteniamo una regola semplicissima:

$$\frac{\delta A}{\overline{A}} = \frac{\delta I}{\overline{I}} + \frac{\delta J}{\overline{J}} \qquad \text{cioè} \qquad \delta_{r,A} = \delta_{r,I} + \delta_{r,J}$$

```physics
{
  "xlim": [0, 9.5],
  "ylim": [0, 5.5],
  "aspectRatio": "16:9",
  "params": {
    "dI": { "val": 0.4, "min": 0.1, "max": 1.0, "step": 0.1, "unit": "cm", "label": "$\\delta I$" },
    "dJ": { "val": 0.3, "min": 0.1, "max": 0.8, "step": 0.1, "unit": "cm", "label": "$\\delta J$" }
  },
  "objects": [
    { "type": "block", "at": ["0.8 + (6.0 + dI)/2", "0.6 + (3.5 + dJ)/2"], "size": ["6.0 + dI", "3.5 + dJ"], "color": "red1", "fill": "#ff912a30" },
    { "type": "block", "at": ["0.8 + 6.0/2", "0.6 + 3.5/2"], "size": [6.0, 3.5], "color": "black", "fill": "none" },
    { "type": "block", "at": ["0.8 + (6.0 - dI)/2", "0.6 + (3.5 - dJ)/2"], "size": ["6.0 - dI", "3.5 - dJ"], "color": "blue", "fill": "#257fbe28", "label": "$A_{\\min}$" },
    { "type": "dimension", "from": [0.8, 0.45], "to": ["0.8 + 6.0", 0.45], "offset": -0.25, "label": "I = 6,0 cm" },
    { "type": "dimension", "from": [0.65, 0.6], "to": [0.65, "0.6 + 3.5"], "offset": 0.35, "label": "J = 3,5 cm" }
  ],
  "readouts": [
    { "label": "$\\delta_{r,I}$", "value": "dI / 6.0 * 100", "unit": "%", "digits": 1 },
    { "label": "$\\delta_{r,J}$", "value": "dJ / 3.5 * 100", "unit": "%", "digits": 1 },
    { "label": "$\\delta_{r,A}$", "value": "(dI / 6.0 + dJ / 3.5) * 100", "unit": "%", "digits": 1 },
    { "label": "$\\delta A$", "value": "6.0 * dJ + 3.5 * dI", "unit": "cm²", "digits": 1 }
  ],
  "caption": "La fascia arancione è la zona incerta del rettangolo (tra area minima e massima). Muovi gli slider per vedere quale bordo pesa di più."
}
```

La stessa regola vale per il quoziente $q = a / b$ (purché le incertezze relative siano piccole, indicativamente sotto il $10\%$):

$$\delta_{r,q} = \frac{\delta q}{\overline{q}} = \frac{\delta a}{\overline{a}} + \frac{\delta b}{\overline{b}}, \qquad \text{da cui} \qquad \delta q = \overline{q} \cdot \delta_{r,q}$$

### Specchietto riassuntivo (e il metodo di massimo e minimo)

| Operazione | Regola |
| :--- | :--- |
| Somma e differenza ($a \pm b$) | $\delta(a \pm b) = \delta a + \delta b$ |
| Moltiplicazione per un numero esatto $k$ ($k \cdot a$) | $\delta(k\,a) = \lvert k \rvert\,\delta a$ (stessa $\delta_r$) |
| Prodotto e quoziente ($a \cdot b$, $a / b$) | $\delta_r = \frac{\delta a}{\overline{a}} + \frac{\delta b}{\overline{b}}$ |

*Quando sei in dubbio:* calcola sempre il valore massimo e il valore minimo possibili sostituendo gli estremi più favorevoli e più sfavorevoli (per un quoziente: $q_{\max} = \frac{a_{\max}}{b_{\min}}$ e $q_{\min} = \frac{a_{\min}}{b_{\max}}$), poi usa $\overline{q} = \frac{q_{\max}+q_{\min}}{2}$ e $\delta q = \frac{q_{\max}-q_{\min}}{2}$. Funziona sempre!

---

## 6. Applicazione: la misura della densità

La *densità* di una sostanza omogenea è il rapporto tra massa e volume (vedi [[Massa, caduta libera e densità]] per il significato fisico di massa):

$$\rho = \frac{m}{V}$$

Le unità più usate sono $\text{g/cm}^3$ (equivalente a $\text{g/mL}$, perché $1 \text{ mL} = 1 \text{ cm}^3$) e nel Sistema Internazionale $\text{kg/m}^3$, con la conversione:

$$1 \text{ g/cm}^3 = 1 \text{ g/mL} = 1000 \text{ kg/m}^3$$

Poiché la densità è un quoziente, la sua incertezza si propaga sommando le incertezze relative di massa e volume:

$$\delta_{r,\rho} = \frac{\delta \rho}{\overline{\rho}} = \frac{\delta m}{\overline{m}} + \frac{\delta V}{\overline{V}}, \qquad \delta \rho = \overline{\rho} \cdot \delta_{r,\rho}$$

### Esempio svolto: densità dell'acqua con la buretta
In laboratorio versiamo acqua con una buretta (portata $50 \text{ mL}$, sensibilità $0{,}1 \text{ mL}$) dentro un becher appoggiato su una bilancia digitale (portata $500 \text{ g}$, sensibilità $0{,}1 \text{ g}$, azzerata con il tasto tara), aggiungendo circa $5 \text{ mL}$ per volta da $5 \text{ mL}$ fino a $50 \text{ mL}$. Ecco un estratto dei dati:

| $V \pm 0{,}1 \text{ mL}$ | $\delta_{r,V}$ | $m \pm 0{,}1 \text{ g}$ | $\delta_{r,m}$ | $\rho \pm \delta \rho$ ($\text{g/mL}$) | $\delta_{r,\rho}$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $5{,}1$ | $2{,}0\%$ | $5{,}0$ | $2{,}0\%$ | $0{,}98 \pm 0{,}04$ | $4{,}0\%$ |
| $15{,}0$ | $0{,}67\%$ | $14{,}9$ | $0{,}67\%$ | $0{,}99 \pm 0{,}01$ | $1{,}3\%$ |
| $30{,}4$ | $0{,}33\%$ | $30{,}2$ | $0{,}33\%$ | $0{,}993 \pm 0{,}007$ | $0{,}66\%$ |
| $49{,}8$ | $0{,}20\%$ | $49{,}6$ | $0{,}20\%$ | $0{,}996 \pm 0{,}004$ | $0{,}40\%$ |

Controlliamo l'ultima riga con entrambi i metodi:
- *Incertezze relative:* $\overline{\rho} = \frac{49{,}6}{49{,}8} = 0{,}9960 \text{ g/mL}$; $\delta_{r,\rho} = \frac{0{,}1}{49{,}6} + \frac{0{,}1}{49{,}8} = 0{,}0040$ ($0{,}40\%$); $\delta \rho = 0{,}996 \cdot 0{,}0040 = 0{,}0040 \text{ g/mL} \implies \rho = 0{,}996 \pm 0{,}004 \text{ g/mL}$.
- *Massimo e minimo:* $\rho_{\max} = \frac{49{,}7}{49{,}7} = 1{,}000 \text{ g/mL}$; $\rho_{\min} = \frac{49{,}5}{49{,}9} = 0{,}992 \text{ g/mL} \implies \rho = 0{,}996 \pm 0{,}004 \text{ g/mL}$.

Due osservazioni fondamentali per la relazione di laboratorio:
1. *Compatibilità:* l'intervallo $[0{,}992;\; 1{,}000] \text{ g/mL}$ è compatibile sia con il valore approssimato $1{,}00 \text{ g/mL}$ sia con quello dell'acqua a $20\text{ °C}$ ($0{,}998 \text{ g/mL}$).
2. *Effetto del volume:* a $5 \text{ mL}$ l'incertezza relativa è dieci volte più grande ($4{,}0\%$) che a $50 \text{ mL}$ ($0{,}40\%$). In generale, se vuoi ridurre $\delta_{r,\rho}$ guarda sempre quale tra $\delta_{r,m}$ e $\delta_{r,V}$ è la più grande: è quello lo strumento (o il passaggio) che limita il risultato!

### Rappresentazione grafica: massa in funzione del volume

Quando raccogliamo più coppie $(V, m)$ della stessa sostanza, possiamo riportarle su un piano cartesiano con il volume $V$ sull'asse orizzontale e la massa $m$ su quello verticale. Ogni misura non è un punto, ma una croce (*barre dell'errore*): lunga $2\,\delta V$ in orizzontale e $2\,\delta m$ in verticale.

Poiché $m = \rho \cdot V$, i punti si dispongono lungo una retta passante per l'origine la cui pendenza è proprio la densità $\rho$. Nel grafico qui sotto (con incertezze volutamente ampie, $\delta V = 1 \text{ mL}$ e $\delta m = 1 \text{ g}$, per rendere ben visibili le barre), muovi lo slider di $\rho$ per vedere quali rette passano attraverso tutte le barre dell'errore:

```matephis
{
  "xlim": [0, 32],
  "ylim": [0, 32],
  "aspectRatio": "4:3",
  "axisArrows": true,
  "axisLabels": ["V (mL)", "m (g)"],
  "params": {
    "rho": { "val": 1.00, "min": 0.85, "max": 1.15, "step": 0.01, "label": "$\\rho$ (g/mL)" }
  },
  "data": [
    { "fn": "rho * x", "color": "red1", "width": 2, "label": "$m = \\rho V$" },
    { "points": [[5, 4.9], [10, 10.2], [15, 14.8], [20, 20.1], [25, 24.8], [30, 30.1]], "color": "blue", "radius": 3.5 },
    { "series": [[4, 4.9], [6, 4.9]], "color": "blue", "width": 1.4 },
    { "series": [[5, 3.9], [5, 5.9]], "color": "blue", "width": 1.4 },
    { "series": [[9, 10.2], [11, 10.2]], "color": "blue", "width": 1.4 },
    { "series": [[10, 9.2], [10, 11.2]], "color": "blue", "width": 1.4 },
    { "series": [[14, 14.8], [16, 14.8]], "color": "blue", "width": 1.4 },
    { "series": [[15, 13.8], [15, 15.8]], "color": "blue", "width": 1.4 },
    { "series": [[19, 20.1], [21, 20.1]], "color": "blue", "width": 1.4 },
    { "series": [[20, 19.1], [20, 21.1]], "color": "blue", "width": 1.4 },
    { "series": [[24, 24.8], [26, 24.8]], "color": "blue", "width": 1.4 },
    { "series": [[25, 23.8], [25, 25.8]], "color": "blue", "width": 1.4 },
    { "series": [[29, 30.1], [31, 30.1]], "color": "blue", "width": 1.4 },
    { "series": [[30, 29.1], [30, 31.1]], "color": "blue", "width": 1.4 }
  ],
  "legend": true
}
```
