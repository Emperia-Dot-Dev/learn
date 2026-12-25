---
translationOf: ea6cb69b2491
title: Les bases de Kubernetes
description: Faites tourner des conteneurs sur un cluster qui les maintient en marche, ajuste leur nombre et les met à jour sans interruption de service.
duration: 4 heures
tags:
  - Kubernetes
  - Conteneurs
  - DevOps
objectives:
  - Expliquer ce qu’un cluster fait pour vous, et à quoi servent le plan de contrôle et les nœuds
  - Faire tourner une application avec un Deployment, puis changer son nombre de copies, la mettre à jour et revenir en arrière
  - Relier les Pods entre eux et à votre machine avec des Services
  - Configurer une application avec des ConfigMaps, des Secrets, des vérifications de santé et des limites de ressources
prerequisites:
  - Le cours Les bases de Docker, ou une expérience des conteneurs
  - Docker Desktop, ou Docker Engine sous Linux
  - Savoir utiliser un terminal pour les opérations de base
---

# Les bases de Kubernetes

Avec Docker, il est facile de faire tourner un conteneur sur une machine. Faire tourner une application pour de vrai demande davantage : plusieurs copies, pour qu’un plantage ne la fasse pas tomber ; des mises à jour sans interruption de service ; et quelqu’un qui relance le processus quand il meurt au milieu de la nuit.

Kubernetes est ce quelqu’un. Vous décrivez le résultat que vous voulez, par exemple « trois copies de cette image, joignables sous le nom `web` », et il travaille sans relâche pour que le cluster corresponde à cette description, qu’il compte une machine ou des centaines.

## Comment suivre ce cours

Chaque leçon s’appuie sur la précédente : lisez-les dans l’ordre. À partir de la deuxième, elles utilisent toutes la même petite application web, et chaque étape est une commande à taper dans votre propre terminal. Vous n’avez pas besoin d’un compte chez un fournisseur de cloud : la première leçon démarre un cluster sur votre machine, à l’intérieur de Docker. Si les images, les conteneurs et les ports sont nouveaux pour vous, suivez d’abord [Les bases de Docker](../Docker/course.md).

| Partie | Ce que vous allez faire |
| --- | --- |
| [Pourquoi Kubernetes](modules/01-why-kubernetes.md) | Démarrer un cluster local et lancer votre premier Pod |
| [Les Deployments](modules/02-deployments.md) | Garder plusieurs copies en marche, changer leur nombre, les mettre à jour et revenir en arrière |
| [Services et réseau](modules/03-services-and-networking.md) | Donner aux Pods un nom stable, et les joindre depuis votre machine |
| [Configuration et Secrets](modules/04-configuration-and-secrets.md) | Transmettre des réglages et des mots de passe aux conteneurs sans reconstruire l’image |
| [Santé, ressources et namespaces](modules/05-health-resources-and-namespaces.md) | Laisser le cluster détecter les pannes, partager sa capacité et séparer les applications |

Un court quiz suit la deuxième leçon, et un quiz final clôt le cours.

> [!NOTE]
> Les exemples ont été testés avec Kubernetes 1.37 sur kind 0.33, et avec kubectl 1.37 et 1.38. Les versions suivantes se comportent de la même façon, même si certaines sorties peuvent être un peu différentes.

## Vue d’ensemble

Un **cluster** Kubernetes est un groupe de machines, appelées **nœuds**, dirigé par un **plan de contrôle**. Vous ne vous connectez jamais à un nœud pour démarrer un conteneur. Vous envoyez une description de ce que vous voulez au **serveur d’API** du plan de contrôle, avec la commande `kubectl`, et le cluster s’occupe du reste.

```mermaid
flowchart LR
    You["Vous, avec kubectl"] --> API
    subgraph CP["Plan de contrôle"]
        API["Serveur d’API"] <--> Store[("etcd")]
        Scheduler --> API
        Controllers["Contrôleurs"] --> API
    end
    subgraph N1["Nœud"]
        K1["kubelet"] --> P1["Pods"]
    end
    subgraph N2["Nœud"]
        K2["kubelet"] --> P2["Pods"]
    end
    API <--> K1
    API <--> K2
```

Le serveur d’API enregistre votre description dans **etcd**, une petite base de données. Le **scheduler** choisit un nœud pour chaque nouveau Pod. Sur ce nœud, le **kubelet** fait démarrer les conteneurs et rend compte de leur état. Les **contrôleurs** surveillent en permanence, et dès que ce qui tourne diffère de ce que vous avez demandé, ils corrigent l’écart.

Cette boucle, comparer puis corriger, est l’idée sur laquelle repose tout le reste du cours.
