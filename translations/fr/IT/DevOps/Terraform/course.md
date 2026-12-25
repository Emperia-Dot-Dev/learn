---
translationOf: aff5eb284798
title: Les bases de Terraform
description: Décrivez votre infrastructure dans du code, examinez chaque modification avant qu’elle ait lieu, et reconstruisez-la de la même façon à chaque fois.
duration: 4 heures
tags:
  - Terraform
  - Infrastructure as code
  - DevOps
objectives:
  - Expliquer ce qu’est l’infrastructure as code, et pourquoi un outil déclaratif peut être relancé sans risque
  - Créer, modifier et détruire de vraies ressources avec init, plan, apply et destroy
  - Lire un plan, et savoir ce qu’est le fichier d’état et comment le protéger
  - Réutiliser du code avec des variables et des modules, et partager l’état en équipe en toute sécurité
prerequisites:
  - Savoir utiliser un terminal pour les opérations de base
  - Le cours Les bases de Docker, ou une expérience équivalente
  - Docker Desktop, ou Docker Engine sous Linux
---

# Les bases de Terraform

La plupart des infrastructures commencent par quelqu’un qui clique dans une console web. Ça marche, jusqu’au jour où il faut la même installation une deuxième fois, ou que quelqu’un demande ce qui a changé mardi dernier. Personne ne se souvient des cases qui ont été cochées.

Terraform vous permet de **mettre par écrit** l’infrastructure que vous voulez, dans de simples fichiers texte. Il vous montre ce qu’il s’apprête à modifier, effectue la modification et se souvient de ce qu’il a créé. Les fichiers vont dans Git comme n’importe quel autre code : chaque modification peut donc être relue, répétée et annulée.

## Comment suivre ce cours

Lisez les leçons dans l’ordre. Chacune s’appuie sur la précédente et se termine par quelque chose à essayer. Vous n’avez pas besoin d’un compte chez un fournisseur de cloud : Terraform va créer de vraies images et de vrais conteneurs dans le Docker de votre machine. Ce que vous apprenez vaut pour n’importe quel cloud, parce que seuls les noms des ressources changent. Si les conteneurs sont nouveaux pour vous, suivez d’abord [Les bases de Docker](../Docker/course.md).

| Partie | Ce que vous allez faire |
| --- | --- |
| [L’infrastructure as code](modules/01-infrastructure-as-code.md) | Installer Terraform et créer vos premières ressources |
| [Ressources, providers et état](modules/02-resources-providers-and-state.md) | Lire un plan, et comprendre ce dont Terraform se souvient |
| [Variables et sorties](modules/03-variables-and-outputs.md) | Donner des entrées à une configuration, et en tenir les mots de passe à l’écart |
| [Plusieurs copies et modules](modules/04-many-copies-and-modules.md) | Empaqueter du code une fois et le réutiliser |
| [Travailler en équipe](modules/05-working-in-a-team.md) | Partager l’état en toute sécurité, et vérifier chaque modification automatiquement |

## Vue d’ensemble

Vous écrivez une **configuration** dans des fichiers `.tf`. Terraform la compare avec son **état**, la trace de ce qu’il a créé la dernière fois, et en déduit un plan. Les **providers** sont des plugins qui transforment le plan en appels à une vraie API : Docker dans ce cours, mais tout aussi bien AWS, Azure, Kubernetes ou GitHub.

```mermaid
flowchart LR
    Code["Fichiers .tf"] --> Terraform
    State[("État")] <--> Terraform
    Terraform --> Provider["Plugin du provider"]
    Provider --> API["API : Docker, AWS, GitHub..."]
```

> [!TIP]
> Vérifiez que Docker est prêt avant de commencer. `docker version` doit afficher à la fois une section *Client* et une section *Server*.
