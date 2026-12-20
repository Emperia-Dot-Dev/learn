---
translationOf: 6b6ea6b6361d
title: Länge, Winkel und das Skalarprodukt
---

# Länge, Winkel und das Skalarprodukt

Das **Skalarprodukt** multipliziert einander entsprechende Einträge und addiert die Ergebnisse:

$$
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

Aus zwei Vektoren wird eine einzige Zahl, und diese Zahl weiß etwas über Geometrie.

## Länge

Nach dem Satz des Pythagoras ist die Länge eines Vektors die Quadratwurzel aus dem Skalarprodukt mit sich selbst:

$$
\lVert \mathbf{v} \rVert = \sqrt{\mathbf{v} \cdot \mathbf{v}}
$$

Für $\mathbf{v} = (3, 4)$ ergibt das $\sqrt{9 + 16} = 5$.

## Winkel

Ist $\theta$ der Winkel zwischen zwei Vektoren, dann gilt

$$
\mathbf{u} \cdot \mathbf{v} = \lVert \mathbf{u} \rVert \, \lVert \mathbf{v} \rVert \cos\theta
$$

Schon das Vorzeichen allein ist aufschlussreich:

| $\mathbf{u} \cdot \mathbf{v}$ | Winkel | Die Vektoren |
| --- | --- | --- |
| Positiv | Kleiner als 90° | Zeigen ungefähr in dieselbe Richtung |
| Null | Genau 90° | Sind **orthogonal** |
| Negativ | Größer als 90° | Zeigen voneinander weg |

## Im Code

```python
import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def angle(u, v):
    cosine = dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))

print(round(angle([1, 0], [1, 1]), 6))  # 45.0
```

`max` und `min` schützen vor Rundungsfehlern: Ein berechneter Kosinus von 1,0000000000000002 würde `acos` scheitern lassen.

> [!TIP]
> Suchmaschinen und Empfehlungssysteme vergleichen Dokumente, indem sie sie in lange Vektoren umwandeln und diesen Kosinus betrachten. Man nennt ihn *Kosinus-Ähnlichkeit*.
