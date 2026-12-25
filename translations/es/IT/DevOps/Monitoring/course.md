---
translationOf: 37977921e788
title: Supervisión con Prometheus y Grafana
description: Mide lo que hacen tus aplicaciones y servidores, míralo en un dashboard y recibe una alerta antes de que tus usuarios noten un problema.
duration: 4 horas
tags:
  - Prometheus
  - Grafana
  - Supervisión
  - DevOps
objectives:
  - Explicar cómo recopila métricas Prometheus, y qué te dicen las métricas que no te dicen los logs
  - Añadir contadores e histogramas a una aplicación, y evitar las etiquetas que multiplican sin límite el número de series
  - Escribir consultas PromQL para tasas de solicitudes, proporciones de errores y percentiles
  - Configurar reglas de alerta, Alertmanager y un dashboard de Grafana, todo guardado en archivos
prerequisites:
  - El curso Fundamentos de Docker, o experiencia con Docker Compose
  - Docker Desktop, o Docker Engine en Linux
  - Manejo básico de una terminal
---

# Supervisión con Prometheus y Grafana

Tu aplicación está en marcha. ¿Está sana? ¿Cuántas solicitudes responde por segundo, cuántas fallan y cuánto tardan las lentas? Si la única forma de saberlo es el mensaje de un usuario descontento, todavía no la estás supervisando.

**Prometheus** responde a estas preguntas con números. Cada pocos segundos recopila mediciones de tus programas y servidores, y las guarda como series temporales. Puedes consultarlas, dibujarlas en **Grafana** y escribir reglas que te avisen cuando algo va mal.

## Cómo funciona este curso

Lee las lecciones en orden. Todas construyen un mismo proyecto pequeño, una carpeta con un archivo de Docker Compose que pasa de un contenedor a cinco. Cada paso es algo que escribes en tu propia terminal, así que no necesitas un servidor ni una cuenta en la nube.

| Parte | Qué harás |
| --- | --- |
| [Por qué supervisar](modules/01-why-monitor.md) | Ejecutar Prometheus y un exporter, y leer tus primeras métricas |
| [Instrumentar una aplicación](modules/02-instrumenting-an-application.md) | Añadir contadores y un histograma a una pequeña aplicación de Node.js |
| [Consultas con PromQL](modules/03-querying-with-promql.md) | Convertir contadores en bruto en tasas, proporciones y percentiles |
| [Alertas](modules/04-alerts.md) | Escribir reglas de alerta y dirigir las notificaciones con Alertmanager |
| [Dashboards con Grafana](modules/05-dashboards-with-grafana.md) | Aprovisionar una fuente de datos y un dashboard a partir de archivos |

La aplicación de demostración viene del mismo mundo que [Fundamentos de Docker](../Docker/course.md): unas pocas líneas de Node.js en un contenedor. Haz antes ese curso si los archivos de Compose son nuevos para ti. No necesitas saber JavaScript para seguir el curso.

## La visión general

Prometheus *tira* de los datos: visita cada **target** según un calendario y lee de él una página de números. Todo lo demás se construye alrededor de eso:

```mermaid
flowchart LR
    Prom[Prometheus] -- recopila /metrics --> App[Tu aplicación]
    Prom -- recopila /metrics --> Node[node_exporter]
    Prom -- alertas disparadas --> AM[Alertmanager]
    AM -- notificaciones --> People[Chat, correo, buscapersonas]
    Grafana -- consultas PromQL --> Prom
```

- Tu **aplicación** y los **exporters** publican sus números actuales en una página HTTP, normalmente `/metrics`.
- **Prometheus** recopila esas páginas, guarda las muestras, responde a las consultas y evalúa las reglas de alerta.
- **Alertmanager** recibe las alertas, las agrupa y decide a quién se avisa, y cómo.
- **Grafana** hace preguntas a Prometheus en su lenguaje de consulta, PromQL, y dibuja las respuestas.

> [!NOTE]
> El curso usa Prometheus 3.17, node_exporter 1.13, Alertmanager 0.35, Grafana 13.4 y prom-client 15.1. Las ideas llevan años sin cambiar, así que las versiones más recientes deberían funcionar igual.
