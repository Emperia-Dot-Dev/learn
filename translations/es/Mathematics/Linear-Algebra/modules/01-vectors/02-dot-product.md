---
translationOf: 6b6ea6b6361d
title: Longitud, ángulo y producto escalar
---

# Longitud, ángulo y producto escalar

El **producto escalar** multiplica las componentes correspondientes y suma los resultados:

$$
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

Toma dos vectores y devuelve un solo número, y ese número sabe de geometría.

## Longitud

Por el teorema de Pitágoras, la longitud de un vector es la raíz cuadrada de su producto escalar consigo mismo:

$$
\lVert \mathbf{v} \rVert = \sqrt{\mathbf{v} \cdot \mathbf{v}}
$$

Para $\mathbf{v} = (3, 4)$ esto da $\sqrt{9 + 16} = 5$.

## Ángulo

Si $\theta$ es el ángulo entre dos vectores, entonces

$$
\mathbf{u} \cdot \mathbf{v} = \lVert \mathbf{u} \rVert \, \lVert \mathbf{v} \rVert \cos\theta
$$

El signo por sí solo ya da información:

| $\mathbf{u} \cdot \mathbf{v}$ | Ángulo | Los vectores |
| --- | --- | --- |
| Positivo | Menos de 90° | Apuntan más o menos hacia el mismo lado |
| Cero | Exactamente 90° | Son **ortogonales** |
| Negativo | Más de 90° | Se alejan el uno del otro |

## En código

```python
import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def angle(u, v):
    cosine = dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))

print(round(angle([1, 0], [1, 1]), 6))  # 45.0
```

`max` y `min` protegen frente al redondeo: un coseno calculado de 1.0000000000000002 haría fallar a `acos`.

> [!TIP]
> Los buscadores y los sistemas de recomendación comparan documentos convirtiéndolos en vectores largos y fijándose en este coseno. Se llama *similitud del coseno*.
