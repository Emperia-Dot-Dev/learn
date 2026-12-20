---
translationOf: dcf03b754796
title: Matrizen als Funktionen
---

# Matrizen als Funktionen

Eine Matrix wird oft als Zahlentabelle eingeführt. Nützlicher ist es, sie als Maschine zu sehen: Ein Vektor geht hinein, ein anderer Vektor kommt heraus.

## Folge den Basisvektoren

Jeder Vektor in der Ebene ist eine Kombination zweier **Basisvektoren**, $\mathbf{e}_1 = (1, 0)$ und $\mathbf{e}_2 = (0, 1)$. Eine lineare Funktion ist deshalb vollständig bekannt, sobald wir wissen, wohin sie diese beiden schickt.

**Genau das sind die Spalten einer Matrix**: Die erste Spalte zeigt, wo $\mathbf{e}_1$ landet, die zweite, wo $\mathbf{e}_2$ landet.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix}
= x \begin{bmatrix} a \\ c \end{bmatrix} + y \begin{bmatrix} b \\ d \end{bmatrix}
$$

## Einige Maschinen

| Matrix | Was sie tut |
| --- | --- |
| $\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$ | Verdoppelt jede Länge |
| $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ | Dreht um 90° gegen den Uhrzeigersinn |
| $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ | Schert: verschiebt zur Seite, und zwar umso weiter, je höher ein Punkt liegt |
| $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ | Drückt alles auf die horizontale Achse flach |

## Matrizen multiplizieren

Das Produkt $AB$ bedeutet *erst $B$, dann $A$*. Jede Spalte von $AB$ entsteht, indem man $A$ auf die entsprechende Spalte von $B$ anwendet. Sei $R$ die Drehung und $S$ die Scherung aus der Tabelle:

$$
RS = \begin{bmatrix} 0 & -1 \\ 1 & 1 \end{bmatrix}
\qquad
SR = \begin{bmatrix} 1 & -1 \\ 1 & 0 \end{bmatrix}
$$

Die Ergebnisse sind verschieden. Erst zu scheren und dann zu drehen ist nicht dasselbe, wie erst zu drehen und dann zu scheren. **Im Allgemeinen gilt also $AB \neq BA$**.

## Die Determinante

Für eine $2 \times 2$-Matrix ist $\det A = ad - bc$. Sie misst, wie sich Flächen verändern: Eine Determinante von 3 verdreifacht sie, eine negative klappt die Ebene zusätzlich um, und **null** bedeutet, dass die Ebene auf eine Gerade oder einen Punkt zusammengedrückt wird. Das lässt sich durch nichts rückgängig machen, und deshalb hat eine Matrix mit Determinante null keine Inverse.
