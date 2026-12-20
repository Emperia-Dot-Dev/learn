---
translationOf: 0bae0c6eeca9
title: Les bases de Docker
description: Empaquetez une application avec tout ce dont elle a besoin, et lancez-la de la même façon sur n’importe quelle machine.
duration: 3 heures
tags:
  - Docker
  - Conteneurs
  - DevOps
objectives:
  - Expliquer ce qu’est un conteneur, et en quoi il diffère d’une machine virtuelle
  - Lancer, inspecter et arrêter des conteneurs en ligne de commande
  - Écrire un Dockerfile qui produit une petite image et tire parti du cache
  - Décrire une application composée de plusieurs conteneurs avec Docker Compose
prerequisites:
  - Savoir utiliser un terminal pour les opérations de base
  - Docker Desktop, ou Docker Engine sous Linux
---

# Les bases de Docker

« Ça marche sur ma machine » fait sourire, parce que tout le monde l’a vécu. Le code est le même, mais pas la version du langage, les bibliothèques système ou une variable d’environnement.

Docker résout ce problème en livrant le code *avec* son environnement. Vous construisez une **image** une seule fois, et chaque machine qui l’exécute reçoit les mêmes fichiers, les mêmes versions et la même commande de démarrage.

## Comment suivre ce cours

La première fois, lisez les leçons dans l’ordre. Chacune est courte et se termine par quelque chose à essayer dans votre propre terminal. On apprend bien plus en tapant les commandes qu’en les lisant.

| Partie | Ce que vous allez faire |
| --- | --- |
| [Introduction](modules/01-introduction.md) | Lancer votre premier conteneur et comprendre ce qui s’est passé |
| [Images et conteneurs](modules/02-images-and-containers.md) | Gérer le cycle de vie des conteneurs et conserver leurs données |
| [Écrire un Dockerfile](modules/03-writing-a-dockerfile.md) | Empaqueter votre propre application |
| [Docker Compose](modules/04-docker-compose.md) | Faire tourner plusieurs conteneurs comme une seule application |

Gardez la [référence des commandes](docker-command-reference.pdf) ouverte à côté de votre terminal. Elle tient sur une page.

## Vue d’ensemble

Vous tapez des commandes dans le **client** Docker. Il les envoie au **démon** Docker, un programme en arrière-plan qui fait le travail : construire les images, les télécharger depuis un **registre** et démarrer les conteneurs.

![Le client Docker envoie des commandes au démon Docker sur l’hôte. Le démon récupère des images dans un registre et démarre des conteneurs à partir de celles-ci.](docker-architecture.png)

> [!TIP]
> Vérifiez que Docker est prêt avant de commencer. `docker version` doit afficher à la fois une section *Client* et une section *Server*. Si *Server* est absent, le démon ne tourne pas.
