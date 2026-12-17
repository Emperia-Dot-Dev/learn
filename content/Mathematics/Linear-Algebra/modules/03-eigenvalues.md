---
title: Eigenvalues and eigenvectors
---

# Eigenvalues and eigenvectors

Most vectors change direction when a matrix acts on them. A few special ones are only stretched. They are the **eigenvectors**, and the stretch factors are the **eigenvalues**:

$$
A\mathbf{v} = \lambda \mathbf{v}, \qquad \mathbf{v} \neq \mathbf{0}
$$

## Finding the eigenvalues

Rewrite the equation as $(A - \lambda I)\mathbf{v} = \mathbf{0}$. A non-zero vector is sent to zero, so this matrix squashes space, and its determinant must vanish:

$$
\det(A - \lambda I) = 0
$$

For a $2 \times 2$ matrix this becomes $\lambda^2 - (a + d)\lambda + (ad - bc) = 0$. The coefficients are the **trace** $a + d$ and the determinant, which also means that the eigenvalues *add up* to the trace and *multiply* to the determinant.

## Worked example

Take $A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. The trace is 7 and the determinant is 10:

$$
\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0
$$

**For $\lambda = 5$**, solve $(A - 5I)\mathbf{v} = \mathbf{0}$:

$$
\begin{bmatrix} -1 & 1 \\ 2 & -2 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_1 = \begin{bmatrix} 1 \\ 1 \end{bmatrix}
$$

**For $\lambda = 2$**, in the same way:

$$
\begin{bmatrix} 2 & 1 \\ 2 & 1 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_2 = \begin{bmatrix} 1 \\ -2 \end{bmatrix}
$$

Check: $A\mathbf{v}_2 = (4 - 2,\; 2 - 6) = (2, -4) = 2\mathbf{v}_2$.

## Why it matters

Along its eigenvectors, a matrix is just multiplication by a number. That makes repeated application easy: if $\mathbf{x} = a\mathbf{v}_1 + b\mathbf{v}_2$, then

$$
A^n \mathbf{x} = a\,5^n\,\mathbf{v}_1 + b\,2^n\,\mathbf{v}_2
$$

For large $n$ the first term dominates, whatever the starting point (as long as $a \neq 0$). The same reasoning ranks web pages, predicts populations and explains why bridges have resonant frequencies.

> [!NOTE]
> Not every real matrix has real eigenvalues. A rotation by 90° turns *every* vector, and its characteristic equation $\lambda^2 + 1 = 0$ has only complex solutions.
