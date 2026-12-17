---
title: "Quick check: matrices"
---

## Question 1

What does the matrix $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ do to $\begin{bmatrix} 1 \\ 0 \end{bmatrix}$?

- [x] Sends it to $\begin{bmatrix} 0 \\ 1 \end{bmatrix}$
- [ ] Sends it to $\begin{bmatrix} 0 \\ -1 \end{bmatrix}$
- [ ] Leaves it unchanged

Explanation: The image of $\mathbf{e}_1$ is always the first column. This matrix rotates by 90° anticlockwise.

## Question 2

A $2 \times 2$ matrix has determinant zero. Which statements are true?

- [x] It has no inverse
- [x] Its columns are linearly dependent
- [ ] All of its entries are zero

Explanation: The matrix squashes the plane onto a line or a point, so its columns lie on one line. Its entries can be anything that satisfies $ad = bc$, for example $\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.

## Question 3

In the product $AB\mathbf{v}$, which matrix acts on $\mathbf{v}$ first?

- [ ] $A$
- [x] $B$
- [ ] Both at the same time

Explanation: $AB\mathbf{v} = A(B\mathbf{v})$. Read matrix products from right to left.
