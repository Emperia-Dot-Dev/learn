---
translationOf: 2f34a21d86c8
title: Cuestionario final
description: PromQL, alertas, Alertmanager y Grafana. Termina antes las lecciones.
---

## Tasas y gauges

Prometheus recopila cada 15 segundos. ¿Cuáles de estas consultas dan un resultado con sentido?

- [x] `rate(http_requests_total[5m])`
- [x] `max_over_time(node_memory_MemAvailable_bytes[1h])`
- [ ] `rate(node_memory_MemAvailable_bytes[5m])`
- [ ] `rate(http_requests_total[15s])`

Explanation: `rate()` es para los contadores. En un gauge como la memoria libre, cada bajada parece un reinicio y el resultado no significa nada. Los gauges se leen tal cual, o con las funciones `_over_time`. Un rango de 15 segundos suele contener una sola muestra, y `rate()` necesita al menos dos, así que usa un rango de al menos cuatro intervalos de recopilación.

## Primero la tasa, después la suma

¿Qué consulta da el número total de solicitudes por segundo, sumando todas las series?

- [ ] Primero la suma, después la tasa

  ```text
  rate(sum(http_requests_total)[5m])
  ```

- [x] Primero la tasa, después la suma

  ```text
  sum(rate(http_requests_total[5m]))
  ```

Explanation: `rate()` tiene que ver cada contador por separado, para darse cuenta de cuándo uno de ellos vuelve a empezar en 0. La primera consulta ni siquiera es PromQL válido: un rango entre corchetes solo puede ir detrás de un selector simple.

## Un percentil vacío

Esta consulta no devuelve nada y muestra una advertencia. ¿Por qué?

```text
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])))
```

- [ ] El histograma tiene demasiado pocos buckets
- [x] `sum` ha eliminado la etiqueta `le`, que la función necesita
- [ ] `histogram_quantile()` solo funciona con gauges

Explanation: `histogram_quantile()` lee los límites de los buckets de la etiqueta `le`. Una `sum` simple descarta todas las etiquetas, así que escribe `sum by (le)`. Con menos buckets, la estimación sería menos precisa, pero seguiría devolviendo un resultado.

## Alertas pendientes

Una regla de alerta tiene `for: 5m`. Su expresión es cierta durante tres minutos, falsa en una evaluación y luego cierta otra vez. ¿Qué pasa?

- [ ] La alerta se dispara cuando la expresión ha sido cierta durante cinco minutos en total
- [x] La alerta pasa a inactiva, y los cinco minutos empiezan de nuevo
- [ ] La alerta se dispara de inmediato, porque ya estaba pendiente

Explanation: `for` exige que la condición se cumpla en todas las evaluaciones durante todo el tiempo indicado. Una sola evaluación sin resultado devuelve la alerta a inactiva. Eso es precisamente lo que evita que los altibajos breves despierten a nadie.

## Prometheus y Alertmanager

¿Cuáles de estas cosas hace Alertmanager?

- [x] Reunir en una notificación las alertas con el mismo nombre
- [x] Enviar notificaciones a Slack, por correo o a un buscapersonas
- [ ] Evaluar las reglas de alerta
- [ ] Recopilar las métricas de los targets

Explanation: Prometheus recopila las métricas de los targets, evalúa las reglas y envía las alertas que encuentra. Alertmanager nunca ve una métrica: agrupa, silencia y dirige las alertas que recibe, y envía las notificaciones.

## La fuente de datos de Grafana

Grafana y Prometheus se ejecutan en el mismo archivo de Compose, y la fuente de datos usa `access: proxy`. ¿Qué URL funciona?

- [ ] `http://localhost:9090`
- [x] `http://prometheus:9090`
- [ ] `http://127.0.0.1:9090`

Explanation: Con `access: proxy`, el servidor de Grafana envía las consultas desde su propio contenedor. Allí, `localhost` y `127.0.0.1` son el propio Grafana. El nombre del servicio llega a Prometheus a través de la red de Compose.
