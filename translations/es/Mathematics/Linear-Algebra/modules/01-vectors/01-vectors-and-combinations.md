---
translationOf: 16011bd8910a
title: Vectores y combinaciones lineales
---

# Vectores y combinaciones lineales

Un vector en el plano es un par de números. Léelo como una instrucción: *avanza tanto hacia la derecha y después tanto hacia arriba*.

$$
\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}
$$

## Dos operaciones

**Sumar** vectores significa seguir una instrucción después de la otra. **Escalar** un vector lo estira, o le da la vuelta cuando el número es negativo.

$$
\begin{bmatrix} 3 \\ 2 \end{bmatrix} + \begin{bmatrix} 1 \\ -1 \end{bmatrix}
= \begin{bmatrix} 4 \\ 1 \end{bmatrix}
\qquad
2 \begin{bmatrix} 3 \\ 2 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}
$$

## Combinaciones lineales

Al usar las dos operaciones juntas se obtiene una **combinación lineal**: $a\mathbf{u} + b\mathbf{v}$ para unos números $a$ y $b$. El conjunto de todo lo que puedes alcanzar así es el **espacio generado** por $\mathbf{u}$ y $\mathbf{v}$.

Dos vectores del plano o bien generan todo el plano, o bien están sobre una misma recta y generan solo esa recta. En el segundo caso se dice que son **linealmente dependientes**: uno es múltiplo del otro y no aporta nada nuevo.

## Ejemplo resuelto

¿Se puede escribir $\begin{bmatrix} 7 \\ 4 \end{bmatrix}$ como combinación de $\mathbf{u} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ y $\mathbf{v} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$?

Necesitamos que $a + 2b = 7$ y que $a + b = 4$. Al restar la segunda ecuación de la primera se obtiene $b = 3$, y entonces $a = 1$. Así que sí:

$$
1 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \begin{bmatrix} 7 \\ 4 \end{bmatrix}
$$

> [!NOTE]
> Buscar una combinación lleva siempre a un sistema de ecuaciones lineales. [Cómo resolverlos](../02-matrices/02-systems-of-equations.md) se explica en una lección posterior.
