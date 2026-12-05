---
title: Massa, caduta libera e densità
feed: show
tags:
  - fisica
  - teoria
  - massa
  - densità
---
Un breve approfondimento su che cosa misuriamo davvero quando parliamo di massa — distinguendo massa inerziale e massa gravitazionale — sul perché tutti i corpi cadono allo stesso modo nel vuoto, e su come la massa si lega al volume attraverso la densità. Per le regole di misura e propagazione dell'incertezza vedi [[Misure, incertezze e propagazione]]; gli esercizi sono in [[Esercizi su misure, incertezze e densità]].

---

## 1. Due modi diversi di accorgersi della massa

Nel linguaggio di tutti i giorni diciamo spesso «quanto pesa» per riferirci alla massa di un oggetto. In fisica esistono due modi molto concreti e diversi di riconoscere la massa di un corpo:

### Massa inerziale: quanto è difficile cambiare il moto
Immagina di dover spingere due carrelli fermi su un pavimento liscio — uno vuoto e uno carico — oppure di doverli fermare mentre ti vengono incontro alla stessa velocità. Il carrello carico è molto più difficile da mettere in moto e molto più difficile da fermare.

Questa resistenza a cambiare il proprio stato di moto si chiama *massa inerziale*:
- più un corpo ha massa inerziale, più oppone resistenza quando cerchi di metterlo in moto (da fermo) o di fermarlo (se si sta muovendo);
- questa proprietà vale ovunque, anche nello spazio lontano da qualsiasi pianeta, dove gli oggetti «non pesano».

Nella simulazione qui sotto due carrelli partono da fermi e ricevono esattamente la stessa spinta iniziale breve. Cambia la massa del carrello B e osserva come reagisce rispetto al carrello A:

```physics
{
  "xlim": [0, 6],
  "ylim": [0, 1.9],
  "aspectRatio": "3:1",
  "params": {
    "mB": { "val": 2.0, "min": 0.5, "max": 4.0, "step": 0.5, "unit": "kg", "label": "massa di B ($m_A = 1{,}0\\text{ kg}$)" }
  },
  "state": { "xA": 0.8, "vA": 0, "xB": 0.8, "vB": 0 },
  "ode": {
    "xA": "vA",
    "vA": "t < 0.4 ? 4.0 / 1.0 : 0",
    "xB": "vB",
    "vB": "t < 0.4 ? 4.0 / mB : 0"
  },
  "time": { "max": 3.0, "stopWhen": "xA > 5.4 || xB > 5.4" },
  "objects": [
    { "id": "g1", "type": "ground", "from": [0, 1.1], "to": [6, 1.1] },
    { "id": "g2", "type": "ground", "from": [0, 0.25], "to": [6, 0.25] },
    { "id": "A", "type": "cart", "on": "g1", "pos": "xA", "posUnit": "m", "size": [0.65, 0.3], "color": "red1", "fill": "#e64b2c25", "label": "A" },
    { "id": "B", "type": "cart", "on": "g2", "pos": "xB", "posUnit": "m", "size": [0.65, 0.3], "color": "blue", "fill": "#257fbe25", "label": "B" }
  ],
  "readouts": [
    { "label": "$v_A$", "value": "vA", "unit": "m/s", "digits": 2 },
    { "label": "$v_B$", "value": "vB", "unit": "m/s", "digits": 2 }
  ],
  "caption": "Stessa spinta iniziale sui due carrelli: il carrello con massa inerziale maggiore acquista una velocità minore."
}
```

### Massa gravitazionale: quanto deforma una molla
Quando appoggi un oggetto sul piatto di una bilancia a molla (o lo appendi a una molla), la molla si comprime (o si allunga) tanto più quanto maggiore è la sua *massa gravitazionale*, cioè quanto intensamente viene attirato dalla Terra.

```physics
{
  "xlim": [0, 4],
  "ylim": [0, 3.2],
  "aspectRatio": "4:3",
  "params": {
    "m": { "val": 1.0, "min": 0.5, "max": 4.0, "step": 0.5, "unit": "kg", "label": "massa appoggiata" }
  },
  "objects": [
    { "id": "g", "type": "ground", "from": [0.5, 0.3], "to": [3.5, 0.3] },
    { "type": "path", "points": [[1.3, 2.0], [2.7, 2.0]], "dash": "4 4", "color": "gray", "opacity": 0.7 },
    { "type": "label", "at": [3.2, 2.0], "text": "a vuoto", "size": 12, "color": "gray" },
    { "type": "spring", "from": [2.0, 0.3], "to": [2.0, "2.0 - 0.32 * m"], "coils": 7, "width": 0.32 },
    { "id": "piatto", "type": "block", "at": [2.0, "2.0 - 0.32 * m + 0.06"], "size": [1.3, 0.12], "color": "black", "fill": "#999" },
    { "id": "blocco", "type": "block", "at": [2.0, "2.0 - 0.32 * m + 0.12 + 0.3"], "size": [0.8, 0.6], "color": "red1", "fill": "#e64b2c30", "label": "m" },
    { "type": "dimension", "from": [1.0, "2.0 - 0.32 * m"], "to": [1.0, 2.0], "offset": 0.25, "unit": "m", "digits": 2, "color": "blue" }
  ],
  "caption": "La massa gravitazionale si misura osservando di quanto l'oggetto comprime una molla, non da quanto velocemente cade."
}
```

*Attenzione:* la massa gravitazionale *non* si misura guardando «quanto in fretta cade» un oggetto!

---

## 2. Caduta libera: perché leggero e pesante cadono insieme

Nell'esperienza quotidiana vediamo un foglio di carta scendere lentamente mentre una gomma o un libro cadono subito a terra, e siamo portati a pensare che «gli oggetti più pesanti cadano più velocemente». Quattro esperimenti famosi smontano questa idea uno dopo l'altro:

1. *Il foglio sopra il libro:* lasci cadere separatamente un libro e un foglio di carta aperto (il libro arriva molto prima). Poi appoggi il foglio sopra il libro (senza che sporga) e li lasci cadere insieme: il libro «taglia» l'aria davanti al foglio, e i due oggetti scendono e toccano terra nello stesso istante.
2. *Il foglio appallottolato:* appallottoli lo stesso foglio di carta (la sua massa *non* è cambiata!) e lo lasci cadere insieme a una gomma: ora l'aria lo frena pochissimo e arriva praticamente insieme alla gomma.
3. *La camera a vuoto della NASA (esperimento di Brian Cox):* in una gigantesca camera da cui viene aspirata tutta l'aria, una piuma e una mela (o una palla da bowling) vengono lasciate cadere insieme. Con l'aria la piuma svolazza lenta; nel vuoto cadono fianco a fianco e toccano terra esattamente nello stesso istante.
4. *Martello e piuma sulla Luna (Apollo 15, 1971):* l'astronauta David Scott lascia cadere contemporaneamente un martello geologico e una piuma di falco sulla Luna, dove non c'è atmosfera. Anche lì arrivano sul suolo insieme.

Verifica nella simulazione la differenza tra caduta in aria e caduta nel vuoto:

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
    "v1": "s1 * (-g - aria * 0.08 * v1 * abs(v1))",
    "s1": "0",
    "y2": "s2 * v2",
    "v2": "s2 * (-g - aria * 14 * v2 * abs(v2))",
    "s2": "0"
  },
  "events": [
    { "when": "y1 <= 0.35", "set": { "s1": 0, "v1": 0, "y1": 0.35 }, "once": true },
    { "when": "y2 <= 0.28", "set": { "s2": 0, "v2": 0, "y2": 0.28 }, "once": true }
  ],
  "time": { "max": 4.5, "stopWhen": "s1 < 0.5 && s2 < 0.5" },
  "objects": [
    { "id": "suolo", "type": "ground", "from": [0, 0.2], "to": [5, 0.2] },
    { "id": "mela", "type": "ball", "at": [1.5, "y1"], "radius": 0.16, "color": "red1", "fill": "#e64b2c40", "label": "mela" },
    { "id": "piuma", "type": "block", "at": [3.5, "y2"], "size": [0.7, 0.08], "color": "blue", "fill": "#257fbe30", "label": "piuma" }
  ],
  "controls": [
    { "type": "toggle", "label": "Togli l'aria (vuoto)", "param": "aria", "on": 0, "off": 1 }
  ],
  "caption": "Nell'aria la piuma è frenata dalla resistenza dell'aria; nel vuoto mela e piuma cadono esattamente insieme."
}
```

*Perché succede questo?* Perché in natura massa gravitazionale e massa inerziale crescono esattamente nella stessa proporzione: un oggetto con massa doppia è attirato dalla Terra con una forza doppia, ma oppone anche una resistenza doppia a essere accelerato. I due effetti si compensano perfettamente, e nel vuoto tutti i corpi cadono allo stesso modo!

---

## 3. Dalla massa alla densità

Un cubetto di ferro e un cubetto di legno grandi uguali (stesso volume) hanno masse molto diverse; al contrario, un chilogrammo di ferro e un chilogrammo di piume (stessa massa) occupano volumi diversissimi.

Per caratterizzare un materiale indipendentemente da quanto è grande l'oggetto, si confronta la massa con il volume tramite la *densità*:

$$\rho = \frac{m}{V}$$

- Nel Sistema Internazionale si misura in $\text{kg/m}^3$; in laboratorio si usa spesso $\text{g/cm}^3$ (o $\text{g/mL}$, poiché $1 \text{ mL} = 1 \text{ cm}^3$):
  $$1 \text{ g/cm}^3 = 1 \text{ g/mL} = 1000 \text{ kg/m}^3$$
- La densità è una proprietà caratteristica della sostanza (a una data temperatura): $5 \text{ mL}$ d'acqua e $50 \text{ mL}$ d'acqua hanno masse diverse, ma la stessa densità ($\approx 1{,}00 \text{ g/cm}^3$).

| Sostanza | Densità ($\text{g/cm}^3$) | Densità ($\text{kg/m}^3$) |
| :--- | :---: | :---: |
| Aria (a $20\text{ °C}$) | $0{,}0012$ | $1{,}2$ |
| Legno (pino) | $\approx 0{,}5$ | $\approx 500$ |
| Alcool etilico | $0{,}79$ | $790$ |
| Olio di semi | $0{,}92$ | $920$ |
| Acqua (a $20\text{ °C}$) | $0{,}998 \approx 1{,}00$ | $998 \approx 1000$ |
| Alluminio | $2{,}70$ | $2700$ |
| Ferro | $7{,}87$ | $7870$ |
| Rame | $8{,}96$ | $8960$ |

Per imparare a calcolare la densità con la propagazione dell'incertezza torna a [[Misure, incertezze e propagazione]]; per metterti alla prova vai a [[Esercizi su misure, incertezze e densità]].
