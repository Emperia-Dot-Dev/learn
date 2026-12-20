---
translationOf: caef43c3e17b
title: Sistemas de ecuaciones
---

# Sistemas de ecuaciones

Un sistema de ecuaciones lineales es la pregunta *¿qué entrada da esta salida?* En forma matricial se escribe $A\mathbf{x} = \mathbf{b}$.

## Eliminación

Hay tres operaciones que nunca cambian las soluciones:

1. Intercambiar dos filas.
2. Multiplicar una fila por un número distinto de cero.
3. Sumar a una fila un múltiplo de otra.

La **eliminación gaussiana** las usa para crear ceros debajo de la diagonal. Después, las ecuaciones se pueden resolver de abajo arriba.

## Ejemplo resuelto

$$
\begin{aligned}
x + 2y + z &= 4 \\
2x + 5y + 3z &= 10 \\
x + 3y + 3z &= 8
\end{aligned}
$$

Escribe solo los números. Después, resta a la segunda fila el doble de la primera, y a la tercera fila, la primera:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 2 & 5 & 3 & 10 \\ 1 & 3 & 3 & 8 \end{array}\right]
\;\longrightarrow\;
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 1 & 2 & 4 \end{array}\right]
$$

Resta a la tercera fila la segunda:

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 0 & 1 & 2 \end{array}\right]
$$

De abajo arriba: $z = 2$, después $y = 2 - z = 0$ y por último $x = 4 - 2y - z = 2$. Al sustituir en las ecuaciones originales se confirma el resultado.

## Ninguna, una o infinitas

Esas son las únicas posibilidades. Después de la eliminación puedes ver en cuál estás:

| Una fila tiene este aspecto | Significado |
| --- | --- |
| $\left[\,0 \;\; 0 \;\; 0 \mid 5\,\right]$ | No hay solución, porque $0 = 5$ es imposible |
| $\left[\,0 \;\; 0 \;\; 0 \mid 0\,\right]$ | Una ecuación era redundante, así que una variable puede quedar libre |
| Todas las variables tienen pivote y no hay contradicción | Exactamente una solución |

## En la práctica

```python
import numpy as np

A = np.array([[1, 2, 1], [2, 5, 3], [1, 3, 3]])
b = np.array([4, 10, 8])

print(np.linalg.solve(A, b))  # approximately [2, 0, 2]
```

`solve` es más rápido y más preciso que calcular la inversa y multiplicar.
