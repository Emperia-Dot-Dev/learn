---
translationOf: caef43c3e17b
title: Gleichungssysteme
---

# Gleichungssysteme

Ein lineares Gleichungssystem ist die Frage: *Welche Eingabe liefert diese Ausgabe?* In Matrixform lautet sie $A\mathbf{x} = \mathbf{b}$.

## Elimination

Drei Schritte ändern nie etwas an den Lösungen:

1. Zwei Zeilen vertauschen.
2. Eine Zeile mit einer Zahl ungleich null multiplizieren.
3. Ein Vielfaches einer Zeile zu einer anderen addieren.

Das **Gaußsche Eliminationsverfahren** erzeugt damit Nullen unterhalb der Diagonale. Danach lassen sich die Gleichungen von unten nach oben lösen.

## Durchgerechnetes Beispiel

$$
\begin{aligned}
x + 2y + z &= 4 \\
2x + 5y + 3z &= 10 \\
x + 3y + 3z &= 8
\end{aligned}
$$

Schreib nur die Zahlen auf. Zieh dann das Doppelte der ersten Zeile von der zweiten ab und die erste Zeile von der dritten:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 2 & 5 & 3 & 10 \\ 1 & 3 & 3 & 8 \end{array}\right]
\;\longrightarrow\;
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 1 & 2 & 4 \end{array}\right]
$$

Zieh die zweite Zeile von der dritten ab:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 0 & 1 & 2 \end{array}\right]
$$

Von unten nach oben: $z = 2$, dann $y = 2 - z = 0$, dann $x = 4 - 2y - z = 2$. Einsetzen in die ursprünglichen Gleichungen bestätigt das Ergebnis.

## Keine, eine oder unendlich viele

Andere Möglichkeiten gibt es nicht. Nach der Elimination kannst du ablesen, welcher Fall vorliegt:

| Eine Zeile sieht so aus | Bedeutung |
| --- | --- |
| $\left[\,0 \;\; 0 \;\; 0 \mid 5\,\right]$ | Keine Lösung, denn $0 = 5$ ist unmöglich |
| $\left[\,0 \;\; 0 \;\; 0 \mid 0\,\right]$ | Eine Gleichung war überflüssig, eine Variable kann also frei bleiben |
| Jede Variable hat ein Pivotelement, kein Widerspruch | Genau eine Lösung |

## In der Praxis

```python
import numpy as np

A = np.array([[1, 2, 1], [2, 5, 3], [1, 3, 3]])
b = np.array([4, 10, 8])

print(np.linalg.solve(A, b))  # approximately [2, 0, 2]
```

`solve` ist schneller und genauer, als die Inverse zu berechnen und damit zu multiplizieren.
