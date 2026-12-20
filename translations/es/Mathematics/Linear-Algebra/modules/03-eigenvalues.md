---
translationOf: d5df8c7a0969
title: Valores propios y vectores propios
---

# Valores propios y vectores propios

La mayoría de los vectores cambian de dirección cuando una matriz actúa sobre ellos. Unos pocos, especiales, solo se estiran. Son los **vectores propios**, y los factores de estiramiento son los **valores propios**:

$$
A\mathbf{v} = \lambda \mathbf{v}, \qquad \mathbf{v} \neq \mathbf{0}
$$

## Hallar los valores propios

Reescribe la ecuación como $(A - \lambda I)\mathbf{v} = \mathbf{0}$. Un vector distinto de cero va a parar a cero, así que esta matriz aplasta el espacio y su determinante tiene que anularse:

$$
\det(A - \lambda I) = 0
$$

Para una matriz de $2 \times 2$, esto se convierte en $\lambda^2 - (a + d)\lambda + (ad - bc) = 0$. Los coeficientes son la **traza** $a + d$ y el determinante, lo que también significa que la *suma* de los valores propios es la traza y su *producto* es el determinante.

## Ejemplo resuelto

Toma $A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. La traza es 7 y el determinante es 10:

$$
\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0
$$

**Para $\lambda = 5$**, resuelve $(A - 5I)\mathbf{v} = \mathbf{0}$:

$$
\begin{bmatrix} -1 & 1 \\ 2 & -2 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_1 = \begin{bmatrix} 1 \\ 1 \end{bmatrix}
$$

**Para $\lambda = 2$**, del mismo modo:

$$
\begin{bmatrix} 2 & 1 \\ 2 & 1 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_2 = \begin{bmatrix} 1 \\ -2 \end{bmatrix}
$$

Comprobación: $A\mathbf{v}_2 = (4 - 2,\; 2 - 6) = (2, -4) = 2\mathbf{v}_2$.

## Por qué importa

A lo largo de sus vectores propios, una matriz no es más que la multiplicación por un número. Eso facilita aplicarla muchas veces: si $\mathbf{x} = a\mathbf{v}_1 + b\mathbf{v}_2$, entonces

$$
A^n \mathbf{x} = a\,5^n\,\mathbf{v}_1 + b\,2^n\,\mathbf{v}_2
$$

Cuando $n$ es grande, domina el primer término, sea cual sea el punto de partida (siempre que $a \neq 0$). El mismo razonamiento sirve para ordenar páginas web, predecir poblaciones y explicar por qué los puentes tienen frecuencias de resonancia.

> [!NOTE]
> No toda matriz real tiene valores propios reales. Un giro de 90° cambia la dirección de *todos* los vectores, y su ecuación característica $\lambda^2 + 1 = 0$ solo tiene soluciones complejas.
