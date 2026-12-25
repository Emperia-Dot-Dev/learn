---
translationOf: 37977921e788
title: Supervision avec Prometheus et Grafana
description: Mesurez ce que font vos applications et vos serveurs, affichez-le sur un tableau de bord, et recevez une alerte avant que vos utilisateurs remarquent un problème.
duration: 4 heures
tags:
  - Prometheus
  - Grafana
  - Supervision
  - DevOps
objectives:
  - Expliquer comment Prometheus collecte les métriques, et ce que les métriques vous apprennent que les logs ne disent pas
  - Ajouter des compteurs et des histogrammes à une application, et éviter les labels qui explosent
  - Écrire des requêtes PromQL pour les taux de requêtes, les proportions d’erreurs et les percentiles
  - Mettre en place des règles d’alerte, Alertmanager et un tableau de bord Grafana, tous conservés dans des fichiers
prerequisites:
  - Le cours Les bases de Docker, ou une expérience de Docker Compose
  - Docker Desktop, ou Docker Engine sous Linux
  - Savoir utiliser un terminal pour les opérations de base
---

# Supervision avec Prometheus et Grafana

Votre application tourne. Est-elle en bonne santé ? À combien de requêtes répond-elle par seconde, combien d’entre elles échouent, et combien de temps prennent les plus lentes ? Si le seul moyen de le savoir est le message d’une personne mécontente, vous ne la supervisez pas encore.

**Prometheus** répond à ces questions avec des chiffres. Toutes les quelques secondes, il collecte des mesures auprès de vos programmes et de vos serveurs, et les conserve sous forme de séries temporelles. Vous pouvez les interroger, les représenter dans **Grafana**, et écrire des règles qui vous préviennent quand quelque chose ne va pas.

## Comment suivre ce cours

Lisez les leçons dans l’ordre. Elles construisent toutes un même petit projet, un dossier contenant un fichier Docker Compose qui passe d’un conteneur à cinq. Chaque étape est une commande à taper dans votre propre terminal : vous n’avez donc besoin ni d’un serveur ni d’un compte chez un fournisseur de cloud.

| Partie | Ce que vous allez faire |
| --- | --- |
| [Pourquoi superviser](modules/01-why-monitor.md) | Lancer Prometheus et un exporter, et lire vos premières métriques |
| [Instrumenter une application](modules/02-instrumenting-an-application.md) | Ajouter des compteurs et un histogramme à une petite application Node.js |
| [Interroger avec PromQL](modules/03-querying-with-promql.md) | Transformer des compteurs bruts en taux, en ratios et en percentiles |
| [Les alertes](modules/04-alerts.md) | Écrire des règles d’alerte, et acheminer les notifications avec Alertmanager |
| [Des tableaux de bord avec Grafana](modules/05-dashboards-with-grafana.md) | Provisionner une source de données et un tableau de bord à partir de fichiers |

L’application de démonstration vient du même univers que [Les bases de Docker](../Docker/course.md) : quelques lignes de Node.js dans un conteneur. Suivez d’abord ce cours si les fichiers Compose sont nouveaux pour vous. Vous n’avez pas besoin de connaître JavaScript pour suivre.

## Vue d’ensemble

Prometheus *tire* les données : il visite chaque **cible** à intervalles réguliers et y lit une page de chiffres. Tout le reste est construit autour de ce principe :

```mermaid
flowchart LR
    Prom[Prometheus] -- collecte /metrics --> App[Votre application]
    Prom -- collecte /metrics --> Node[node_exporter]
    Prom -- alertes déclenchées --> AM[Alertmanager]
    AM -- notifications --> People[Messagerie, e-mail, pager]
    Grafana -- requêtes PromQL --> Prom
```

- Votre **application** et les **exporters** publient leurs chiffres actuels sur une page HTTP, généralement `/metrics`.
- **Prometheus** collecte ces pages, enregistre les échantillons, répond aux requêtes et évalue les règles d’alerte.
- **Alertmanager** reçoit les alertes, les regroupe et décide qui est prévenu, et comment.
- **Grafana** pose des questions à Prometheus dans son langage de requête, PromQL, et dessine les réponses.

> [!NOTE]
> Le cours utilise Prometheus 3.17, node_exporter 1.13, Alertmanager 0.35, Grafana 13.4 et prom-client 15.1. Les idées sont stables depuis des années, donc les versions plus récentes devraient fonctionner de la même façon.
