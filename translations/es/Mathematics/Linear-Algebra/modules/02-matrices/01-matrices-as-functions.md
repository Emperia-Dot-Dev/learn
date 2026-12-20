---
translationOf: dcf03b754796
title: Las matrices como funciones
---

# Las matrices como funciones

A menudo se presenta una matriz como una tabla de números. Es más útil verla como una máquina: entra un vector y sale otro.

## Sigue a los vectores de la base

Todo vector del plano es una combinación de dos **vectores de la base**, $\mathbf{e}_1 = (1, 0)$ y $\mathbf{e}_2 = (0, 1)$. Por eso conocemos por completo una función lineal en cuanto sabemos adónde envía estos dos.

**Las columnas de una matriz son exactamente eso**: la primera columna es el lugar al que va a parar $\mathbf{e}_1$, y la segunda, el lugar al que va a parar $\mathbf{e}_2$.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix}
= x \begin{bmatrix} a \\ c \end{bmatrix} + y \begin{bmatrix} b \\ d \end{bmatrix}
$$

## Algunas máquinas

| Matriz | Qué hace |
| --- | --- |
| $\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$ | Duplica todas las longitudes |
| $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ | Gira 90° en sentido antihorario |
| $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ | Desliza hacia un lado, tanto más cuanto más arriba estés |
| $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ | Lo aplasta todo sobre el eje horizontal |

## Multiplicar matrices

El producto $AB$ significa *primero $B$, después $A$*. Cada columna de $AB$ es $A$ aplicada a la columna correspondiente de $B$. Sean $R$ el giro y $S$ el deslizamiento de la tabla:

$$
RS = \begin{bmatrix} 0 & -1 \\ 1 & 1 \end{bmatrix}
\qquad
SR = \begin{bmatrix} 1 & -1 \\ 1 & 0 \end{bmatrix}
$$

Los resultados son distintos. Deslizar y después girar no es lo mismo que girar y después deslizar, así que **en general $AB \neq BA$**.

## El determinante

Para una matriz de $2 \times 2$, $\det A = ad - bc$. Mide cómo cambian las áreas: un determinante de 3 las triplica, uno negativo además da la vuelta al plano, y **cero** significa que el plano queda aplastado en una recta o en un punto. Eso no se puede deshacer de ninguna manera, y por eso una matriz con determinante cero no tiene inversa.
