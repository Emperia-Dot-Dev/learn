---
title: Matrices as functions
---

# Matrices as functions

A matrix is often introduced as a table of numbers. It is more useful to see it as a machine: a vector goes in, another vector comes out.

## Follow the basis vectors

Every vector in the plane is a combination of two **basis vectors**, $\mathbf{e}_1 = (1, 0)$ and $\mathbf{e}_2 = (0, 1)$. A linear function is therefore known completely once we know where it sends these two.

**The columns of a matrix are exactly that**: the first column is where $\mathbf{e}_1$ lands, the second is where $\mathbf{e}_2$ lands.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix}
= x \begin{bmatrix} a \\ c \end{bmatrix} + y \begin{bmatrix} b \\ d \end{bmatrix}
$$

## Some machines

| Matrix | What it does |
| --- | --- |
| $\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$ | Doubles every length |
| $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ | Rotates by 90° anticlockwise |
| $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ | Slides sideways, more the higher you are |
| $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ | Flattens everything onto the horizontal axis |

## Multiplying matrices

The product $AB$ means *first $B$, then $A$*. Each column of $AB$ is $A$ applied to the matching column of $B$. Let $R$ be the rotation and $S$ the slide from the table:

$$
RS = \begin{bmatrix} 0 & -1 \\ 1 & 1 \end{bmatrix}
\qquad
SR = \begin{bmatrix} 1 & -1 \\ 1 & 0 \end{bmatrix}
$$

The results differ. Sliding and then rotating is not the same as rotating and then sliding, so **in general $AB \neq BA$**.

## The determinant

For a $2 \times 2$ matrix, $\det A = ad - bc$. It measures how areas change: a determinant of 3 triples them, a negative one also flips the plane over, and **zero** means that the plane is squashed onto a line or a point. Nothing can undo that, which is why a matrix with determinant zero has no inverse.
