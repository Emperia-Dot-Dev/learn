---
translationOf: 9fbe385bacd2
title: Para seguir leyendo
---

# Para seguir leyendo

## Documentación oficial

- [Visión general de Prometheus](https://prometheus.io/docs/introduction/overview/): los conceptos y las piezas del ecosistema de Prometheus.
- [Conceptos básicos de las consultas](https://prometheus.io/docs/prometheus/latest/querying/basics/): la referencia de PromQL, con todas las funciones y todos los operadores.
- [Configuración de Prometheus](https://prometheus.io/docs/prometheus/latest/configuration/configuration/): todas las claves de `prometheus.yml`, incluido el descubrimiento de servicios para nubes y Kubernetes.
- [Reglas de alerta](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) y la [configuración de Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/): rutas, receptores, silencios e inhibición.
- [Aprovisionamiento de Grafana](https://grafana.com/docs/grafana/latest/administration/provisioning/): fuentes de datos, dashboards y alertas a partir de archivos.
- [prom-client](https://github.com/siimon/prom-client) y [node_exporter](https://github.com/prometheus/node_exporter): la biblioteca cliente y el exporter que usa este curso.

## Buenas prácticas

- [Nombres de métricas y etiquetas](https://prometheus.io/docs/practices/naming/): las convenciones para nombres, unidades y etiquetas.
- [Histogramas y summaries](https://prometheus.io/docs/practices/histograms/): cómo elegir los buckets, y cuándo un summary es la mejor herramienta.
- [Alertas](https://prometheus.io/docs/practices/alerting/): alerta por los síntomas que notan los usuarios, no por cada causa.
- [Supervisión de sistemas distribuidos](https://sre.google/sre-book/monitoring-distributed-systems/): el capítulo del libro de SRE de Google que describe las cuatro señales de oro.

## Para ir más lejos

- [Pruebas unitarias de las reglas](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/): prueba tus alertas con `promtool test rules` antes de que lleguen a producción.
- [Exporters e integraciones](https://prometheus.io/docs/instrumenting/exporters/): exporters listos para usar con bases de datos, servidores web, colas de mensajes y más.
- [Dashboards de Grafana](https://grafana.com/grafana/dashboards/): dashboards compartidos por la comunidad, para importarlos o para aprender de ellos.
- [OpenTelemetry](https://opentelemetry.io/docs/): el estándar abierto para trazas, logs y métricas, cuando las métricas por sí solas no bastan.
