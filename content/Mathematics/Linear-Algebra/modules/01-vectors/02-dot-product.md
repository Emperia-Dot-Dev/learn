---
title: Length, angle and the dot product
---

# Length, angle and the dot product

The **dot product** multiplies matching entries and adds the results:

$$
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

It takes two vectors and returns one number, and that number knows about geometry.

## Length

By Pythagoras, the length of a vector is the square root of its dot product with itself:

$$
\lVert \mathbf{v} \rVert = \sqrt{\mathbf{v} \cdot \mathbf{v}}
$$

For $\mathbf{v} = (3, 4)$ this gives $\sqrt{9 + 16} = 5$.

## Angle

If $\theta$ is the angle between two vectors, then

$$
\mathbf{u} \cdot \mathbf{v} = \lVert \mathbf{u} \rVert \, \lVert \mathbf{v} \rVert \cos\theta
$$

The sign alone is already informative:

| $\mathbf{u} \cdot \mathbf{v}$ | Angle | The vectors |
| --- | --- | --- |
| Positive | Less than 90° | Point in broadly the same direction |
| Zero | Exactly 90° | Are **orthogonal** |
| Negative | More than 90° | Point away from each other |

## In code

```python
import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def angle(u, v):
    cosine = dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))

print(round(angle([1, 0], [1, 1]), 6))  # 45.0
```

The `max` and `min` protect against rounding: a computed cosine of 1.0000000000000002 would make `acos` fail.

> [!TIP]
> Search engines and recommendation systems compare documents by turning them into long vectors and looking at this cosine. It is called *cosine similarity*.
