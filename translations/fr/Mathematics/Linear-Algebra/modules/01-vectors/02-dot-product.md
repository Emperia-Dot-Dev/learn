---
translationOf: 6b6ea6b6361d
title: Norme, angle et produit scalaire
---

# Norme, angle et produit scalaire

Le **produit scalaire** multiplie les coordonnées correspondantes et additionne les résultats :

$$
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

Il prend deux vecteurs et renvoie un seul nombre, et ce nombre en dit long sur la géométrie.

## Norme

D’après Pythagore, la norme d’un vecteur, c’est-à-dire sa longueur, est la racine carrée de son produit scalaire avec lui-même :

$$
\lVert \mathbf{v} \rVert = \sqrt{\mathbf{v} \cdot \mathbf{v}}
$$

Pour $\mathbf{v} = (3, 4)$, cela donne $\sqrt{9 + 16} = 5$.

## Angle

Si $\theta$ est l’angle entre deux vecteurs, alors

$$
\mathbf{u} \cdot \mathbf{v} = \lVert \mathbf{u} \rVert \, \lVert \mathbf{v} \rVert \cos\theta
$$

Le signe à lui seul est déjà instructif :

| $\mathbf{u} \cdot \mathbf{v}$ | Angle | Les vecteurs |
| --- | --- | --- |
| Positif | Moins de 90° | Pointent à peu près dans le même sens |
| Nul | Exactement 90° | Sont **orthogonaux** |
| Négatif | Plus de 90° | Pointent plutôt en sens contraire |

## En code

```python
import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def angle(u, v):
    cosine = dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))

print(round(angle([1, 0], [1, 1]), 6))  # 45.0
```

Les fonctions `max` et `min` protègent des erreurs d’arrondi : un cosinus calculé à 1,0000000000000002 ferait échouer `acos`.

> [!TIP]
> Les moteurs de recherche et les systèmes de recommandation comparent des documents en les transformant en longs vecteurs et en regardant ce cosinus. On l’appelle la *similarité cosinus*.
