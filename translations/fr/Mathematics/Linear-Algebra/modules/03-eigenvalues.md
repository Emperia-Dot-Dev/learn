---
translationOf: d5df8c7a0969
title: Valeurs propres et vecteurs propres
---

# Valeurs propres et vecteurs propres

La plupart des vecteurs changent de direction quand une matrice agit sur eux. Quelques-uns, particuliers, sont seulement étirés. Ce sont les **vecteurs propres**, et les facteurs d’étirement sont les **valeurs propres** :

$$
A\mathbf{v} = \lambda \mathbf{v}, \qquad \mathbf{v} \neq \mathbf{0}
$$

## Trouver les valeurs propres

Réécrivez l’équation sous la forme $(A - \lambda I)\mathbf{v} = \mathbf{0}$. Un vecteur non nul est envoyé sur zéro : cette matrice écrase donc l’espace, et son déterminant doit être nul :

$$
\det(A - \lambda I) = 0
$$

Pour une matrice $2 \times 2$, cela devient $\lambda^2 - (a + d)\lambda + (ad - bc) = 0$. Les coefficients sont la **trace** $a + d$ et le déterminant. Autrement dit, la *somme* des valeurs propres est égale à la trace, et leur *produit* au déterminant.

## Exemple détaillé

Prenons $A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. La trace vaut 7 et le déterminant 10 :

$$
\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0
$$

**Pour $\lambda = 5$**, résolvez $(A - 5I)\mathbf{v} = \mathbf{0}$ :

$$
\begin{bmatrix} -1 & 1 \\ 2 & -2 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_1 = \begin{bmatrix} 1 \\ 1 \end{bmatrix}
$$

**Pour $\lambda = 2$**, de la même façon :

$$
\begin{bmatrix} 2 & 1 \\ 2 & 1 \end{bmatrix} \mathbf{v} = \mathbf{0}
\quad\Rightarrow\quad
\mathbf{v}_2 = \begin{bmatrix} 1 \\ -2 \end{bmatrix}
$$

Vérification : $A\mathbf{v}_2 = (4 - 2,\; 2 - 6) = (2, -4) = 2\mathbf{v}_2$.

## Pourquoi c’est important

Le long de ses vecteurs propres, une matrice n’est qu’une multiplication par un nombre. Il devient alors facile de l’appliquer plusieurs fois de suite : si $\mathbf{x} = a\mathbf{v}_1 + b\mathbf{v}_2$, alors

$$
A^n \mathbf{x} = a\,5^n\,\mathbf{v}_1 + b\,2^n\,\mathbf{v}_2
$$

Quand $n$ est grand, le premier terme domine, quel que soit le point de départ (tant que $a \neq 0$). Le même raisonnement permet de classer des pages web, de prédire l’évolution de populations et d’expliquer pourquoi les ponts ont des fréquences de résonance.

> [!NOTE]
> Une matrice réelle n’a pas toujours des valeurs propres réelles. Une rotation de 90° fait tourner *tous* les vecteurs, et son équation caractéristique $\lambda^2 + 1 = 0$ n’a que des solutions complexes.
