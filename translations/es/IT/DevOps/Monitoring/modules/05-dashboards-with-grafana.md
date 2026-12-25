---
translationOf: d47c46b765f4
title: Dashboards con Grafana
description: Añade Grafana al conjunto y aprovisiona a partir de archivos su fuente de datos y un dashboard con las cuatro señales de oro.
---

# Dashboards con Grafana

La página de consultas de Prometheus va bien para explorar. Para las gráficas que un equipo mira cada día, usa **Grafana**. Dibuja los resultados de PromQL como paneles, los organiza en dashboards y puede mostrar datos de muchas otras fuentes junto a los de Prometheus. Podrías configurar Grafana haciendo clic en sus ajustes. Esta lección lo hace con archivos, y eso se llama **aprovisionamiento** (provisioning): la configuración vive en Git junto a `compose.yaml`, y un Grafana nuevo arranca listo para usar.

## Añade Grafana

Añade el servicio a `compose.yaml`, y `grafana-data:` bajo `volumes:` al final del archivo, debajo de `prometheus-data:`:

```yaml title="compose.yaml"
  grafana:
    image: grafana/grafana:13.4.1
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards:ro
      - grafana-data:/var/lib/grafana
```

Grafana lee los archivos de sus carpetas `provisioning` al arrancar, y vigila si cambian los archivos de los dashboards mientras está en ejecución. El volumen `grafana-data` contiene la propia base de datos de Grafana, con los usuarios y los ajustes.

## La fuente de datos

```yaml title="grafana/datasources/prometheus.yml"
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    uid: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

`access: proxy` significa que es el servidor de Grafana el que envía las consultas, no tu navegador. Por eso la URL usa el nombre del servicio: Grafana se ejecuta en su propio contenedor, donde `localhost:9090` sería el propio Grafana. El `uid` fijo permite que los dashboards hagan referencia a esta fuente de datos.

## Un dashboard

Grafana carga los dashboards desde una carpeta que describe un pequeño archivo de proveedor. Los dos van en `grafana/dashboards`:

```yaml title="grafana/dashboards/dashboards.yml"
apiVersion: 1

providers:
  - name: files
    folder: Demo
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards
```

Un dashboard es un archivo JSON. Este tiene un panel para cada una de las cuatro señales de oro de la primera lección, con las consultas de la lección de PromQL:

```json title="grafana/dashboards/demo-app.json"
{
  "uid": "demo-app",
  "title": "Demo app",
  "schemaVersion": 42,
  "time": { "from": "now-30m", "to": "now" },
  "refresh": "30s",
  "panels": [
    {
      "title": "Traffic: requests per second", "type": "timeseries",
      "gridPos": { "x": 0, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "targets": [{ "expr": "sum by (code) (rate(http_requests_total[5m]))", "legendFormat": "{{code}}" }]
    },
    {
      "title": "Errors: share of failed requests", "type": "timeseries",
      "gridPos": { "x": 12, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit" } },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))", "legendFormat": "errors" }]
    },
    {
      "title": "Latency: 95th percentile", "type": "timeseries",
      "gridPos": { "x": 0, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "s" } },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))", "legendFormat": "p95" }]
    },
    {
      "title": "Saturation: CPU in use", "type": "timeseries",
      "gridPos": { "x": 12, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit", "max": 1 } },
      "targets": [{ "expr": "1 - avg(rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))", "legendFormat": "CPU" }]
    }
  ]
}
```

Cada panel tiene un tipo, un lugar en una cuadrícula de 24 columnas de ancho, la fuente de datos y sus consultas PromQL. `unit` le dice a Grafana cómo mostrar los números, así que 0,1 aparece como 10 % y 0,47 como 470 ms. `{{code}}` da a cada línea el nombre de su etiqueta `code`. Las comillas dentro de una consulta se escapan como `\"`, porque la consulta es una cadena JSON.

## Ábrelo

```bash
docker compose up --detach
```

Abre <http://localhost:3000> e inicia sesión como `admin` con la contraseña `admin`. Grafana te pide que elijas una contraseña nueva: hazlo, aunque sea en tu propia máquina. En **Dashboards**, la carpeta **Demo** contiene el dashboard **Demo app**, y **Connections > Data sources** muestra Prometheus.

> [!WARNING]
> Nunca expongas un Grafana que todavía tenga la contraseña predeterminada. En un servidor, define la primera contraseña con la variable `GF_SECURITY_ADMIN_PASSWORD__FILE` y un archivo que no esté en Git, como hiciste con la URL de Slack.

Grafana no te deja guardar los cambios de un dashboard aprovisionado sobre su archivo. Cambia el dashboard en el navegador si quieres, y después usa **Export**, en la parte superior del dashboard, para copiar su JSON en `demo-app.json`. El archivo de Git sigue siendo la referencia.

## Pruébalo tú

1. Detén el bucle de solicitudes y observa el panel de tráfico. ¿Cuánto tarda en llegar a cero, y por qué no baja de golpe?
2. Añade un quinto panel con la memoria libre de tu máquina, `node_memory_MemAvailable_bytes`, con la unidad `bytes`. Grafana detecta el archivo modificado en menos de un minuto.
3. Ejecuta `docker compose down --volumes` y después `docker compose up --detach`. ¿Qué queda en Grafana, y qué ha desaparecido?

Has terminado las lecciones. Comprueba lo que recuerdas con el [cuestionario final](../quizzes/final-quiz.md), y descubre cómo seguir en [Para seguir leyendo](../resources.md).
