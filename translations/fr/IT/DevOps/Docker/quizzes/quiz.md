---
translationOf: a86b9f4e50a8
title: Vérifiez vos acquis
description: Cinq questions sur les images, les conteneurs et les commandes de tous les jours.
---

## Question 1

Qu’est-ce que Docker ?

- [ ] Un langage de programmation
- [x] Une plateforme de conteneurisation
- [ ] Un système d’exploitation
- [ ] Une base de données

Explanation: Docker construit, distribue et exécute des applications dans des conteneurs.

## Question 2

Quelle commande liste les conteneurs en cours d’exécution ?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker build`
- [ ] `docker pull`

Explanation: `docker ps` n’affiche que les conteneurs en cours d’exécution. Ajoutez `--all` pour inclure ceux qui sont arrêtés.

## Question 3

Vous démarrez un conteneur avec `--publish 8080:80`. Quelle adresse ouvrez-vous dans le navigateur de votre propre machine ?

- [x] `http://localhost:8080`
- [ ] `http://localhost:80`
- [ ] `http://localhost:8080:80`

Explanation: L’ordre est **hôte:conteneur**. Le port 8080 de votre machine est redirigé vers le port 80 à l’intérieur du conteneur.

## Question 4

Un conteneur a écrit des fichiers dans son propre système de fichiers. Vous lancez `docker rm` sur ce conteneur. Que deviennent les fichiers ?

- [ ] Ils sont déplacés dans un volume
- [ ] Ils restent dans l’image
- [x] Ils sont supprimés avec le conteneur

Explanation: La couche accessible en écriture appartient au conteneur. Utilisez un volume pour tout ce qui doit lui survivre.

## Question 5

Lesquelles de ces affirmations sont vraies pour les conteneurs mais **pas** pour les machines virtuelles ?

- [x] Ils partagent le noyau de l’hôte
- [x] Ils démarrent généralement en moins d’une seconde
- [ ] Ils isolent les logiciels de l’hôte
- [ ] Ils démarrent leur propre système d’exploitation

Explanation: Les deux isolent les logiciels. Seuls les conteneurs le font sans démarrer un noyau séparé, et c’est ce qui les rend rapides et légers.
