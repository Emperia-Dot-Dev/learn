---
title: Further reading
---

# Further reading

## Official documentation

- [Prometheus overview](https://prometheus.io/docs/introduction/overview/): the concepts and the parts of the Prometheus ecosystem.
- [Querying basics](https://prometheus.io/docs/prometheus/latest/querying/basics/): the PromQL reference, with every function and operator.
- [Prometheus configuration](https://prometheus.io/docs/prometheus/latest/configuration/configuration/): every key of `prometheus.yml`, including service discovery for clouds and Kubernetes.
- [Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) and the [Alertmanager configuration](https://prometheus.io/docs/alerting/latest/configuration/): routes, receivers, silences and inhibition.
- [Grafana provisioning](https://grafana.com/docs/grafana/latest/administration/provisioning/): data sources, dashboards and alerting from files.
- [prom-client](https://github.com/siimon/prom-client) and [node_exporter](https://github.com/prometheus/node_exporter): the client library and the exporter used in this course.

## Good practice

- [Metric and label naming](https://prometheus.io/docs/practices/naming/): the conventions for names, units and labels.
- [Histograms and summaries](https://prometheus.io/docs/practices/histograms/): how to choose buckets, and when a summary is the better tool.
- [Alerting](https://prometheus.io/docs/practices/alerting/): alert on symptoms that users notice, not on every cause.
- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/): the chapter of Google's SRE book that describes the four golden signals.

## Going further

- [Unit testing for rules](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/): test your alerts with `promtool test rules` before they reach production.
- [Exporters and integrations](https://prometheus.io/docs/instrumenting/exporters/): ready-made exporters for databases, web servers, message queues and more.
- [Grafana dashboards](https://grafana.com/grafana/dashboards/): dashboards shared by the community, to import or to learn from.
- [OpenTelemetry](https://opentelemetry.io/docs/): the open standard for traces, logs and metrics, when metrics alone are not enough.
