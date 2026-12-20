---
translationOf: 02f06d152ab4
title: Parcours du développeur web
description: Un itinéraire de votre première page HTML à une application full-stack déployée, avec ce que vous pouvez laisser de côté pour l’instant.
duration: 6 à 12 mois
tags: Web, HTML, CSS, JavaScript, Carrière
---

# Parcours du développeur web

Personne ne peut tout apprendre, et la plupart des listes aggravent les choses en incluant tout. Celle-ci est courte, et c’est voulu. Suivez-la de haut en bas, et construisez quelque chose à chaque étape.

```mermaid
flowchart TD
    A[1. Pages : HTML et CSS] --> B[2. Comportement : JavaScript]
    B --> C[3. Outils : Git et le terminal]
    C --> D[4. Interfaces : un framework]
    C --> E[5. Serveurs : un langage backend]
    D --> F[6. Données : SQL]
    E --> F
    F --> G[7. Mise en ligne : déploiement et supervision]
```

## 1. Pages

Apprenez d’abord le HTML sémantique, puis la mise en page en CSS. Avec ces bases solides, vous profiterez de tout ce qui vient ensuite.

- [ ] Titres, listes, liens, images, tableaux et formulaires
- [ ] Le modèle de boîte, flexbox et grid
- [ ] Le responsive design sans framework
- [ ] La navigation au clavier et les libellés : l’accessibilité est plus facile à apprendre maintenant qu’à ajouter plus tard

**À construire :** une page sur un sujet qui vous tient à cœur, lisible sur un téléphone.

## 2. Comportement

- [ ] Variables, fonctions, tableaux et objets
- [ ] Les événements et le DOM
- [ ] `fetch`, les promesses et `async`/`await`
- [ ] Lire un message d’erreur et utiliser le débogueur

**À construire :** un petit outil qui utilise une API publique, par exemple une page météo.

## 3. Outils

- [ ] Git : commit, branche, fusion, et comment annuler une erreur
- [ ] GitHub : les pull requests et les relectures
- [ ] Le terminal : se déplacer, lancer des programmes, [les permissions des fichiers](../../DevOps/Linux-Permissions/cheatsheet.md)

**À construire :** rien de nouveau. Publiez les deux premiers projets sur GitHub. Ensuite, [contribuez ici](/contribute) : cela demande exactement ces compétences.

## 4. Interfaces

Choisissez **un seul** framework parmi React, Vue et Svelte, et gardez-le. Les idées se transposent de l’un à l’autre : les composants, l’état, et la synchronisation de l’écran avec vos données.

> [!TIP]
> Savez-vous expliquer ce que le framework fait pour vous ? Si ce n’est pas le cas, passez encore deux semaines avec JavaScript seul. Vous ne le regretterez pas.

## 5. Serveurs

Choisissez **un seul** langage. Avec JavaScript, vous avez un langage de moins à apprendre. Python, Go, PHP, Java et C# sont tous de bons choix, avec beaucoup d’offres d’emploi.

- [ ] Les méthodes HTTP, les en-têtes et les [codes de statut](../../Networking/HTTP-Status-Codes/quiz.md)
- [ ] Une API JSON qui crée, lit, met à jour et supprime
- [ ] Les sessions et le hachage des mots de passe
- [ ] La validation de tout ce qui vient de l’extérieur

**À construire :** le [projet de raccourcisseur de liens](../Build-a-Link-Shortener/project.md).

## 6. Données

- [ ] Tables, clés et relations
- [ ] `SELECT`, `JOIN`, `GROUP BY`
- [ ] Les index, et comment savoir si l’un d’eux est utilisé
- [ ] Les transactions

Commencez avec PostgreSQL ou SQLite. Passez à autre chose le jour où vous pouvez nommer le problème que cela résout.

## 7. Mise en ligne

- [ ] Variables d’environnement et secrets
- [ ] [Les conteneurs](../../DevOps/Docker/course.md)
- [ ] Des tests qui s’exécutent à chaque pull request
- [ ] Des logs, et une alerte quand le site est en panne

**À construire :** déployez votre projet, donnez l’adresse à cinq personnes et regardez-les l’utiliser.

## Ce que vous pouvez laisser de côté pour l’instant

Les microservices, Kubernetes, GraphQL et les bibliothèques de gestion d’état résolvent des problèmes que vous n’avez pas encore. Le jour où vous les aurez, vous le saurez.
