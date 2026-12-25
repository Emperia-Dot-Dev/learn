---
translationOf: af0ccb572904
title: Por qué supervisar
description: Métricas, logs y trazas, cómo recopila números Prometheus, y un primer Prometheus que se vigila a sí mismo y a tu máquina.
---

# Por qué supervisar

Un programa puede estar en ejecución y aun así estar roto. Puede que responda a todas las solicitudes con un error, que tarde diez segundos por página o que le quede una hora para llenar el disco. Supervisar significa medir estas cosas todo el tiempo, para que una gráfica o una alerta te avise antes que tus usuarios.

## Métricas, logs y trazas

Tres tipos de datos describen un sistema en marcha, y cada uno responde a una pregunta distinta:

| | Métricas | Logs | Trazas |
| --- | --- | --- | --- |
| Qué son | Números, medidos una y otra vez | Una línea de texto por evento | El recorrido de una solicitud por varios servicios |
| Responden a | ¿Cuántos? ¿Con qué rapidez? ¿Cuánta capacidad queda? | ¿Qué ha pasado exactamente aquí? | ¿Dónde ha pasado el tiempo esta solicitud? |
| Ejemplo | 37 solicitudes por segundo, el 2 % fallidas | `payment 4812 declined: card expired` | 80 ms en la API, 900 ms en la base de datos |

Un contador de solicitudes ocupa lo mismo tanto si tu aplicación responde diez solicitudes al día como diez mil por segundo. Por eso las métricas son lo bastante baratas para guardarlas durante meses, y lo bastante rápidas para dibujar gráficas y generar alertas con ellas. Los logs y las trazas son lo que lees cuando una métrica ya te ha dicho dónde mirar. Prometheus solo trabaja con métricas. Un buen primer conjunto de métricas es lo que el libro de Site Reliability Engineering de Google llama las **cuatro señales de oro**: la **latencia** (cuánto tardan las solicitudes), el **tráfico** (cuántas llegan), los **errores** (cuántas fallan) y la **saturación** (lo llenos que están la CPU, la memoria o el disco). La última lección construye un dashboard con un panel para cada una.

## Prometheus tira de los datos

Muchas herramientas de supervisión esperan a que los programas les envíen datos. Prometheus hace lo contrario. Cada programa publica sus números actuales en una página HTTP, normalmente `/metrics`, y Prometheus descarga esa página cada pocos segundos. Esto se llama **scraping** (recopilación), y cada programa del que recopila datos es un **target**.

Tirar de los datos tiene dos consecuencias útiles. Prometheus se da cuenta cuando un target está caído, porque la recopilación falla: guarda el resultado de cada recopilación en una métrica llamada `up`, 1 si ha salido bien y 0 si ha fallado. Y puedes ver exactamente lo que ve Prometheus si abres tú la misma página. Solo los trabajos que terminan en pocos segundos, como un script de copia de seguridad nocturno, necesitan otra vía: envían sus datos a un pequeño servidor, el Pushgateway, del que Prometheus recopila a su vez.

## Ejecuta Prometheus

Crea una carpeta llamada `monitoring` para este curso, con dos archivos dentro:

```yaml title="compose.yaml"
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

volumes:
  prometheus-data:
```

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
```

Un **job** es un grupo de targets que hacen lo mismo. El primer job es el propio Prometheus, que publica métricas sobre su propio trabajo. Sin `scrape_interval`, recopilaría los datos una vez por minuto. Prometheus no tiene página de inicio de sesión, así que `127.0.0.1:` publica el puerto solo en tu propia máquina, y no en todas las redes a las que esté conectado tu equipo. Se monta la carpeta `prometheus` entera en lugar del archivo suelto, para que el contenedor vea tus cambios incluso cuando tu editor guarda sustituyendo el archivo.

```bash
docker compose up --detach
```

Abre <http://localhost:9090/query>, escribe `up` y pulsa **Execute**. Hay un resultado, `up{instance="localhost:9090", job="prometheus"}`, con el valor 1: la última recopilación ha funcionado.

## Lee una página de métricas

Mira la página que recopila Prometheus:

```bash
curl --silent http://localhost:9090/metrics | grep prometheus_http_requests_total
```

```text
# HELP prometheus_http_requests_total Counter of HTTP requests.
# TYPE prometheus_http_requests_total counter
...
prometheus_http_requests_total{code="200",handler="/metrics"} 2
...
```

Cada línea es un nombre de métrica, un conjunto de **etiquetas** entre llaves y el valor actual. Cada combinación distinta de nombre y etiquetas es su propia **serie temporal**. En cada recopilación, Prometheus añade una muestra, una marca de tiempo y un valor, a cada serie de la página.

## Añade un exporter

La mayoría del software no publica este formato por sí solo: ni el kernel de Linux, ni MySQL, ni nginx. Un **exporter** es un pequeño programa que lee las estadísticas de otra cosa y las publica como una página de métricas. El **node_exporter** del proyecto Prometheus lo hace para una máquina Linux: CPU, memoria, discos y red. Añádelo a `compose.yaml`, bajo `services:` y junto a `prometheus`:

```yaml title="compose.yaml"
  node-exporter:
    image: prom/node-exporter:v1.13.1
    command:
      - --path.rootfs=/host
    pid: host
    volumes:
      - /:/host:ro
```

`pid: host` y el montaje de solo lectura de `/` permiten que el exporter vea los procesos y los sistemas de archivos del host, y `--path.rootfs` le dice dónde están. No tiene sección `ports`, porque solo Prometheus necesita llegar a él. En Docker Desktop, el host es la pequeña máquina virtual Linux que ejecuta tus contenedores, así que los números describen esa máquina y no tu Mac o tu PC. Después, añade un segundo job al final de `prometheus/prometheus.yml`:

```yaml title="prometheus/prometheus.yml"
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
```

La dirección es el nombre del servicio de Compose y el puerto del exporter. Dentro del contenedor de Prometheus, `localhost` es el propio Prometheus. Prometheus lee su configuración al arrancar, así que inicia el exporter y reinicia Prometheus. Sus datos están en el volumen, así que no se pierde nada:

```bash
docker compose up --detach
docker compose restart prometheus
```

Abre <http://localhost:9090/targets>, la página **Target health** dentro de **Status**. Los dos jobs deberían aparecer como **UP**. Vuelve a consultar `up`: ahora hay dos series, que se distinguen por las etiquetas `job` e `instance` que Prometheus añade a todo lo que recopila.

## Pruébalo tú

1. Consulta `node_memory_MemAvailable_bytes`. ¿Cuántos gigabytes de memoria libre hay en tu máquina?
2. Cambia el target del nodo a `localhost:9100` y reinicia Prometheus. ¿Qué dice la página Target health, y por qué? Después, déjalo como estaba.
3. Ejecuta `docker compose stop node-exporter`, espera medio minuto y consulta `up`. ¿Qué ha cambiado? Vuelve a iniciar el exporter con `docker compose start node-exporter`.

Siguiente: [instrumenta tu propia aplicación](02-instrumenting-an-application.md).
