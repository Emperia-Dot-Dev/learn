---
translationOf: 2e9b4d030511
title: Les bases d’Ansible
description: Décrivez dans de simples fichiers texte comment vos serveurs doivent être configurés, et laissez Ansible amener chaque machine à cet état par SSH.
duration: 4 heures
tags:
  - Ansible
  - Gestion de configuration
  - Automatisation
  - DevOps
objectives:
  - Expliquer ce qu’est la gestion de configuration, et pourquoi Ansible n’a besoin que de SSH et de Python sur un serveur
  - Lancer des commandes ad hoc et écrire des playbooks que l’on peut relancer sans risque, autant de fois que l’on veut
  - Adapter un même playbook à de nombreuses machines avec des variables, des facts, des templates, des conditions et des boucles
  - Organiser un projet en rôles, utiliser des collections, et chiffrer ses secrets avec Ansible Vault
prerequisites:
  - Savoir utiliser un terminal et SSH pour les opérations de base
  - Docker et Docker Compose, pour faire tourner les machines d’entraînement
---

# Les bases d’Ansible

Configurer un serveur à la main, c’est une liste de petites étapes : installer un paquet, modifier un fichier, créer un utilisateur, démarrer un service. Configurer dix serveurs exactement de la même façon, et recommencer un an plus tard quand plus personne ne se souvient des étapes, c’est là que les choses tournent mal.

Ansible remplace ces étapes par des fichiers qui décrivent le résultat que vous voulez. Il se connecte à chaque machine par SSH, compare ce qui s’y trouve avec ce que vous avez décrit, et ne change que ce qui diffère. Les fichiers vont dans Git, à côté de votre code, et ils restent exacts parce que ce sont eux qui configurent les serveurs.

## Comment suivre ce cours

La première fois, lisez les leçons dans l’ordre. Vous allez gérer trois petites machines d’entraînement qui tournent dans Docker sur votre propre ordinateur : vous pouvez donc tout casser sans conséquences. Si Docker est nouveau pour vous, suivez d’abord [Les bases de Docker](../Docker/course.md).

| Partie | Ce que vous allez faire |
| --- | --- |
| [Introduction](modules/01-introduction.md) | Démarrer les machines d’entraînement et lancer vos premières commandes sur toutes à la fois |
| [Les playbooks](modules/02-playbooks.md) | Configurer un serveur web avec un playbook que l’on peut lancer autant de fois que l’on veut |
| [Variables et templates](modules/03-variables-and-templates.md) | Adapter un même playbook à de nombreuses machines |
| [Rôles et collections](modules/04-roles-and-collections.md) | Découper un projet en parties réutilisables, et installer des modules écrits par d’autres |
| [Secrets et organisation d’un projet](modules/05-secrets-and-layout.md) | Chiffrer les mots de passe avec Ansible Vault, et organiser un vrai projet |

Les machines d’entraînement sont décrites dans un seul fichier, [compose.yaml](compose.yaml). La première leçon montre comment les démarrer.

## Vue d’ensemble

Vous travaillez sur le **nœud de contrôle**, la machine où Ansible est installé. Il lit deux types de fichiers : un **inventaire**, qui liste les machines à gérer, et des **playbooks**, qui disent à quoi ces machines doivent ressembler. Il se connecte ensuite à chaque **nœud géré** par SSH et y fait le travail.

```mermaid
flowchart LR
    subgraph control["Nœud de contrôle"]
        inventory["Inventaire : quelles machines"]
        playbook["Playbooks : à quoi elles doivent ressembler"]
    end
    control -- SSH --> web1
    control -- SSH --> web2
    control -- SSH --> db1
```

Rien ne doit être installé à l’avance sur les nœuds gérés, à part un serveur SSH et Python, que la plupart des serveurs Linux ont déjà.

> [!NOTE]
> Toutes les commandes de ce cours ont été testées avec ansible-core 2.22. Avec une autre version, la sortie peut être un peu différente.
