---
translationOf: d5df8c7a0969
title: Eigenwerte und Eigenvektoren
---

# Eigenwerte und Eigenvektoren

Die meisten Vektoren ändern ihre Richtung, wenn eine Matrix auf sie wirkt. Einige besondere werden nur gestreckt. Das sind die **Eigenvektoren**, und die Streckfaktoren sind die **Eigenwerte**:

$$
A\mathbf{v} = \lambda \mathbf{v}, \qquad \mathbf{v} \neq \mathbf{0}
$$

## Die Eigenwerte finden

Schreib die Gleichung um zu $(A - \lambda I)\mathbf{v} = \mathbf{0}$. Ein Vektor ungleich null wird auf null abgebildet, also drückt diese Matrix den Raum zusammen, und ihre Determinante muss verschwinden:

$$
\det(A - \lambda I) = 0
$$

Für eine $2 \times 2$-Matrix wird daraus $\lambda^2 - (a + d)\lambda + (ad - bc) = 0$. Die Koeffizienten sind die **Spur** $a + d$ und die Determinante. Das bedeutet auch, dass die *Summe* der Eigenwerte die Spur ergibt und ihr *Produkt* die Determinante.

## Durchgerechnetes Beispiel

Nimm $A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. Die Spur ist 7 und die Determinante ist 10:

$$
\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0
$$

**Für $\lambda = 5$** lösen wir $(A - 5I)\mathbf{v} = \mathbf{0}$:

$$
\begin{bmatrix} -1 & 1 \\ 2 & -2 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_1 = \begin{bmatrix} 1 \\ 1 \end{bmatrix}
$$

**Für $\lambda = 2$** geht es genauso:

$$
\begin{bmatrix} 2 & 1 \\ 2 & 1 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_2 = \begin{bmatrix} 1 \\ -2 \end{bmatrix}
$$

Probe: $A\mathbf{v}_2 = (4 - 2,\; 2 - 6) = (2, -4) = 2\mathbf{v}_2$.

## Warum das wichtig ist

Entlang ihrer Eigenvektoren ist eine Matrix nichts weiter als die Multiplikation mit einer Zahl. Das macht die wiederholte Anwendung leicht: Ist $\mathbf{x} = a\mathbf{v}_1 + b\mathbf{v}_2$, dann gilt

$$
A^n \mathbf{x} = a\,5^n\,\mathbf{v}_1 + b\,2^n\,\mathbf{v}_2
$$

Für großes $n$ überwiegt der erste Term, egal, wo man beginnt (solange $a \neq 0$). Dieselbe Überlegung bringt Webseiten in eine Rangfolge, sagt Bevölkerungszahlen voraus und erklärt, warum Brücken Resonanzfrequenzen haben.

> [!NOTE]
> Nicht jede reelle Matrix hat reelle Eigenwerte. Eine Drehung um 90° dreht *jeden* Vektor, und ihre charakteristische Gleichung $\lambda^2 + 1 = 0$ hat nur komplexe Lösungen.
