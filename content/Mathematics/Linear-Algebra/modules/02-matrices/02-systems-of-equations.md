---
title: Systems of equations
---

# Systems of equations

A system of linear equations is the question *which input gives this output?* In matrix form it reads $A\mathbf{x} = \mathbf{b}$.

## Elimination

Three moves never change the solutions:

1. Swap two rows.
2. Multiply a row by a number other than zero.
3. Add a multiple of one row to another.

**Gaussian elimination** uses them to create zeros below the diagonal. After that the equations can be solved from the bottom up.

## Worked example

$$
\begin{aligned}
x + 2y + z &= 4 \\
2x + 5y + 3z &= 10 \\
x + 3y + 3z &= 8
\end{aligned}
$$

Write only the numbers, then subtract twice the first row from the second and the first row from the third:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 2 & 5 & 3 & 10 \\ 1 & 3 & 3 & 8 \end{array}\right]
\;\longrightarrow\;
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 1 & 2 & 4 \end{array}\right]
$$

Subtract the second row from the third:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 0 & 1 & 2 \end{array}\right]
$$

From the bottom up: $z = 2$, then $y = 2 - z = 0$, then $x = 4 - 2y - z = 2$. Substituting into the original equations confirms it.

## None, one or infinitely many

Those are the only possibilities. After elimination you can read off which one you have:

| A row looks like | Meaning |
| --- | --- |
| $\left[\,0 \;\; 0 \;\; 0 \mid 5\,\right]$ | No solution, since $0 = 5$ is impossible |
| $\left[\,0 \;\; 0 \;\; 0 \mid 0\,\right]$ | One equation was redundant, so a variable may stay free |
| Every variable has a pivot, no contradiction | Exactly one solution |

## In practice

```python
import numpy as np

A = np.array([[1, 2, 1], [2, 5, 3], [1, 3, 3]])
b = np.array([4, 10, 8])

print(np.linalg.solve(A, b))  # approximately [2, 0, 2]
```

`solve` is faster and more accurate than computing the inverse and multiplying.
