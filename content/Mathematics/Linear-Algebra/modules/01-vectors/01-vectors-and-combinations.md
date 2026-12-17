---
title: Vectors and linear combinations
---

# Vectors and linear combinations

A vector in the plane is a pair of numbers. Read it as an instruction: *go this far right, then this far up*.

$$
\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}
$$

## Two operations

**Adding** vectors means following one instruction after the other. **Scaling** a vector stretches it, or flips it when the number is negative.

$$
\begin{bmatrix} 3 \\ 2 \end{bmatrix} + \begin{bmatrix} 1 \\ -1 \end{bmatrix}
= \begin{bmatrix} 4 \\ 1 \end{bmatrix}
\qquad
2 \begin{bmatrix} 3 \\ 2 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}
$$

## Linear combinations

Using both together gives a **linear combination**: $a\mathbf{u} + b\mathbf{v}$ for some numbers $a$ and $b$. The set of everything you can reach this way is the **span** of $\mathbf{u}$ and $\mathbf{v}$.

Two vectors in the plane either span the whole plane, or they lie on one line and span only that line. In the second case they are called **linearly dependent**: one is a multiple of the other and adds nothing new.

## Worked example

Can $\begin{bmatrix} 7 \\ 4 \end{bmatrix}$ be written as a combination of $\mathbf{u} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ and $\mathbf{v} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$?

We need $a + 2b = 7$ and $a + b = 4$. Subtracting the second equation from the first gives $b = 3$, and then $a = 1$. So yes:

$$
1 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \begin{bmatrix} 7 \\ 4 \end{bmatrix}
$$

> [!NOTE]
> Looking for a combination always leads to a system of linear equations. [Solving those](../02-matrices/02-systems-of-equations.md) is a later lesson.
