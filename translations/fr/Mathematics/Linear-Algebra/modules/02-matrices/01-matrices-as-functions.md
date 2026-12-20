---
translationOf: dcf03b754796
title: Les matrices comme fonctions
---

# Les matrices comme fonctions

On présente souvent une matrice comme un tableau de nombres. Il est plus utile de la voir comme une machine : un vecteur entre, un autre vecteur sort.

## Suivre les vecteurs de base

Tout vecteur du plan est une combinaison de deux **vecteurs de base**, $\mathbf{e}_1 = (1, 0)$ et $\mathbf{e}_2 = (0, 1)$. On connaît donc entièrement une fonction linéaire dès que l’on sait où elle envoie ces deux vecteurs.

**Les colonnes d’une matrice sont exactement cela** : la première colonne est l’endroit où arrive $\mathbf{e}_1$, la deuxième celui où arrive $\mathbf{e}_2$.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix}
= x \begin{bmatrix} a \\ c \end{bmatrix} + y \begin{bmatrix} b \\ d \end{bmatrix}
$$

## Quelques machines

| Matrice | Ce qu’elle fait |
| --- | --- |
| $\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$ | Double toutes les longueurs |
| $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ | Fait tourner de 90° dans le sens inverse des aiguilles d’une montre |
| $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ | Fait glisser sur le côté, d’autant plus que l’on est haut |
| $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ | Aplatit tout sur l’axe horizontal |

## Multiplier des matrices

Le produit $AB$ signifie *d’abord $B$, puis $A$*. Chaque colonne de $AB$ est $A$ appliquée à la colonne correspondante de $B$. Soient $R$ la rotation et $S$ le glissement du tableau :

$$
RS = \begin{bmatrix} 0 & -1 \\ 1 & 1 \end{bmatrix}
\qquad
SR = \begin{bmatrix} 1 & -1 \\ 1 & 0 \end{bmatrix}
$$

Les résultats sont différents. Glisser puis tourner, ce n’est pas la même chose que tourner puis glisser : **en général, $AB \neq BA$**.

## Le déterminant

Pour une matrice $2 \times 2$, $\det A = ad - bc$. Il mesure la façon dont les aires changent : un déterminant de 3 les triple, un déterminant négatif retourne en plus le plan, et **zéro** signifie que le plan est écrasé sur une droite ou sur un point. Rien ne peut défaire cela, et c’est pourquoi une matrice de déterminant nul n’a pas d’inverse.
