---
translationOf: 9fbe385bacd2
title: Zum Weiterlesen
---

# Zum Weiterlesen

## Offizielle Dokumentation

- [Überblick über Prometheus](https://prometheus.io/docs/introduction/overview/): die Konzepte und die Teile des Prometheus-Ökosystems.
- [Grundlagen der Abfragen](https://prometheus.io/docs/prometheus/latest/querying/basics/): die PromQL-Referenz mit jeder Funktion und jedem Operator.
- [Konfiguration von Prometheus](https://prometheus.io/docs/prometheus/latest/configuration/configuration/): jeder Schlüssel von `prometheus.yml`, einschließlich Service Discovery für Clouds und Kubernetes.
- [Alert-Regeln](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) und die [Konfiguration von Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/): Routen, Receiver, Silences und Inhibition.
- [Provisioning in Grafana](https://grafana.com/docs/grafana/latest/administration/provisioning/): Datenquellen, Dashboards und Alerting aus Dateien.
- [prom-client](https://github.com/siimon/prom-client) und [node_exporter](https://github.com/prometheus/node_exporter): die Client-Bibliothek und der Exporter aus diesem Kurs.

## Bewährte Vorgehensweisen

- [Namen von Metriken und Labels](https://prometheus.io/docs/practices/naming/): die Konventionen für Namen, Einheiten und Labels.
- [Histogramme und Summarys](https://prometheus.io/docs/practices/histograms/): wie du Buckets wählst und wann eine Summary das bessere Werkzeug ist.
- [Alerting](https://prometheus.io/docs/practices/alerting/): Alerts für Symptome, die Nutzende bemerken, nicht für jede Ursache.
- [Monitoring verteilter Systeme](https://sre.google/sre-book/monitoring-distributed-systems/): das Kapitel aus dem SRE-Buch von Google, das die vier goldenen Signale beschreibt.

## Vertiefung

- [Unit-Tests für Regeln](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/): Teste deine Alerts mit `promtool test rules`, bevor sie in den Produktivbetrieb gelangen.
- [Exporter und Integrationen](https://prometheus.io/docs/instrumenting/exporters/): fertige Exporter für Datenbanken, Webserver, Message Queues und mehr.
- [Grafana-Dashboards](https://grafana.com/grafana/dashboards/): Dashboards, die die Community teilt, zum Importieren oder um daraus zu lernen.
- [OpenTelemetry](https://opentelemetry.io/docs/): der offene Standard für Traces, Logs und Metriken, wenn Metriken allein nicht reichen.
