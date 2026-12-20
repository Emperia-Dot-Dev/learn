---
translationOf: caef43c3e17b
title: Systèmes d’équations
---

# Systèmes d’équations

Un système d’équations linéaires pose la question *quelle entrée donne cette sortie ?* Sous forme matricielle, il s’écrit $A\mathbf{x} = \mathbf{b}$.

## Élimination

Trois opérations ne changent jamais les solutions :

1. Échanger deux lignes.
2. Multiplier une ligne par un nombre différent de zéro.
3. Ajouter à une ligne un multiple d’une autre.

L’**élimination de Gauss** s’en sert pour créer des zéros sous la diagonale. On peut ensuite résoudre les équations de bas en haut.

## Exemple détaillé

$$
\begin{aligned}
x + 2y + z &= 4 \\
2x + 5y + 3z &= 10 \\
x + 3y + 3z &= 8
\end{aligned}
$$

N’écrivez que les nombres, puis soustrayez deux fois la première ligne de la deuxième, et une fois la première ligne de la troisième :

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 2 & 5 & 3 & 10 \\ 1 & 3 & 3 & 8 \end{array}\right]
\;\longrightarrow\;
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 1 & 2 & 4 \end{array}\right]
$$

Soustrayez la deuxième ligne de la troisième :

$$
\left[\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 0 & 1 & 2 \end{array}\right]
$$

De bas en haut : $z = 2$, puis $y = 2 - z = 0$, puis $x = 4 - 2y - z = 2$. En remplaçant dans les équations de départ, on vérifie que c’est juste.

## Aucune, une seule ou une infinité

Ce sont les seules possibilités. Après l’élimination, vous pouvez lire directement dans quel cas vous êtes :

| Forme d’une ligne | Signification |
| --- | --- |
| $\left[\,0 \;\; 0 \;\; 0 \mid 5\,\right]$ | Aucune solution, puisque $0 = 5$ est impossible |
| $\left[\,0 \;\; 0 \;\; 0 \mid 0\,\right]$ | Une équation était redondante, donc une variable peut rester libre |
| Chaque variable a un pivot, sans contradiction | Exactement une solution |

## En pratique

```python
import numpy as np

A = np.array([[1, 2, 1], [2, 5, 3], [1, 3, 3]])
b = np.array([4, 10, 8])

print(np.linalg.solve(A, b))  # approximately [2, 0, 2]
```

`solve` est plus rapide et plus précis que de calculer l’inverse puis de multiplier.
