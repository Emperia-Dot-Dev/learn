---
title: Dashboards with Grafana
description: Add Grafana to the stack, and provision its data source and a dashboard of the four golden signals from files.
---

# Dashboards with Grafana

The query page of Prometheus is good for exploring. For the graphs that a team looks at every day, use **Grafana**. It draws PromQL results as panels, arranges them on dashboards, and can show data from many other sources next to Prometheus. You could set Grafana up by clicking through its settings. This lesson does it with files instead, which is called **provisioning**: the configuration lives in Git next to `compose.yaml`, and a fresh Grafana comes up ready to use.

## Add Grafana

Add the service to `compose.yaml`, and `grafana-data:` under `volumes:` at the end of the file, below `prometheus-data:`:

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

Grafana reads the files in its `provisioning` folders when it starts, and checks the dashboard files for changes while it runs. The `grafana-data` volume holds Grafana's own database, with users and settings.

## The data source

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

`access: proxy` means that the Grafana server sends the queries, not your browser. That is why the URL uses the service name: Grafana runs in its own container, where `localhost:9090` would be Grafana itself. The fixed `uid` lets dashboards refer to this data source.

## A dashboard

Grafana loads dashboards from a folder that a small provider file describes. Both go into `grafana/dashboards`:

```yaml title="grafana/dashboards/dashboards.yml"
apiVersion: 1

providers:
  - name: files
    folder: Demo
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards
```

A dashboard is a JSON file. This one has a panel for each of the four golden signals from the first lesson, using the queries from the PromQL lesson:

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

Each panel has a type, a place on a grid 24 columns wide, the data source and its PromQL queries. `unit` tells Grafana how to show the numbers, so 0.1 appears as 10% and 0.47 as 470 ms. `{{code}}` names each line after its `code` label. Quotes inside a query are escaped as `\"`, because the query is a JSON string.

## Open it

```bash
docker compose up --detach
```

Open <http://localhost:3000> and log in as `admin` with the password `admin`. Grafana asks you to choose a new password: do it, even on your own machine. Under **Dashboards**, the **Demo** folder holds the **Demo app** dashboard, and **Connections > Data sources** lists Prometheus.

> [!WARNING]
> Never expose a Grafana that still has the default password. On a server, set the first password with the `GF_SECURITY_ADMIN_PASSWORD__FILE` variable and a file that is not in Git, as you did for the Slack URL.

Grafana does not let you save changes to a provisioned dashboard over its file. Change the dashboard in the browser if you like, then use **Export** at the top of the dashboard to copy its JSON into `demo-app.json`. The file in Git stays the truth.

## Try it yourself

1. Stop the request loop and watch the traffic panel. How long does it take to reach zero, and why does it not drop at once?
2. Add a fifth panel with the free memory of your machine, `node_memory_MemAvailable_bytes`, with the unit `bytes`. Grafana picks up the changed file within a minute.
3. Run `docker compose down --volumes` and then `docker compose up --detach`. What is left in Grafana, and what is gone?

You have finished the lessons. Check what you remember with the [final quiz](../quizzes/final-quiz.md), then find ways to go further in [Further reading](../resources.md).
