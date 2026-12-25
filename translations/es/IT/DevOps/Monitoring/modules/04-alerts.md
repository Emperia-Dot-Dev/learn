---
translationOf: 794d9988a325
title: Alertas
description: Escribe reglas de alerta, descubre por qué importa `for` y deja que Alertmanager decida quién se entera de una alerta.
---

# Alertas

Un dashboard solo ayuda mientras alguien lo está mirando. Una alerta, en cambio, viene a buscarte. Prometheus divide el trabajo en dos: evalúa las **reglas de alerta**, consultas PromQL que no devuelven nada mientras todo va bien, y envía lo que encuentran a **Alertmanager**. Alertmanager agrupa las alertas, retiene las que has silenciado y envía las notificaciones.

## Reglas de alerta

```yaml title="prometheus/alerts.yml"
groups:
  - name: demo
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.job }} on {{ $labels.instance }} cannot be scraped"

      - alert: HighErrorRate
        expr: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "{{ $value | humanizePercentage }} of requests fail"
```

- `expr` es una consulta PromQL, y cada serie que devuelve se convierte en una alerta. Las comparaciones filtran: `up == 0` solo devuelve los targets que están caídos, así que en un día normal no devuelve nada.
- `labels` se añaden a la alerta. `severity` es solo una convención, pero Alertmanager puede usarla para decidir adónde va una alerta.
- `annotations` es texto para las personas que reciben la alerta. `{{ $labels.job }}` y `{{ $value }}` se rellenan para cada alerta, y `humanizePercentage` convierte 0,1 en 10 %.

`for` decide cuándo empieza una alerta. Mientras su expresión no devuelve nada, la alerta está **inactiva** (inactive). Cuando la expresión empieza a devolver una serie, la alerta pasa a estar **pendiente** (pending), y solo si sigue siendo cierta en todas las evaluaciones durante todo el tiempo de `for` pasa a estar **disparada** (firing). Sin `for`, una sola recopilación fallida durante un reinicio despertaría a alguien a las tres de la mañana. Elige la duración más corta que ignore los altibajos que no te importan: cuanto más larga sea, más tarde te enterarás de los problemas reales.

## Carga las reglas

Sustituye la sección `global` del principio de `prometheus/prometheus.yml` por estas líneas, y deja `scrape_configs` debajo:

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
```

`evaluation_interval` es la frecuencia con la que se comprueban las reglas; sin él, una vez por minuto. La ruta de `rule_files` es relativa al archivo de configuración. A continuación, añade Alertmanager a `compose.yaml` y dale una configuración propia:

```yaml title="compose.yaml"
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports:
      - "127.0.0.1:9093:9093"
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
```

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]

receivers:
  - name: default
```

Todas las alertas entran por la `route` y van a un **receptor** (receiver). `group_by` reúne en una notificación las alertas con el mismo nombre, para que veinte servidores que caen a la vez envíen un mensaje, y no veinte. De forma predeterminada, Alertmanager espera 30 segundos por si llegan más alertas de un grupo nuevo antes de enviar nada, y repite cada cuatro horas una alerta que no se ha resuelto. El receptor `default` todavía no avisa a nadie, y eso basta para empezar. Comprueba la configuración de Prometheus y las reglas antes de reiniciar:

```bash
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose up --detach
docker compose restart prometheus
```

## Mira cómo se dispara una alerta

Abre <http://localhost:9090/alerts>. La aplicación hace fallar a propósito una solicitud de cada diez, así que `HighErrorRate` pasa enseguida a pendiente y se dispara cinco minutos después. Ahora detén la aplicación con `docker compose stop app`. En menos de un minuto `TargetDown` está pendiente, y un minuto después se dispara. Alertmanager, en <http://localhost:9093>, solo recibe las alertas disparadas: ahora muestra `TargetDown`, y `HighErrorRate` cuando pasen sus cinco minutos. Vuelve a iniciar la aplicación con `docker compose start app`, y `TargetDown` se resuelve.

## Envía una notificación

Para que te avisen en Slack de las alertas críticas, añade una ruta hija y un receptor:

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]
  routes:
    - matchers: ['severity="critical"']
      receiver: on-call

receivers:
  - name: default
  - name: on-call
    slack_configs:
      - api_url_file: /etc/alertmanager/slack-url
        channel: "#on-call"
        text: "{{ .CommonAnnotations.summary }}"
        send_resolved: true
```

Una alerta va a la primera ruta hija que coincide con ella, y, si no coincide ninguna, al receptor principal. La URL del webhook que te da Slack es una contraseña: cualquiera que la tenga puede publicar en tu canal. Escríbela en `alertmanager/slack-url` en lugar de en la configuración, y añade ese archivo a `.gitignore`. El correo, PagerDuty y la mayoría de los demás receptores tienen ajustes `_file` parecidos para sus contraseñas y claves. Ejecuta `docker compose restart alertmanager` para cargar la nueva configuración.

## Pruébalo tú

1. Sube el umbral de `HighErrorRate` a `0.2`, comprueba la configuración y reinicia Prometheus. ¿Qué le pasa a la alerta, y por qué?
2. En <http://localhost:9093>, usa **New Silence** para silenciar `TargetDown` durante una hora, y después detén la aplicación. ¿Qué ves en Prometheus, y qué en Alertmanager?
3. Escribe una regla que se dispare cuando la latencia del percentil 95 de la lección anterior se mantenga por encima de 0,4 segundos durante cinco minutos. Compruébala con `docker compose exec prometheus promtool check rules /etc/prometheus/alerts.yml`.

Siguiente: [dibújalo todo en Grafana](05-dashboards-with-grafana.md).
