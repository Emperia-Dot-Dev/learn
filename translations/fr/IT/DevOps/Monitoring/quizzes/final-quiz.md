---
translationOf: 2f34a21d86c8
title: Quiz final
description: PromQL, alertes, Alertmanager et Grafana. Terminez d’abord les leçons.
---

## Taux et jauges

Prometheus collecte toutes les 15 secondes. Lesquelles de ces requêtes donnent un résultat qui a un sens ?

- [x] `rate(http_requests_total[5m])`
- [x] `max_over_time(node_memory_MemAvailable_bytes[1h])`
- [ ] `rate(node_memory_MemAvailable_bytes[5m])`
- [ ] `rate(http_requests_total[15s])`

Explanation: `rate()` est fait pour les compteurs. Sur une jauge comme la mémoire libre, chaque baisse ressemble à un redémarrage, et le résultat ne veut rien dire. Les jauges se lisent telles quelles, ou avec les fonctions `_over_time`. Un intervalle de 15 secondes ne contient généralement qu’un seul échantillon, et `rate()` en demande au moins deux : prenez donc un intervalle d’au moins quatre intervalles de collecte.

## D’abord le taux, ensuite la somme

Quelle requête donne le nombre total de requêtes par seconde, toutes séries confondues ?

- [ ] D’abord la somme, ensuite le taux

  ```text
  rate(sum(http_requests_total)[5m])
  ```

- [x] D’abord le taux, ensuite la somme

  ```text
  sum(rate(http_requests_total[5m]))
  ```

Explanation: `rate()` doit voir chaque compteur séparément, pour remarquer quand l’un d’eux repart de 0. La première requête n’est même pas du PromQL valide : un intervalle entre crochets ne peut suivre qu’un simple sélecteur.

## Un percentile vide

Cette requête ne renvoie rien, avec un avertissement. Pourquoi ?

```text
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])))
```

- [ ] L’histogramme a trop peu de buckets
- [x] `sum` a retiré le label `le`, dont la fonction a besoin
- [ ] `histogram_quantile()` ne fonctionne que sur des jauges

Explanation: `histogram_quantile()` lit les limites des buckets dans le label `le`. Un simple `sum` jette tous les labels, donc écrivez `sum by (le)`. Moins de buckets rendraient l’estimation moins précise, mais la requête renverrait quand même un résultat.

## Les alertes en attente

Une règle d’alerte a `for: 5m`. Son expression est vraie pendant trois minutes, fausse lors d’une évaluation, puis de nouveau vraie. Que se passe-t-il ?

- [ ] L’alerte se déclenche une fois que l’expression a été vraie pendant cinq minutes au total
- [x] L’alerte redevient inactive, et les cinq minutes recommencent
- [ ] L’alerte se déclenche tout de suite, parce qu’elle était déjà en attente

Explanation: `for` exige que la condition soit remplie à chaque évaluation pendant toute la durée. Une seule évaluation sans résultat ramène l’alerte à l’état inactif. C’est exactement ce qui empêche les petits incidents passagers de réveiller qui que ce soit.

## Prometheus et Alertmanager

Lesquelles de ces tâches Alertmanager accomplit-il ?

- [x] Réunir les alertes de même nom dans une seule notification
- [x] Envoyer des notifications vers Slack, par e-mail ou vers un pager
- [ ] Évaluer les règles d’alerte
- [ ] Collecter les cibles

Explanation: Prometheus collecte les cibles, évalue les règles et envoie les alertes qu’il trouve. Alertmanager ne voit jamais une seule métrique : il regroupe, met en sourdine et achemine les alertes qu’il reçoit, et envoie les notifications.

## La source de données de Grafana

Grafana et Prometheus tournent dans le même fichier Compose, et la source de données utilise `access: proxy`. Quelle URL fonctionne ?

- [ ] `http://localhost:9090`
- [x] `http://prometheus:9090`
- [ ] `http://127.0.0.1:9090`

Explanation: Avec `access: proxy`, c’est le serveur Grafana qui envoie les requêtes, depuis son propre conteneur. Là, `localhost` et `127.0.0.1` désignent Grafana lui-même. Le nom du service permet de joindre Prometheus par le réseau de Compose.
