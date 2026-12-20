---
translationOf: 543adfb3c7d9
title: Algèbre linéaire
description: Vecteurs, matrices et valeurs propres, construits à partir d’images avant les formules.
duration: 5 heures
tags:
  - Algèbre linéaire
  - Mathématiques
  - Vecteurs
objectives:
  - Se représenter les vecteurs et les combinaisons linéaires, et calculer avec eux
  - Lire une matrice comme une fonction qui déplace l’espace
  - Résoudre des systèmes d’équations linéaires par élimination
  - Trouver les valeurs propres et les vecteurs propres d’une matrice 2 × 2
prerequisites:
  - L’algèbre du lycée
  - Le sinus et le cosinus
---

# Algèbre linéaire

L’algèbre linéaire est l’étude de tout ce que l’on peut additionner et multiplier par un nombre. Cela couvre plus de choses qu’il n’y paraît : les forces, les images, le son, les probabilités et l’intérieur de chaque réseau de neurones.

Toute la matière repose sur une définition. Une fonction $T$ est **linéaire** quand elle respecte les deux opérations :

$$
T(\mathbf{u} + \mathbf{v}) = T(\mathbf{u}) + T(\mathbf{v})
\qquad
T(c\,\mathbf{v}) = c\,T(\mathbf{v})
$$

## Comment utiliser ce cours

Prenez un crayon. Chaque leçon contient un exemple détaillé, et la [feuille d’exercices](linear-algebra-exercises.pdf) propose dix problèmes avec des solutions complètes. Recopier une solution apprend peu de choses. Rester bloqué, puis la lire, en apprend beaucoup.

## Notations

| Symbole | Signification |
| --- | --- |
| $\mathbf{v}$ | Un vecteur, écrit en colonne |
| $A$ | Une matrice |
| $A^{\mathsf T}$ | La transposée : les lignes deviennent les colonnes |
| $I$ | La matrice identité |
| $\lVert \mathbf{v} \rVert$ | La norme (longueur) d’un vecteur |
