---
translationOf: 16011bd8910a
title: Vektoren und Linearkombinationen
---

# Vektoren und Linearkombinationen

Ein Vektor in der Ebene ist ein Zahlenpaar. Lies ihn als Anweisung: *Geh so weit nach rechts, dann so weit nach oben*.

$$
\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}
$$

## Zwei Operationen

Vektoren zu **addieren** heißt, eine Anweisung nach der anderen zu befolgen. Einen Vektor zu **skalieren** streckt ihn, und bei einer negativen Zahl kehrt sich seine Richtung um.

$$
\begin{bmatrix} 3 \\ 2 \end{bmatrix} + \begin{bmatrix} 1 \\ -1 \end{bmatrix}
= \begin{bmatrix} 4 \\ 1 \end{bmatrix}
\qquad
2 \begin{bmatrix} 3 \\ 2 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}
$$

## Linearkombinationen

Beides zusammen ergibt eine **Linearkombination**: $a\mathbf{u} + b\mathbf{v}$ mit beliebigen Zahlen $a$ und $b$. Die Menge von allem, was du so erreichen kannst, ist die **lineare Hülle** (auch der **Spann**) von $\mathbf{u}$ und $\mathbf{v}$.

Zwei Vektoren in der Ebene spannen entweder die ganze Ebene auf, oder sie liegen auf einer Geraden und spannen nur diese Gerade auf. Im zweiten Fall heißen sie **linear abhängig**: Einer ist ein Vielfaches des anderen und trägt nichts Neues bei.

## Durchgerechnetes Beispiel

Lässt sich $\begin{bmatrix} 7 \\ 4 \end{bmatrix}$ als Kombination von $\mathbf{u} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ und $\mathbf{v} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$ schreiben?

Wir brauchen $a + 2b = 7$ und $a + b = 4$. Zieht man die zweite Gleichung von der ersten ab, ergibt sich $b = 3$ und damit $a = 1$. Also ja:

$$
1 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \begin{bmatrix} 7 \\ 4 \end{bmatrix}
$$

> [!NOTE]
> Die Suche nach einer Kombination führt immer zu einem linearen Gleichungssystem. [Wie man es löst](../02-matrices/02-systems-of-equations.md), behandelt eine spätere Lektion.
