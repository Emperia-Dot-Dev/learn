---
translationOf: 9fbe385bacd2
title: Pour aller plus loin
---

# Pour aller plus loin

## Documentation officielle

- [Présentation de Prometheus](https://prometheus.io/docs/introduction/overview/) : les concepts et les composants de l’écosystème Prometheus.
- [Les bases des requêtes](https://prometheus.io/docs/prometheus/latest/querying/basics/) : la référence de PromQL, avec toutes les fonctions et tous les opérateurs.
- [Configuration de Prometheus](https://prometheus.io/docs/prometheus/latest/configuration/configuration/) : toutes les clés de `prometheus.yml`, y compris la découverte de services pour les clouds et Kubernetes.
- [Les règles d’alerte](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) et la [configuration d’Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/) : routes, receivers, mises en sourdine et inhibition.
- [Le provisionnement de Grafana](https://grafana.com/docs/grafana/latest/administration/provisioning/) : sources de données, tableaux de bord et alertes à partir de fichiers.
- [prom-client](https://github.com/siimon/prom-client) et [node_exporter](https://github.com/prometheus/node_exporter) : la bibliothèque cliente et l’exporter utilisés dans ce cours.

## Bonnes pratiques

- [Nommer les métriques et les labels](https://prometheus.io/docs/practices/naming/) : les conventions pour les noms, les unités et les labels.
- [Histogrammes et summaries](https://prometheus.io/docs/practices/histograms/) : comment choisir les buckets, et quand un summary est le meilleur outil.
- [Les alertes](https://prometheus.io/docs/practices/alerting/) : alerter sur les symptômes que remarquent les utilisateurs, pas sur chaque cause.
- [Superviser des systèmes distribués](https://sre.google/sre-book/monitoring-distributed-systems/) : le chapitre du livre SRE de Google qui décrit les quatre signaux clés.

## Approfondir

- [Tests unitaires des règles](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/) : testez vos alertes avec `promtool test rules` avant qu’elles arrivent en production.
- [Exporters et intégrations](https://prometheus.io/docs/instrumenting/exporters/) : des exporters prêts à l’emploi pour les bases de données, les serveurs web, les files de messages et bien d’autres.
- [Tableaux de bord Grafana](https://grafana.com/grafana/dashboards/) : des tableaux de bord partagés par la communauté, à importer ou dont s’inspirer.
- [OpenTelemetry](https://opentelemetry.io/docs/) : le standard ouvert pour les traces, les logs et les métriques, quand les métriques seules ne suffisent pas.
