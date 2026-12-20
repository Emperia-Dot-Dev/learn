---
translationOf: 16011bd8910a
title: Vecteurs et combinaisons linéaires
---

# Vecteurs et combinaisons linéaires

Un vecteur du plan est un couple de nombres. Lisez-le comme une consigne : *avancez de tant vers la droite, puis de tant vers le haut*.

$$
\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}
$$

## Deux opérations

**Additionner** des vecteurs, c’est suivre une consigne après l’autre. **Multiplier un vecteur par un nombre**, c’est l’étirer, ou le retourner quand ce nombre est négatif.

$$
\begin{bmatrix} 3 \\ 2 \end{bmatrix} + \begin{bmatrix} 1 \\ -1 \end{bmatrix}
= \begin{bmatrix} 4 \\ 1 \end{bmatrix}
\qquad
2 \begin{bmatrix} 3 \\ 2 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}
$$

## Combinaisons linéaires

En utilisant les deux ensemble, on obtient une **combinaison linéaire** : $a\mathbf{u} + b\mathbf{v}$ pour des nombres $a$ et $b$. L’ensemble de tout ce que l’on peut atteindre ainsi est l’**espace engendré** par $\mathbf{u}$ et $\mathbf{v}$.

Deux vecteurs du plan engendrent le plan tout entier, ou bien ils se trouvent sur une même droite et n’engendrent que cette droite. Dans le second cas, on dit qu’ils sont **linéairement dépendants** : l’un est un multiple de l’autre et n’apporte rien de nouveau.

## Exemple détaillé

Peut-on écrire $\begin{bmatrix} 7 \\ 4 \end{bmatrix}$ comme une combinaison de $\mathbf{u} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ et $\mathbf{v} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$ ?

Il nous faut $a + 2b = 7$ et $a + b = 4$. En soustrayant la deuxième équation de la première, on obtient $b = 3$, puis $a = 1$. Donc oui :

$$
1 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \begin{bmatrix} 7 \\ 4 \end{bmatrix}
$$

> [!NOTE]
> Chercher une combinaison mène toujours à un système d’équations linéaires. [Les résoudre](../02-matrices/02-systems-of-equations.md) fait l’objet d’une leçon ultérieure.
