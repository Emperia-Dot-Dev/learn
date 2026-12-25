---
translationOf: c107300136e7
title: Interroger avec PromQL
description: Sélectionnez des séries, transformez des compteurs en taux, additionnez-les, et estimez des percentiles à partir d’un histogramme.
---

# Interroger avec PromQL

PromQL est le langage avec lequel vous posez des questions à Prometheus. Les règles d’alerte et les panneaux de Grafana sont eux aussi des requêtes PromQL, donc tout ce que contient cette leçon revient dans les deux suivantes. Tapez les requêtes sur <http://localhost:9090/query> : l’onglet **Table** affiche les valeurs à cet instant, et l’onglet **Graph** les affiche dans le temps. Laissez tourner la boucle de requêtes de la leçon précédente.

## Connaître le type de sa métrique

Le type d’une métrique détermine les questions qui ont un sens. Trois types comptent au quotidien. Un quatrième, le summary, calcule les percentiles à l’intérieur du programme, mais les summaries de plusieurs instances ne peuvent pas être combinés : les histogrammes sont donc généralement un meilleur choix.

| Type | Ce que c’est | À interroger avec |
| --- | --- | --- |
| Compteur | Un nombre qui ne fait qu’augmenter, et repart de 0 après un redémarrage | `rate()` et `increase()` |
| Jauge | Une valeur qui monte et qui descend | La valeur elle-même, ou `avg_over_time()` et `max_over_time()` |
| Histogramme | Un compteur par bucket d’observations | `histogram_quantile()` |

## Sélectionner des séries

```text
http_requests_total{code="500"}
```

```text
http_requests_total{code="500", env="dev", instance="app:8080", job="app"}    120
```

Un nom de métrique seul renvoie toutes les séries qui portent ce nom, et les accolades les filtrent par label. `=` et `!=` comparent à l’identique, `=~` et `!~` avec une expression régulière : `{code=~"5.."}` correspond à tous les codes 5xx. Le résultat est un **vecteur instantané** (*instant vector*), une valeur par série au moment de la requête.

## Les vecteurs d’intervalle

Ajoutez une durée entre crochets, `http_requests_total[1m]`, et vous obtenez à la place tous les échantillons de la dernière minute pour chaque série. Avec une collecte toutes les 15 secondes, cela fait quatre échantillons, par exemple 967, 1017, 1072 et 1118 requêtes. Un graphique ne peut pas dessiner cela, mais des fonctions peuvent en tirer un seul chiffre utile par série.

## Des taux pour les compteurs

```text
rate(http_requests_total[5m])
```

```text
{code="200", env="dev", instance="app:8080", job="app"}    3.47
{code="500", env="dev", instance="app:8080", job="app"}    0.34
```

`rate()` est l’augmentation moyenne par seconde sur l’intervalle : ici, environ 3,5 requêtes réussies et 0,34 échec par seconde. Quand un compteur baisse, `rate()` le considère comme un redémarrage et continue de compter à partir de 0, donc les redémarrages ne faussent pas le résultat. `increase(http_requests_total[1h])` donne plutôt l’augmentation totale sur l’heure.

Prenez un intervalle d’au moins quatre fois l’intervalle de collecte. `rate()` a besoin de deux échantillons, et `rate(http_requests_total[15s])` n’en a généralement qu’un : la requête ne renvoie donc rien. `[5m]` est un choix courant : assez long pour être lisse, assez court pour réagir.

## Les jauges telles quelles

Une jauge a déjà un sens à elle seule : `node_memory_MemAvailable_bytes`, c’est la mémoire libre en ce moment. Pour regarder en arrière dans le temps, utilisez `avg_over_time(node_memory_MemAvailable_bytes[5m])` ou `min_over_time(node_memory_MemAvailable_bytes[1h])`.

N’utilisez pas `rate()` sur une jauge. Chaque baisse ressemble pour lui à un redémarrage, et le résultat est un grand nombre qui ne veut rien dire. Prometheus ajoute une remarque au résultat : la métrique « n’est peut-être pas un compteur » (*might not be a counter*).

## Additionner des séries

```text
sum by (code) (rate(http_requests_total[5m]))
```

`sum` additionne des séries. Seul, il renvoie une série sans labels ; `by (code)` garde une somme par code de statut, et `without (code)` garde tous les labels sauf `code`. `avg`, `min`, `max` et `count` fonctionnent de la même façon. Avec eux, vous pouvez calculer la proportion d’erreurs :

```text
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
```

La réponse est d’environ 0,1, parce qu’une requête sur dix échoue. Notez l’ordre : **d’abord le taux, ensuite la somme**. `rate()` doit voir chaque compteur séparément pour remarquer les redémarrages, et `rate(sum(http_requests_total)[5m])` n’est même pas du PromQL valide.

## Des percentiles à partir d’un histogramme

Voici les buckets de l’histogramme de l’application :

```bash
curl --silent http://localhost:8080/metrics | grep http_request_duration_seconds_bucket
```

```text
http_request_duration_seconds_bucket{le="0.05"} 116
http_request_duration_seconds_bucket{le="0.1"} 232
http_request_duration_seconds_bucket{le="0.25"} 659
http_request_duration_seconds_bucket{le="0.5"} 1289
http_request_duration_seconds_bucket{le="1"} 1289
http_request_duration_seconds_bucket{le="+Inf"} 1289
```

Chaque bucket compte les requêtes qui ont pris au plus `le` secondes (*less than or equal*, inférieur ou égal), donc chaque bucket inclut les plus petits. 659 des 1 289 requêtes ont pris un quart de seconde ou moins, et toutes une demi-seconde ou moins. Pour estimer le 95e percentile, la durée en dessous de laquelle restent 95 % des requêtes, prenez le taux de chaque bucket, additionnez-les par `le`, et laissez `histogram_quantile()` lire le résultat :

```text
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

La réponse est d’environ 0,47 seconde. `le` doit survivre au `sum`, parce que la fonction a besoin des limites des buckets. L’estimation suppose que les requêtes sont réparties uniformément à l’intérieur d’un bucket : elle n’est donc pas plus précise que vos buckets. La moyenne, `rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])`, est ici d’environ 0,25 seconde. Les moyennes cachent les requêtes lentes, et c’est pour cela qu’on surveille généralement la latence sous forme de percentile.

## Les erreurs courantes

| Erreur | Ce que vous voyez | Solution |
| --- | --- | --- |
| Un intervalle plus court que deux collectes | Un résultat vide | Prendre au moins quatre fois l’intervalle de collecte |
| `sum` sans `le` avant `histogram_quantile()` | Un résultat vide, et un avertissement à propos de `le` | `sum by (le)` |
| `rate()` sur une jauge | De grands nombres qui ne veulent rien dire | `avg_over_time()` et ses semblables |
| `sum` avant `rate()` | Une erreur de syntaxe | D’abord le taux, ensuite la somme |

## À vous de jouer

1. Dans l’onglet Graph, comparez `sum(rate(http_requests_total[1m]))` avec la même requête sur `[5m]`. Arrêtez la boucle de requêtes pendant deux minutes. Quelle courbe réagit la première, et laquelle est la plus lisse ?
2. `node_cpu_seconds_total` compte les secondes que chaque CPU a passées dans chaque mode, comme `idle`. Écrivez une requête pour la part du temps CPU utilisée.
3. Estimez la latence médiane, le 50e percentile, et comparez-la avec la moyenne.

<details>
<summary>Une solution pour la tâche 2</summary>

```text
1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m]))
```

</details>

Ensuite : [transformer des requêtes en alertes](04-alerts.md).
