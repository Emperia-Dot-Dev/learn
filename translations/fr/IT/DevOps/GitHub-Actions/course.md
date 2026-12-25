---
translationOf: 9587e9992f0f
title: CI/CD avec GitHub Actions
description: Testez chaque modification automatiquement, et publiez une image Docker de votre application quand les tests passent.
duration: 4 heures
tags:
  - GitHub Actions
  - CI/CD
  - DevOps
objectives:
  - Expliquer ce que sont l’intégration et la livraison continues, et écrire un workflow à partir de zéro
  - Tester chaque push et chaque pull request sur plusieurs versions de Node.js, avec les dépendances en cache
  - Protéger les secrets, limiter ce que le GITHUB_TOKEN peut faire, et reconnaître une injection de script
  - Publier une image Docker sur GitHub Container Registry et la déployer après une approbation
prerequisites:
  - Savoir utiliser Git pour les opérations de base (commit, branche, push) et avoir un compte GitHub
  - Node.js 24 ou plus récent sur votre ordinateur, pour faire tourner le projet d’exemple
  - Le cours Les bases de Docker, ou une expérience équivalente, pour les deux dernières leçons
---

# CI/CD avec GitHub Actions

La plupart des équipes ont déjà fusionné une modification qui a cassé la branche principale. Personne ne l’a fait exprès : quelqu’un a oublié de lancer les tests, ou les a lancés avec une autre version du langage que celle du serveur.

GitHub Actions élimine ces oublis. Vous décrivez les vérifications une seule fois, dans un fichier à côté de votre code, et GitHub les exécute sur une machine propre à chaque push et à chaque pull request. Quand elles passent, le même fichier peut empaqueter votre application et la livrer.

## Comment suivre ce cours

Vous allez construire un seul workflow, morceau par morceau, pour le petit serveur Node.js du cours [Les bases de Docker](../Docker/course.md). À la fin, il vérifie la mise en forme, lance les tests sur deux versions de Node.js, publie une image Docker et déploie une version dès que quelqu’un l’approuve.

Pour suivre, créez un nouveau dépôt **public** sur GitHub. Les runners standard sont gratuits pour les dépôts publics, et toutes les fonctionnalités utilisées ici leur sont accessibles avec l’offre gratuite.

| Partie | Ce que vous allez faire |
| --- | --- |
| [Ce qu’est la CI/CD](modules/01-what-is-ci-cd.md) | Écrire votre premier workflow et lire ses logs |
| [Tester chaque modification](modules/02-testing-every-change.md) | Lancer les tests à chaque push et à chaque pull request, sur plusieurs versions de Node.js |
| [Secrets et sécurité](modules/03-secrets-and-security.md) | Utiliser des secrets, limiter le jeton, et tenir le texte non fiable à l’écart de vos scripts |
| [Publier une image](modules/04-publishing-an-image.md) | Publier une image Docker sur GitHub Container Registry quand les tests passent |
| [Déployer une version](modules/05-deploying-a-release.md) | Conserver les rapports de test, éviter les exécutions qui se chevauchent, et déployer après une approbation |

## Vue d’ensemble

Il se passe quelque chose dans votre dépôt : un push, une pull request, un clic sur un bouton. C’est un **événement**. GitHub cherche dans `.github/workflows/` les **workflows** qui l’attendent, et lance une **exécution** de chacun d’eux. Un workflow est composé de **jobs**, et chaque job exécute ses **étapes** l’une après l’autre sur son propre **runner**, une machine virtuelle qui n’existe que pour ce job.

Voici le workflow que vous aurez à la fin du cours. Chaque case est un job :

```mermaid
flowchart LR
    Event["Push ou pull request"] --> Format["format"]
    Format --> Test24["test (24)"]
    Format --> Test26["test (26)"]
    Test24 --> Image["image : publication sur ghcr.io"]
    Test26 --> Image
    Image --> Approval{"Approuvé ?"}
    Approval -- oui --> Deploy["deploy"]
```

Chaque pull request passe par `format` et par les deux jobs `test`, et le résultat s’affiche dessus sous la forme d’une coche verte ou d’une croix rouge. Seuls les push sur `main` et les tags de version vont jusqu’à la publication d’une image, et seuls les tags de version sont déployés, après qu’une personne les a approuvés.

> [!TIP]
> Les workflows sont écrits en YAML, où une seule erreur d’indentation change le sens. La première leçon montre comment vérifier un fichier sur votre propre machine avant de le pousser.
