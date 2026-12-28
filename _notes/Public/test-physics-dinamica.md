---
title: "Matephis Physics: forze, energia, rotazioni, orbite"
feed: hide
tags:
  - test
code: true
---

Esempi pronti per dinamica, energia, corpo rigido e gravitazione. Ogni scena si può copiare e modificare nel [playground](/playground/). Le tabelle con tutte le opzioni sono nella [documentazione del sistema](/notes/test-physics).

I test del sistema confrontano i casi tipici di questi argomenti con le formule del libro.

## Forze ed equilibrio

### Ascensore

Il corpo segue il piano su cui poggia: la normale è quella della seconda legge, $N = m(g + a)$, e a $a = -g$ si annulla. La bilancia legge $N$.

```physics
{
  "xlim": [0, 6],
  "ylim": [-0.5, 6],
  "params": {
    "a": {"val": 2, "min": -9.8, "max": 5, "step": 0.2, "unit": "m/s²"}
  },
  "time": {"max": 0.9},
  "objects": [
    {"id": "piano", "type": "table", "at": [1.5, "2 + a*t^2/2 - 0.2*a"], "width": 3, "height": 0.15},
    {"id": "A", "type": "block", "on": "piano", "size": [0.9, 1.6], "mass": 70, "forces": "auto"},
    {"type": "acceleration", "on": "A", "at": "piano.right", "label": "\\vec a"}
  ],
  "readouts": [{"label": "bilancia", "value": "A.N.mag", "unit": "N", "digits": 0}, {"label": "P", "value": "A.P.mag", "unit": "N", "digits": 0}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 6],
>   "ylim": [-0.5, 6],
>   "params": {
>     "a": {"val": 2, "min": -9.8, "max": 5, "step": 0.2, "unit": "m/s²"}
>   },
>   "time": {"max": 0.9},
>   "objects": [
>     {"id": "piano", "type": "table", "at": [1.5, "2 + a*t^2/2 - 0.2*a"], "width": 3, "height": 0.15},
>     {"id": "A", "type": "block", "on": "piano", "size": [0.9, 1.6], "mass": 70, "forces": "auto"},
>     {"type": "acceleration", "on": "A", "at": "piano.right", "label": "\\vec a"}
>   ],
>   "readouts": [{"label": "bilancia", "value": "A.N.mag", "unit": "N", "digits": 0}, {"label": "P", "value": "A.P.mag", "unit": "N", "digits": 0}]
> }
> ```

### Lampada appesa a due funi

Con più funi le tensioni escono dall'equilibrio: qui i valori sono quelli giusti anche senza risolutore.

```physics
{
  "xlim": [0, 8],
  "ylim": [0, 5],
  "params": {
    "d": {"val": 3.5, "min": 1, "max": 3.8, "step": 0.1, "unit": "m"}
  },
  "objects": [
    {"type": "ceiling", "y": 4.5},
    {"id": "A", "type": "ball", "at": [4, 2.5], "radius": 0.25, "mass": 10, "forces": "auto", "override": {"*": {"showValue": true}}},
    {"type": "rope", "from": "A", "to": ["4 - d", 4.5]},
    {"type": "rope", "from": "A", "to": [6, 4.5]}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8],
>   "ylim": [0, 5],
>   "params": {
>     "d": {"val": 3.5, "min": 1, "max": 3.8, "step": 0.1, "unit": "m"}
>   },
>   "objects": [
>     {"type": "ceiling", "y": 4.5},
>     {"id": "A", "type": "ball", "at": [4, 2.5], "radius": 0.25, "mass": 10, "forces": "auto", "override": {"*": {"showValue": true}}},
>     {"type": "rope", "from": "A", "to": ["4 - d", 4.5]},
>     {"type": "rope", "from": "A", "to": [6, 4.5]}
>   ]
> }
> ```

### Blocchi che si spingono

Due corpi sulla stessa superficie che si toccano si spingono: `B.F_A` è la forza di `A` su `B`. Se non si toccano, il moto si ferma quando si urtano.

```physics
{
  "xlim": [0, 12],
  "ylim": [-0.8, 4],
  "magnitudes": "solve",
  "params": {
    "F": {"val": 12, "min": 0, "max": 30, "step": 1, "unit": "N"}
  },
  "time": {"max": 1.5},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "A", "type": "block", "on": "t", "pos": 3, "posUnit": "m", "size": [1.6, 1.2], "mass": 1, "friction": "none", "label": "1 kg", "forces": "auto", "exclude": ["P", "N"], "add": [{"id": "F", "mag": "F", "dir": 0, "at": "A.left", "tail": "tip", "label": "\\vec F"}]},
    {"id": "B", "type": "block", "on": "t", "pos": 4.8, "posUnit": "m", "size": [2, 1.8], "mass": 2, "friction": "none", "label": "2 kg", "forces": "auto", "exclude": ["P", "N"]}
  ],
  "readouts": [{"label": "a", "value": "A.ax"}, {"label": "forza di contatto", "value": "B.F_A.mag", "unit": "N"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 12],
>   "ylim": [-0.8, 4],
>   "magnitudes": "solve",
>   "params": {
>     "F": {"val": 12, "min": 0, "max": 30, "step": 1, "unit": "N"}
>   },
>   "time": {"max": 1.5},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "A", "type": "block", "on": "t", "pos": 3, "posUnit": "m", "size": [1.6, 1.2], "mass": 1, "friction": "none", "label": "1 kg", "forces": "auto", "exclude": ["P", "N"], "add": [{"id": "F", "mag": "F", "dir": 0, "at": "A.left", "tail": "tip", "label": "\\vec F"}]},
>     {"id": "B", "type": "block", "on": "t", "pos": 4.8, "posUnit": "m", "size": [2, 1.8], "mass": 2, "friction": "none", "label": "2 kg", "forces": "auto", "exclude": ["P", "N"]}
>   ],
>   "readouts": [{"label": "a", "value": "A.ax"}, {"label": "forza di contatto", "value": "B.F_A.mag", "unit": "N"}]
> }
> ```

### Blocchi sovrapposti

L'attrito trascina il blocco sopra finché basta: oltre $F = \mu (m_A + m_B) g$ i due blocchi hanno accelerazioni diverse.

```physics
{
  "xlim": [0, 10],
  "ylim": [-0.8, 3.6],
  "magnitudes": "solve",
  "params": {
    "F": {"val": 10, "min": 0, "max": 40, "step": 1, "unit": "N"}
  },
  "time": {"max": 1.5},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "A", "type": "block", "on": "t", "pos": 3, "posUnit": "m", "size": [3.4, 1], "mass": 3, "friction": "none", "label": "3 kg", "forces": "auto", "exclude": ["P", "N", "N_B"], "add": [{"id": "F", "mag": "F", "dir": 0, "at": "A.right", "label": "\\vec F"}]},
    {"id": "B", "type": "block", "on": "A", "size": [1.4, 1], "mass": 1, "mu": 0.4, "label": "1 kg", "forces": "auto", "exclude": ["P", "N"]}
  ],
  "readouts": [{"label": "a di A", "value": "A.ax"}, {"label": "a di B", "value": "B.ax"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 10],
>   "ylim": [-0.8, 3.6],
>   "magnitudes": "solve",
>   "params": {
>     "F": {"val": 10, "min": 0, "max": 40, "step": 1, "unit": "N"}
>   },
>   "time": {"max": 1.5},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "A", "type": "block", "on": "t", "pos": 3, "posUnit": "m", "size": [3.4, 1], "mass": 3, "friction": "none", "label": "3 kg", "forces": "auto", "exclude": ["P", "N", "N_B"], "add": [{"id": "F", "mag": "F", "dir": 0, "at": "A.right", "label": "\\vec F"}]},
>     {"id": "B", "type": "block", "on": "A", "size": [1.4, 1], "mass": 1, "mu": 0.4, "label": "1 kg", "forces": "auto", "exclude": ["P", "N"]}
>   ],
>   "readouts": [{"label": "a di A", "value": "A.ax"}, {"label": "a di B", "value": "B.ax"}]
> }
> ```

### Carrucola mobile

Una carrucola appoggiata a un corpo (`at` riferito al corpo) si muove con lui: due tratti di fune lo tirano, e $a_M = -a_C/2$.

```physics
{
  "xlim": [-3, 5],
  "ylim": [-0.4, 7.6],
  "magnitudes": "solve",
  "params": {
    "M": {"val": 6, "min": 1, "max": 12, "step": 0.5, "unit": "kg"}
  },
  "time": {"max": 3},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"type": "ceiling", "from": [-1.5, 7.2], "to": [2.5, 7.2]},
    {"id": "M", "type": "block", "at": [0, 1.6], "size": [1.1, 0.9], "mass": "M", "label": "M", "forces": "auto"},
    {"id": "pm", "type": "pulley", "at": {"from": "M.top", "offset": [0, 1]}, "radius": 0.5, "hangFrom": "M.top"},
    {"id": "pf", "type": "pulley", "at": [1, 6.2], "radius": 0.5, "hangFrom": [1, 7.2]},
    {"id": "C", "type": "block", "at": [1.5, 3.6], "size": [1, 0.7], "mass": 4, "label": "4 kg", "forces": "auto"},
    {"type": "rope", "from": [-0.5, 7.2], "to": "C.top", "over": ["pm:ccw", "pf:cw"]}
  ],
  "readouts": [{"label": "a di M", "value": "M.ay"}, {"label": "a di C", "value": "C.ay"}, {"label": "T", "value": "C.T.mag", "unit": "N"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3, 5],
>   "ylim": [-0.4, 7.6],
>   "magnitudes": "solve",
>   "params": {
>     "M": {"val": 6, "min": 1, "max": 12, "step": 0.5, "unit": "kg"}
>   },
>   "time": {"max": 3},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"type": "ceiling", "from": [-1.5, 7.2], "to": [2.5, 7.2]},
>     {"id": "M", "type": "block", "at": [0, 1.6], "size": [1.1, 0.9], "mass": "M", "label": "M", "forces": "auto"},
>     {"id": "pm", "type": "pulley", "at": {"from": "M.top", "offset": [0, 1]}, "radius": 0.5, "hangFrom": "M.top"},
>     {"id": "pf", "type": "pulley", "at": [1, 6.2], "radius": 0.5, "hangFrom": [1, 7.2]},
>     {"id": "C", "type": "block", "at": [1.5, 3.6], "size": [1, 0.7], "mass": 4, "label": "4 kg", "forces": "auto"},
>     {"type": "rope", "from": [-0.5, 7.2], "to": "C.top", "over": ["pm:ccw", "pf:cw"]}
>   ],
>   "readouts": [{"label": "a di M", "value": "M.ay"}, {"label": "a di C", "value": "C.ay"}, {"label": "T", "value": "C.T.mag", "unit": "N"}]
> }
> ```

### Paracadutista: resistenza dell'aria

`"air": { "k": … }` dà $F_a = kv^2$, `{ "b": … }` dà $F_a = bv$. `duration` è il tempo che impiega l'animazione a mostrare tutto il moto.

```physics
{
  "xlim": [-300, 300],
  "ylim": [0, 1050],
  "aspectRatio": "1:1",
  "magnitudes": "solve",
  "params": {
    "k": {"val": 0.25, "min": 0.1, "max": 2, "step": 0.05, "unit": "kg/m"}
  },
  "time": {"max": 120, "duration": 10},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "A", "type": "particle", "at": [0, 980], "radius": 6, "mass": 80, "forces": "auto", "air": {"k": "k"}}
  ],
  "readouts": ["A.speed", {"label": "F_a", "value": "A.Fa.mag", "unit": "N", "digits": 0}],
  "graphs": [
    {"y": ["A.speed", "sqrt(80*g/k)"], "legend": ["v", "velocità limite"], "axisLabels": ["t (s)", "v (m/s)"], "position": "right"}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-300, 300],
>   "ylim": [0, 1050],
>   "aspectRatio": "1:1",
>   "magnitudes": "solve",
>   "params": {
>     "k": {"val": 0.25, "min": 0.1, "max": 2, "step": 0.05, "unit": "kg/m"}
>   },
>   "time": {"max": 120, "duration": 10},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "A", "type": "particle", "at": [0, 980], "radius": 6, "mass": 80, "forces": "auto", "air": {"k": "k"}}
>   ],
>   "readouts": ["A.speed", {"label": "F_a", "value": "A.Fa.mag", "unit": "N", "digits": 0}],
>   "graphs": [
>     {"y": ["A.speed", "sqrt(80*g/k)"], "legend": ["v", "velocità limite"], "axisLabels": ["t (s)", "v (m/s)"], "position": "right"}
>   ]
> }
> ```

## Moto circolare e piste

### Curva sopraelevata

`"acc": [ax, ay]` dice l'accelerazione di un corpo in una figura ferma (qui la strada è vista di fronte): normale e attrito sono quelli che servono a darla. A $v = \sqrt{gR\tan\alpha}$ l'attrito è nullo, sotto è diretto verso l'alto.

```physics
{
  "xlim": [0, 8],
  "ylim": [-0.5, 4.5],
  "params": {
    "v": {"val": 20, "min": 0, "max": 30, "step": 0.5, "unit": "m/s"},
    "R": {"val": 60, "min": 30, "max": 120, "step": 5, "unit": "m"}
  },
  "objects": [
    {"id": "s", "type": "slope", "at": [0.5, 0], "angle": 20, "length": 7},
    {"id": "A", "type": "block", "on": "s", "size": [1.8, 1], "mass": 1000, "friction": "static", "forces": "auto", "acc": ["-v^2/R", 0]},
    {"type": "acceleration", "on": "A", "vec": ["-v^2/R", 0], "label": "\\vec a_c"}
  ],
  "readouts": [{"label": "N", "value": "A.N.mag", "unit": "N", "digits": 0}, {"label": "f", "value": "A.f.mag", "unit": "N", "digits": 0}, {"label": "μ minimo", "value": "A.f.mag/A.N.mag"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8],
>   "ylim": [-0.5, 4.5],
>   "params": {
>     "v": {"val": 20, "min": 0, "max": 30, "step": 0.5, "unit": "m/s"},
>     "R": {"val": 60, "min": 30, "max": 120, "step": 5, "unit": "m"}
>   },
>   "objects": [
>     {"id": "s", "type": "slope", "at": [0.5, 0], "angle": 20, "length": 7},
>     {"id": "A", "type": "block", "on": "s", "size": [1.8, 1], "mass": 1000, "friction": "static", "forces": "auto", "acc": ["-v^2/R", 0]},
>     {"type": "acceleration", "on": "A", "vec": ["-v^2/R", 0], "label": "\\vec a_c"}
>   ],
>   "readouts": [{"label": "N", "value": "A.N.mag", "unit": "N", "digits": 0}, {"label": "f", "value": "A.f.mag", "unit": "N", "digits": 0}, {"label": "μ minimo", "value": "A.f.mag/A.N.mag"}]
> }
> ```

### Giro della morte

Un corpo può poggiare (`on`) su un percorso curvo. La normale comprende la forza centripeta; quando si annulla il corpo si stacca. Prova $h$ poco sopra e poco sotto $\tfrac52 R$.

```physics
{
  "preset": {"name": "loop", "with": {"h": 5.4}}
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": {"name": "loop", "with": {"h": 5.4}}
> }
> ```

### Montagne russe

`"smooth": true` fa passare una curva liscia per i punti. Il diagramma dell'energia segue il moto. `"hold": true` tiene il carrello attaccato al binario anche dove si staccherebbe.

```physics
{
  "xlim": [0, 12],
  "ylim": [-0.4, 6],
  "magnitudes": "solve",
  "time": {"max": 8},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "p", "type": "path", "smooth": true, "width": 2.4, "points": [[0.5, 5], [3, 1], [5.5, 2.8], [8, 0.6], [11.5, 4]]},
    {"id": "A", "type": "cart", "size": [0.8, 0.35], "on": "p", "pos": 0.06, "mass": 200, "friction": "none", "hold": true, "forces": "auto"},
    {"type": "energy-chart", "of": "A", "digits": 0, "equation": true}
  ],
  "readouts": ["A.speed", {"label": "N", "value": "A.N.mag", "unit": "N", "digits": 0}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 12],
>   "ylim": [-0.4, 6],
>   "magnitudes": "solve",
>   "time": {"max": 8},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "p", "type": "path", "smooth": true, "width": 2.4, "points": [[0.5, 5], [3, 1], [5.5, 2.8], [8, 0.6], [11.5, 4]]},
>     {"id": "A", "type": "cart", "size": [0.8, 0.35], "on": "p", "pos": 0.06, "mass": 200, "friction": "none", "hold": true, "forces": "auto"},
>     {"type": "energy-chart", "of": "A", "digits": 0, "equation": true}
>   ],
>   "readouts": ["A.speed", {"label": "N", "value": "A.N.mag", "unit": "N", "digits": 0}]
> }
> ```

### Dalla cima di una cupola

Il corpo si stacca quando è sceso di un terzo del raggio (poco prima, se parte già in moto).

```physics
{
  "xlim": [-7, 7],
  "ylim": [-0.5, 5],
  "magnitudes": "solve",
  "params": {
    "v0": {"val": 0.4, "min": 0.2, "max": 6, "step": 0.1, "unit": "m/s"}
  },
  "time": {"max": 6},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "D", "type": "path", "width": 2.4, "arc": {"center": [0, 0], "radius": 4, "from": 180, "to": 0}},
    {"id": "A", "type": "ball", "radius": 0.2, "on": "D", "pos": 0.5, "mass": 1, "friction": "none", "forces": "auto", "v0": "v0"},
    {"type": "trace", "of": "A"}
  ],
  "readouts": ["A.speed", {"label": "N", "value": "A.N.mag", "unit": "N"}, {"label": "y/R", "value": "A.y/4.2"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-7, 7],
>   "ylim": [-0.5, 5],
>   "magnitudes": "solve",
>   "params": {
>     "v0": {"val": 0.4, "min": 0.2, "max": 6, "step": 0.1, "unit": "m/s"}
>   },
>   "time": {"max": 6},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "D", "type": "path", "width": 2.4, "arc": {"center": [0, 0], "radius": 4, "from": 180, "to": 0}},
>     {"id": "A", "type": "ball", "radius": 0.2, "on": "D", "pos": 0.5, "mass": 1, "friction": "none", "forces": "auto", "v0": "v0"},
>     {"type": "trace", "of": "A"}
>   ],
>   "readouts": ["A.speed", {"label": "N", "value": "A.N.mag", "unit": "N"}, {"label": "y/R", "value": "A.y/4.2"}]
> }
> ```

## Lavoro ed energia

### Lavoro delle forze

`A.F.work` è il lavoro della forza `A.F` dall'inizio, `A.F.power` la sua potenza. Nell'oggetto `energy` la barra `W` è il lavoro delle forze scritte a mano, `Q` l'energia dissipata.

```physics
{
  "xlim": [0, 14],
  "ylim": [-0.8, 4],
  "magnitudes": "solve",
  "params": {
    "F": {"val": 90, "min": 60, "max": 140, "step": 5, "unit": "N"},
    "a": {"val": 30, "min": 0, "max": 60, "step": 5, "unit": "deg", "label": "α"}
  },
  "time": {"max": 2},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "A", "type": "block", "on": "t", "pos": 2, "posUnit": "m", "size": [1.8, 1.2], "mass": 20, "mu": 0.25, "forces": "auto", "add": [{"id": "F", "mag": "F", "dir": "a", "at": "A.right", "label": "\\vec F"}]},
    {"type": "energy", "of": "A", "bars": ["K", "W", "Q"], "digits": 0}
  ],
  "readouts": [{"label": "lavoro di F", "value": "A.F.work"}, {"label": "lavoro di f", "value": "A.f.work"}, {"label": "potenza di F", "value": "A.F.power"}],
  "graphs": [
    {"y": ["A.F.work", "A.f.work", "0.5*20*A.speed^2"], "legend": ["lavoro di F", "lavoro di f", "K"], "axisLabels": ["t (s)", "E (J)"]}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 14],
>   "ylim": [-0.8, 4],
>   "magnitudes": "solve",
>   "params": {
>     "F": {"val": 90, "min": 60, "max": 140, "step": 5, "unit": "N"},
>     "a": {"val": 30, "min": 0, "max": 60, "step": 5, "unit": "deg", "label": "α"}
>   },
>   "time": {"max": 2},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "A", "type": "block", "on": "t", "pos": 2, "posUnit": "m", "size": [1.8, 1.2], "mass": 20, "mu": 0.25, "forces": "auto", "add": [{"id": "F", "mag": "F", "dir": "a", "at": "A.right", "label": "\\vec F"}]},
>     {"type": "energy", "of": "A", "bars": ["K", "W", "Q"], "digits": 0}
>   ],
>   "readouts": [{"label": "lavoro di F", "value": "A.F.work"}, {"label": "lavoro di f", "value": "A.f.work"}, {"label": "potenza di F", "value": "A.F.power"}],
>   "graphs": [
>     {"y": ["A.F.work", "A.f.work", "0.5*20*A.speed^2"], "legend": ["lavoro di F", "lavoro di f", "K"], "axisLabels": ["t (s)", "E (J)"]}
>   ]
> }
> ```

### Diagramma dell'energia, da completare e risolto

`energy-chart` è il diagramma a barre lavoro-energia: energie iniziali, lavoro esterno, energie finali. Con `"blank": true` le colonne sono vuote. Se `Uint` manca, è ciò che serve a chiudere il bilancio; se c'è e i conti non tornano, compare un avviso. Con `button` parte nascosto.

```physics
{
  "xlim": [0, 8],
  "ylim": [-0.5, 4],
  "params": {
    "mu": {"val": 0.2, "min": 0, "max": 0.5, "step": 0.05, "label": "μ"}
  },
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "s", "type": "slope", "at": [7, 0], "angle": 30, "length": 6, "flip": true},
    {"id": "A", "type": "block", "on": "s", "pos": 0.8, "mass": 2, "label": "2 kg"},
    {"type": "energy-chart", "label": "Da completare", "blank": true, "bars": ["K", "Ug", "W", "Uint"]},
    {"type": "energy-chart", "label": "Dalla cima alla base", "button": "Mostra soluzione", "initial": {"Ug": "2*g*2.4"}, "final": {"K": "2*g*2.4 - mu*2*g*cos(pi/6)*4.8"}, "bars": ["K", "Ug", "W", "Uint"], "equation": true}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [0, 8],
>   "ylim": [-0.5, 4],
>   "params": {
>     "mu": {"val": 0.2, "min": 0, "max": 0.5, "step": 0.05, "label": "μ"}
>   },
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "s", "type": "slope", "at": [7, 0], "angle": 30, "length": 6, "flip": true},
>     {"id": "A", "type": "block", "on": "s", "pos": 0.8, "mass": 2, "label": "2 kg"},
>     {"type": "energy-chart", "label": "Da completare", "blank": true, "bars": ["K", "Ug", "W", "Uint"]},
>     {"type": "energy-chart", "label": "Dalla cima alla base", "button": "Mostra soluzione", "initial": {"Ug": "2*g*2.4"}, "final": {"K": "2*g*2.4 - mu*2*g*cos(pi/6)*4.8"}, "bars": ["K", "Ug", "W", "Uint"], "equation": true}
>   ]
> }
> ```

### Massa appesa a una molla

Un corpo libero appeso a una molla verticale oscilla da solo.

```physics
{
  "xlim": [-3, 3],
  "ylim": [-3, 1.4],
  "magnitudes": "solve",
  "params": {
    "k": {"val": 30, "min": 15, "max": 60, "step": 1, "unit": "N/m"}
  },
  "time": {"max": 6},
  "objects": [
    {"type": "ceiling", "from": [-1, 1], "to": [1, 1]},
    {"id": "A", "type": "block", "at": [0, -0.8], "size": [0.6, 0.5], "mass": 1, "forces": "auto"},
    {"type": "spring", "from": [0, 1], "to": "A.top", "k": "k", "rest": 1.5},
    {"type": "energy", "of": "A", "bars": ["K", "Ug", "Uel"], "total": true}
  ],
  "graphs": [
    {"y": "A.y", "axisLabels": ["t (s)", "y (m)"]}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3, 3],
>   "ylim": [-3, 1.4],
>   "magnitudes": "solve",
>   "params": {
>     "k": {"val": 30, "min": 15, "max": 60, "step": 1, "unit": "N/m"}
>   },
>   "time": {"max": 6},
>   "objects": [
>     {"type": "ceiling", "from": [-1, 1], "to": [1, 1]},
>     {"id": "A", "type": "block", "at": [0, -0.8], "size": [0.6, 0.5], "mass": 1, "forces": "auto"},
>     {"type": "spring", "from": [0, 1], "to": "A.top", "k": "k", "rest": 1.5},
>     {"type": "energy", "of": "A", "bars": ["K", "Ug", "Uel"], "total": true}
>   ],
>   "graphs": [
>     {"y": "A.y", "axisLabels": ["t (s)", "y (m)"]}
>   ]
> }
> ```

## Corpo rigido e rotazioni

### Momento e braccio

`moment` calcola e disegna il momento di una forza rispetto ad `about` (positivo in senso antiorario), `lever-arm` la retta d'azione e il braccio.

```physics
{
  "xlim": [-1.5, 6.5],
  "ylim": [-2, 3.4],
  "params": {
    "th": {"val": 60, "min": 0, "max": 180, "step": 5, "unit": "deg", "label": "θ"},
    "F": {"val": 20, "min": 5, "max": 30, "step": 1, "unit": "N"}
  },
  "objects": [
    {"id": "b", "type": "rod", "from": [0, 0], "to": [4, 0], "pivot": "start", "width": 12},
    {"id": "F", "type": "force", "on": "b", "at": "b.end", "mag": "F", "dir": "pi - th", "label": "\\vec F", "scale": 0.08},
    {"id": "br", "type": "lever-arm", "of": "F", "about": "b.pivot", "showValue": true},
    {"id": "M", "type": "moment", "of": "F", "about": "b.pivot", "showValue": true}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-1.5, 6.5],
>   "ylim": [-2, 3.4],
>   "params": {
>     "th": {"val": 60, "min": 0, "max": 180, "step": 5, "unit": "deg", "label": "θ"},
>     "F": {"val": 20, "min": 5, "max": 30, "step": 1, "unit": "N"}
>   },
>   "objects": [
>     {"id": "b", "type": "rod", "from": [0, 0], "to": [4, 0], "pivot": "start", "width": 12},
>     {"id": "F", "type": "force", "on": "b", "at": "b.end", "mag": "F", "dir": "pi - th", "label": "\\vec F", "scale": 0.08},
>     {"id": "br", "type": "lever-arm", "of": "F", "about": "b.pivot", "showValue": true},
>     {"id": "M", "type": "moment", "of": "F", "about": "b.pivot", "showValue": true}
>   ]
> }
> ```

### Trave con tirante

Con un perno (`pivot`) un'asta con `forces: "auto"` ha la reazione del vincolo `R`; tensione e reazione escono dalle tre condizioni di equilibrio.

```physics
{
  "xlim": [-1.6, 7],
  "ylim": [-2.2, 4.6],
  "params": {
    "m": {"val": 15, "min": 0, "max": 40, "step": 1, "unit": "kg"}
  },
  "objects": [
    {"type": "wall", "at": [0, -2], "height": 6.4},
    {"id": "b", "type": "rod", "from": [0, 0], "to": [5, 0], "pivot": "start", "mass": 20, "forces": "auto"},
    {"type": "rope", "from": "b.point(0.8)", "to": [0, 3.5]},
    {"id": "C", "type": "block", "at": [5, -1.2], "size": [1, 0.6], "mass": "m", "label": "m"},
    {"type": "rope", "from": "C.top", "to": "b.end"}
  ],
  "readouts": [{"label": "T_1", "value": "b.T1.mag", "unit": "N", "digits": 0}, {"label": "R_x", "value": "b.R.x", "unit": "N", "digits": 0}, {"label": "R_y", "value": "b.R.y", "unit": "N", "digits": 0}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-1.6, 7],
>   "ylim": [-2.2, 4.6],
>   "params": {
>     "m": {"val": 15, "min": 0, "max": 40, "step": 1, "unit": "kg"}
>   },
>   "objects": [
>     {"type": "wall", "at": [0, -2], "height": 6.4},
>     {"id": "b", "type": "rod", "from": [0, 0], "to": [5, 0], "pivot": "start", "mass": 20, "forces": "auto"},
>     {"type": "rope", "from": "b.point(0.8)", "to": [0, 3.5]},
>     {"id": "C", "type": "block", "at": [5, -1.2], "size": [1, 0.6], "mass": "m", "label": "m"},
>     {"type": "rope", "from": "C.top", "to": "b.end"}
>   ],
>   "readouts": [{"label": "T_1", "value": "b.T1.mag", "unit": "N", "digits": 0}, {"label": "R_x", "value": "b.R.x", "unit": "N", "digits": 0}, {"label": "R_y", "value": "b.R.y", "unit": "N", "digits": 0}]
> }
> ```

### Scala appoggiata al muro

`supports` sono gli appoggi di un'asta: `at` è la posizione (0–1), `dir` il verso della normale, `friction` aggiunge l'attrito.

```physics
{
  "xlim": [-1, 7],
  "ylim": [-0.8, 5],
  "params": {
    "d": {"val": 2.5, "min": 1, "max": 4, "step": 0.1, "unit": "m"}
  },
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"type": "wall", "at": [5, 0], "height": 4.8, "side": "right"},
    {"id": "L", "type": "rod", "from": ["5 - d", 0], "to": [5, 4], "mass": 12, "forces": "auto", "supports": [{"at": 0, "dir": "up", "friction": true}, {"at": 1, "dir": "left"}], "showSupports": false}
  ],
  "readouts": [{"label": "μ minimo al suolo", "value": "L.f1.mag/L.N1.mag"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-1, 7],
>   "ylim": [-0.8, 5],
>   "params": {
>     "d": {"val": 2.5, "min": 1, "max": 4, "step": 0.1, "unit": "m"}
>   },
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"type": "wall", "at": [5, 0], "height": 4.8, "side": "right"},
>     {"id": "L", "type": "rod", "from": ["5 - d", 0], "to": [5, 4], "mass": 12, "forces": "auto", "supports": [{"at": 0, "dir": "up", "friction": true}, {"at": 1, "dir": "left"}], "showSupports": false}
>   ],
>   "readouts": [{"label": "μ minimo al suolo", "value": "L.f1.mag/L.N1.mag"}]
> }
> ```

### Altalena a bilico

Un'asta con perno ruota da sola con i carichi appoggiati sopra; il moto finisce quando tocca il suolo. L'equilibrio è a $d = 1\ \mathrm{m}$.

```physics
{
  "xlim": [-3.6, 3.6],
  "ylim": [-0.5, 3.2],
  "magnitudes": "solve",
  "params": {
    "d": {"val": 0.6, "min": 0.4, "max": 2, "step": 0.1, "unit": "m"}
  },
  "time": {"max": 5},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"id": "b", "type": "rod", "from": [-2.5, 0.9], "to": [2.5, 0.9], "pivot": "center", "mass": 10, "forces": "auto", "override": {"*": {"show": false}}},
    {"id": "A", "type": "block", "on": "b", "pos": 0.1, "size": [0.5, 0.7], "mass": 30},
    {"id": "B", "type": "block", "on": "b", "pos": "(2.5 + d)/5", "size": [0.7, 0.9], "mass": 60},
    {"type": "path", "points": [[-0.35, 0], [0, 0.9], [0.35, 0]]},
    {"type": "label", "at": "A.center", "text": "30"},
    {"type": "label", "at": "B.center", "text": "60"}
  ],
  "readouts": [{"label": "momento di A", "value": "30*g*2", "unit": "N·m", "digits": 0}, {"label": "momento di B", "value": "-60*g*d", "unit": "N·m", "digits": 0}, {"label": "ω", "value": "b.omega"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3.6, 3.6],
>   "ylim": [-0.5, 3.2],
>   "magnitudes": "solve",
>   "params": {
>     "d": {"val": 0.6, "min": 0.4, "max": 2, "step": 0.1, "unit": "m"}
>   },
>   "time": {"max": 5},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"id": "b", "type": "rod", "from": [-2.5, 0.9], "to": [2.5, 0.9], "pivot": "center", "mass": 10, "forces": "auto", "override": {"*": {"show": false}}},
>     {"id": "A", "type": "block", "on": "b", "pos": 0.1, "size": [0.5, 0.7], "mass": 30},
>     {"id": "B", "type": "block", "on": "b", "pos": "(2.5 + d)/5", "size": [0.7, 0.9], "mass": 60},
>     {"type": "path", "points": [[-0.35, 0], [0, 0.9], [0.35, 0]]},
>     {"type": "label", "at": "A.center", "text": "30"},
>     {"type": "label", "at": "B.center", "text": "60"}
>   ],
>   "readouts": [{"label": "momento di A", "value": "30*g*2", "unit": "N·m", "digits": 0}, {"label": "momento di B", "value": "-60*g*d", "unit": "N·m", "digits": 0}, {"label": "ω", "value": "b.omega"}]
> }
> ```

### Gara di rotolamento

Una palla o un disco con attrito rotola; se $\mu$ non basta, slitta. `inertia` è la forma (`sphere`, `hollow-sphere`, `disk`, `ring`) o un valore in kg·m². Massa e raggio non contano.

```physics
{
  "preset": "rolling"
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": "rolling"
> }
> ```

### Carrucola con massa

Una carrucola con `mass` ha un momento d'inerzia: le tensioni ai due lati sono diverse.

```physics
{
  "xlim": [-3, 3.6],
  "ylim": [-0.4, 5],
  "magnitudes": "solve",
  "params": {
    "M": {"val": 4, "min": 0.1, "max": 10, "step": 0.1, "unit": "kg"}
  },
  "time": {"max": 4},
  "objects": [
    {"id": "t", "type": "ground", "y": 0},
    {"type": "ceiling", "from": [-0.8, 4.8], "to": [0.8, 4.8]},
    {"id": "p", "type": "pulley", "at": [0, 3.9], "radius": 0.6, "mass": "M", "hangFrom": [0, 4.8]},
    {"id": "A", "type": "block", "at": [-0.6, 2.4], "size": [0.9, 0.7], "mass": 3, "label": "3 kg", "forces": "auto"},
    {"id": "B", "type": "block", "at": [0.6, 1.2], "size": [0.9, 0.6], "mass": 2, "label": "2 kg", "forces": "auto"},
    {"type": "rope", "from": "A.top", "to": "B.top", "over": ["p"]}
  ],
  "readouts": ["A.acc", {"label": "T_A", "value": "A.T.mag", "unit": "N"}, {"label": "T_B", "value": "B.T.mag", "unit": "N"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3, 3.6],
>   "ylim": [-0.4, 5],
>   "magnitudes": "solve",
>   "params": {
>     "M": {"val": 4, "min": 0.1, "max": 10, "step": 0.1, "unit": "kg"}
>   },
>   "time": {"max": 4},
>   "objects": [
>     {"id": "t", "type": "ground", "y": 0},
>     {"type": "ceiling", "from": [-0.8, 4.8], "to": [0.8, 4.8]},
>     {"id": "p", "type": "pulley", "at": [0, 3.9], "radius": 0.6, "mass": "M", "hangFrom": [0, 4.8]},
>     {"id": "A", "type": "block", "at": [-0.6, 2.4], "size": [0.9, 0.7], "mass": 3, "label": "3 kg", "forces": "auto"},
>     {"id": "B", "type": "block", "at": [0.6, 1.2], "size": [0.9, 0.6], "mass": 2, "label": "2 kg", "forces": "auto"},
>     {"type": "rope", "from": "A.top", "to": "B.top", "over": ["p"]}
>   ],
>   "readouts": ["A.acc", {"label": "T_A", "value": "A.T.mag", "unit": "N"}, {"label": "T_B", "value": "B.T.mag", "unit": "N"}]
> }
> ```

### Asta che cade

`b.omega` e `b.alpha` sono velocità e accelerazione angolare, positive in senso antiorario. `Kr` è l'energia cinetica di rotazione attorno al centro di massa.

```physics
{
  "xlim": [-3.4, 3.4],
  "ylim": [-2.6, 1.2],
  "magnitudes": "solve",
  "time": {"max": 4},
  "objects": [
    {"type": "hinge", "at": [0, 0]},
    {"id": "b", "type": "rod", "from": [0, 0], "to": [2, 0], "pivot": "start", "mass": 3, "forces": "auto"},
    {"type": "energy", "of": "b", "bars": ["K", "Kr", "Ug"], "total": true}
  ],
  "readouts": ["b.omega", "b.alpha", {"label": "R", "value": "b.R.mag", "unit": "N"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-3.4, 3.4],
>   "ylim": [-2.6, 1.2],
>   "magnitudes": "solve",
>   "time": {"max": 4},
>   "objects": [
>     {"type": "hinge", "at": [0, 0]},
>     {"id": "b", "type": "rod", "from": [0, 0], "to": [2, 0], "pivot": "start", "mass": 3, "forces": "auto"},
>     {"type": "energy", "of": "b", "bars": ["K", "Kr", "Ug"], "total": true}
>   ],
>   "readouts": ["b.omega", "b.alpha", {"label": "R", "value": "b.R.mag", "unit": "N"}]
> }
> ```

## Gravitazione e orbite

### Satellite

Con `"gravity": "universal"` tutti i corpi con massa si attraggono con $F = GMm/r^2$ (forza automatica `Fg`). $v_0$ è la velocità dell'orbita circolare a quella quota: sotto l'orbita è un'ellisse più stretta, o il satellite ricade; da $\sqrt2\,v_0$ in su non torna.

```physics
{
  "preset": "orbit"
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": "orbit"
> }
> ```

### Cannone di Newton

Stesso preset, vicino al suolo.

```physics
{
  "preset": {"name": "orbit", "with": {"h": 1000, "k": 0.9, "view": 13000000.0}}
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": {"name": "orbit", "with": {"h": 1000, "k": 0.9, "view": 13000000.0}}
> }
> ```

### Seconda legge di Keplero

`areas` colora i settori spazzati in tempi uguali; `moment` con `"quantity": "L"` è il momento angolare, che resta costante.

```physics
{
  "preset": {"name": "orbit", "with": {"h": 8000, "k": 1.2, "view": 42000000.0}},
  "objects": [
    {"type": "areas", "of": "S", "about": "Terra", "span": 3400, "every": 6800, "showValue": true, "digits": 1},
    {"id": "L", "type": "moment", "quantity": "L", "on": "S", "about": "Terra", "radius": 34, "label": "$L$"},
    {"id": "E", "type": "energy", "of": "S", "bars": ["K", "Ug"], "total": true}
  ],
  "units": {"time": "h", "velocity": "km/s", "length": "km", "energy": "GJ"},
  "readouts": [{"label": "L", "value": "L.z", "unit": "kg·m²/s"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "preset": {"name": "orbit", "with": {"h": 8000, "k": 1.2, "view": 42000000.0}},
>   "objects": [
>     {"type": "areas", "of": "S", "about": "Terra", "span": 3400, "every": 6800, "showValue": true, "digits": 1},
>     {"id": "L", "type": "moment", "quantity": "L", "on": "S", "about": "Terra", "radius": 34, "label": "$L$"},
>     {"id": "E", "type": "energy", "of": "S", "bars": ["K", "Ug"], "total": true}
>   ],
>   "units": {"time": "h", "velocity": "km/s", "length": "km", "energy": "GJ"},
>   "readouts": [{"label": "L", "value": "L.z", "unit": "kg·m²/s"}]
> }
> ```

### La Terra attorno al Sole

`units` cambia le unità mostrate (tempo, lunghezza, velocità, accelerazione, forza, energia) senza cambiare i conti, che restano nel SI. I numeri grandi sono scritti con le potenze di dieci.

```physics
{
  "xlim": [-180000000000.0, 180000000000.0],
  "ylim": [-180000000000.0, 180000000000.0],
  "aspectRatio": "1:1",
  "gravity": "universal",
  "magnitudes": "solve",
  "units": {"time": "giorni", "velocity": "km/s", "length": "UA"},
  "time": {"max": "365.25*86400", "duration": 12},
  "objects": [
    {"id": "Sole", "type": "particle", "at": [0, 0], "radius": 12, "color": "orange", "mass": 1.989e+30, "label": "Sole"},
    {"id": "T", "type": "particle", "at": [149600000000.0, 0], "radius": 6, "color": "blue", "mass": 5.972e+24, "forces": "auto", "v0": [0, 29780], "label": "Terra"},
    {"type": "trace", "of": "T"}
  ],
  "readouts": ["T.speed", {"label": "F", "value": "T.Fg.mag", "unit": "N"}]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-180000000000.0, 180000000000.0],
>   "ylim": [-180000000000.0, 180000000000.0],
>   "aspectRatio": "1:1",
>   "gravity": "universal",
>   "magnitudes": "solve",
>   "units": {"time": "giorni", "velocity": "km/s", "length": "UA"},
>   "time": {"max": "365.25*86400", "duration": 12},
>   "objects": [
>     {"id": "Sole", "type": "particle", "at": [0, 0], "radius": 12, "color": "orange", "mass": 1.989e+30, "label": "Sole"},
>     {"id": "T", "type": "particle", "at": [149600000000.0, 0], "radius": 6, "color": "blue", "mass": 5.972e+24, "forces": "auto", "v0": [0, 29780], "label": "Terra"},
>     {"type": "trace", "of": "T"}
>   ],
>   "readouts": ["T.speed", {"label": "F", "value": "T.Fg.mag", "unit": "N"}]
> }
> ```

### Stella doppia

Due corpi con massa simile ruotano attorno al centro di massa comune. `G` si può cambiare, per lavorare con numeri semplici.

```physics
{
  "xlim": [-6, 6],
  "ylim": [-4, 4],
  "gravity": "universal",
  "G": 1,
  "magnitudes": "solve",
  "params": {
    "m": {"val": 1, "min": 0.5, "max": 3, "step": 0.1}
  },
  "time": {"max": 60, "duration": 15},
  "objects": [
    {"id": "A", "type": "particle", "at": [-1, 0], "radius": 10, "color": "orange", "mass": 3, "forces": "auto", "v0": [0, "-m*0.9/3"]},
    {"id": "B", "type": "particle", "at": [3, 0], "radius": 7, "color": "blue", "mass": "m", "forces": "auto", "v0": [0, 0.9]},
    {"type": "com", "of": ["A", "B"]},
    {"type": "trace", "of": "A"},
    {"type": "trace", "of": "B"}
  ]
}
```

> [!DETAILS] Codice JSON
> ```json
> {
>   "xlim": [-6, 6],
>   "ylim": [-4, 4],
>   "gravity": "universal",
>   "G": 1,
>   "magnitudes": "solve",
>   "params": {
>     "m": {"val": 1, "min": 0.5, "max": 3, "step": 0.1}
>   },
>   "time": {"max": 60, "duration": 15},
>   "objects": [
>     {"id": "A", "type": "particle", "at": [-1, 0], "radius": 10, "color": "orange", "mass": 3, "forces": "auto", "v0": [0, "-m*0.9/3"]},
>     {"id": "B", "type": "particle", "at": [3, 0], "radius": 7, "color": "blue", "mass": "m", "forces": "auto", "v0": [0, 0.9]},
>     {"type": "com", "of": ["A", "B"]},
>     {"type": "trace", "of": "A"},
>     {"type": "trace", "of": "B"}
>   ]
> }
> ```
