---
translationOf: c107300136e7
title: Consultas con PromQL
description: Selecciona series, convierte contadores en tasas, súmalas y estima percentiles a partir de un histograma.
---

# Consultas con PromQL

PromQL es el lenguaje con el que haces preguntas a Prometheus. Las reglas de alerta y los paneles de Grafana también son consultas PromQL, así que todo lo de esta lección vuelve a aparecer en las dos siguientes. Escribe las consultas en <http://localhost:9090/query>: la pestaña **Table** muestra los valores en este momento, y la pestaña **Graph** los muestra a lo largo del tiempo. Deja en marcha el bucle de solicitudes de la lección anterior.

## Conoce el tipo de tu métrica

El tipo de una métrica decide qué preguntas tienen sentido. En el trabajo diario importan tres tipos. Un cuarto, el summary, calcula los percentiles dentro del programa, pero los summaries de varias instancias no se pueden combinar, así que los histogramas suelen ser la mejor opción.

| Tipo | Qué es | Se consulta con |
| --- | --- | --- |
| Contador | Un número que solo sube, y que vuelve a empezar en 0 tras un reinicio | `rate()` e `increase()` |
| Gauge | Un valor que sube y baja | El propio valor, o `avg_over_time()` y `max_over_time()` |
| Histograma | Un contador por cada bucket de observaciones | `histogram_quantile()` |

## Selecciona series

```text
http_requests_total{code="500"}
```

```text
http_requests_total{code="500", env="dev", instance="app:8080", job="app"}    120
```

Un nombre de métrica, sin nada más, devuelve todas las series con ese nombre, y las llaves las filtran por etiqueta. `=` y `!=` comparan de forma exacta, y `=~` y `!~`, con una expresión regular: `{code=~"5.."}` coincide con todos los códigos 5xx. El resultado es un **vector instantáneo**, un valor por serie en el momento de la consulta.

## Vectores de rango

Añade una duración entre corchetes, `http_requests_total[1m]`, y obtendrás en su lugar todas las muestras del último minuto de cada serie. Con una recopilación cada 15 segundos son cuatro muestras, por ejemplo 967, 1017, 1072 y 1118 solicitudes. Una gráfica no puede dibujar eso, pero las funciones pueden convertirlo en un número útil por serie.

## Tasas para los contadores

```text
rate(http_requests_total[5m])
```

```text
{code="200", env="dev", instance="app:8080", job="app"}    3.47
{code="500", env="dev", instance="app:8080", job="app"}    0.34
```

`rate()` es el aumento medio por segundo a lo largo del rango: aquí, unas 3,5 solicitudes correctas y 0,34 fallos por segundo. Cuando un contador baja, `rate()` lo interpreta como un reinicio y sigue contando desde 0, así que los reinicios no estropean el resultado. `increase(http_requests_total[1h])` da, en cambio, el aumento total en la hora.

Haz que el rango sea al menos cuatro veces el intervalo de recopilación. `rate()` necesita dos muestras, y `rate(http_requests_total[15s])` suele tener solo una, así que no devuelve nada. `[5m]` es una elección habitual: lo bastante largo para que la línea sea suave, y lo bastante corto para reaccionar.

## Los gauges, tal cual

Un gauge ya significa algo por sí solo: `node_memory_MemAvailable_bytes` es la memoria libre ahora. Para mirar hacia atrás en el tiempo, usa `avg_over_time(node_memory_MemAvailable_bytes[5m])` o `min_over_time(node_memory_MemAvailable_bytes[1h])`.

No uses `rate()` con un gauge. Para esa función, cada bajada parece un reinicio, y el resultado es un número grande y sin sentido. Prometheus añade una nota al resultado: la métrica «might not be a counter».

## Suma series

```text
sum by (code) (rate(http_requests_total[5m]))
```

`sum` suma series. Por sí sola devuelve una serie sin etiquetas; `by (code)` conserva una suma por código de estado, y `without (code)` conserva todas las etiquetas excepto `code`. `avg`, `min`, `max` y `count` funcionan igual. Con ellas puedes calcular la proporción de errores:

```text
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
```

La respuesta es más o menos 0,1, porque una solicitud de cada diez falla. Fíjate en el orden: **primero la tasa, después la suma**. `rate()` tiene que ver cada contador por separado para detectar los reinicios, y `rate(sum(http_requests_total)[5m])` ni siquiera es PromQL válido.

## Percentiles a partir de un histograma

Estos son los buckets del histograma de la aplicación:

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

Cada bucket cuenta las solicitudes que tardaron como mucho `le` segundos («less than or equal», menor o igual), así que cada bucket incluye los más pequeños. 659 de las 1289 solicitudes tardaron un cuarto de segundo o menos, y todas ellas, medio segundo o menos. Para estimar el percentil 95, el tiempo por debajo del cual queda el 95 % de las solicitudes, calcula la tasa de cada bucket, súmalas por `le` y deja que `histogram_quantile()` lea el resultado:

```text
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

La respuesta es de unos 0,47 segundos. `le` tiene que sobrevivir a la `sum`, porque la función necesita los límites de los buckets. La estimación supone que las solicitudes se reparten de forma uniforme dentro de cada bucket, así que solo es tan precisa como tus buckets. La media, `rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])`, es aquí de unos 0,25 segundos. Las medias ocultan las solicitudes lentas, y por eso la latencia se suele vigilar como un percentil.

## Errores frecuentes

| Error | Qué ves | Solución |
| --- | --- | --- |
| Un rango más corto que dos recopilaciones | Un resultado vacío | Usa al menos cuatro veces el intervalo de recopilación |
| `sum` sin `le` antes de `histogram_quantile()` | Un resultado vacío, y una advertencia sobre `le` | `sum by (le)` |
| `rate()` con un gauge | Números grandes que no significan nada | `avg_over_time()` y compañía |
| `sum` antes de `rate()` | Un error de sintaxis | Primero la tasa, después la suma |

## Pruébalo tú

1. En la pestaña Graph, compara `sum(rate(http_requests_total[1m]))` con la misma consulta sobre `[5m]`. Detén el bucle de solicitudes durante dos minutos. ¿Qué línea reacciona antes, y cuál es más suave?
2. `node_cpu_seconds_total` cuenta los segundos que cada CPU ha pasado en cada modo, como `idle`. Escribe una consulta para la proporción del tiempo de CPU que está en uso.
3. Estima la latencia mediana, el percentil 50, y compárala con la media.

<details>
<summary>Una solución para la tarea 2</summary>

```text
1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m]))
```

</details>

Siguiente: [convierte las consultas en alertas](04-alerts.md).
