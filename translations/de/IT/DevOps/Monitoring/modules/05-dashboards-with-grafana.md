---
translationOf: d47c46b765f4
title: Dashboards mit Grafana
description: Nimm Grafana in den Stack auf und stelle seine Datenquelle und ein Dashboard der vier goldenen Signale aus Dateien bereit.
---

# Dashboards mit Grafana

Die Abfrageseite von Prometheus eignet sich gut zum Erkunden. Für die Graphen, auf die ein Team jeden Tag schaut, verwendest du **Grafana**. Es stellt PromQL-Ergebnisse als Panels dar, ordnet sie auf Dashboards an und kann neben Prometheus Daten aus vielen anderen Quellen zeigen. Du könntest Grafana einrichten, indem du dich durch seine Einstellungen klickst. Diese Lektion erledigt das stattdessen mit Dateien, und das nennt man **Provisioning**: Die Konfiguration liegt in Git neben `compose.yaml`, und ein frisches Grafana startet sofort einsatzbereit.

## Grafana hinzufügen

Füge den Dienst zu `compose.yaml` hinzu und am Ende der Datei `grafana-data:` unter `volumes:`, unterhalb von `prometheus-data:`:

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

Grafana liest beim Start die Dateien in seinen `provisioning`-Ordnern und prüft im laufenden Betrieb, ob sich die Dashboard-Dateien ändern. Das Volume `grafana-data` enthält die eigene Datenbank von Grafana, mit Benutzern und Einstellungen.

## Die Datenquelle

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

`access: proxy` bedeutet, dass der Grafana-Server die Abfragen schickt und nicht dein Browser. Deshalb verwendet die URL den Dienstnamen: Grafana läuft in seinem eigenen Container, in dem `localhost:9090` Grafana selbst wäre. Über die feste `uid` können Dashboards auf diese Datenquelle verweisen.

## Ein Dashboard

Grafana lädt Dashboards aus einem Ordner, den eine kleine Provider-Datei beschreibt. Beides kommt nach `grafana/dashboards`:

```yaml title="grafana/dashboards/dashboards.yml"
apiVersion: 1

providers:
  - name: files
    folder: Demo
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards
```

Ein Dashboard ist eine JSON-Datei. Dieses hier hat ein Panel für jedes der vier goldenen Signale aus der ersten Lektion und verwendet die Abfragen aus der Lektion zu PromQL:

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

Jedes Panel hat einen Typ, einen Platz in einem Raster mit 24 Spalten, die Datenquelle und seine PromQL-Abfragen. `unit` sagt Grafana, wie die Zahlen angezeigt werden sollen, sodass 0,1 als 10 % und 0,47 als 470 ms erscheint. `{{code}}` benennt jede Linie nach ihrem Label `code`. Anführungszeichen innerhalb einer Abfrage werden als `\"` maskiert, weil die Abfrage ein JSON-String ist.

## Öffnen

```bash
docker compose up --detach
```

Öffne <http://localhost:3000> und melde dich als `admin` mit dem Passwort `admin` an. Grafana bittet dich, ein neues Passwort zu wählen: Tu das, auch auf deinem eigenen Rechner. Unter **Dashboards** enthält der Ordner **Demo** das Dashboard **Demo app**, und **Connections > Data sources** führt Prometheus auf.

> [!WARNING]
> Stell nie ein Grafana öffentlich zur Verfügung, das noch das Standardpasswort hat. Setze auf einem Server das erste Passwort mit der Variablen `GF_SECURITY_ADMIN_PASSWORD__FILE` und einer Datei, die nicht in Git liegt, so wie du es bei der Slack-URL gemacht hast.

Grafana lässt dich Änderungen an einem bereitgestellten Dashboard nicht über seine Datei speichern. Ändere das Dashboard ruhig im Browser und kopiere dann sein JSON mit **Export** oben im Dashboard nach `demo-app.json`. Die Datei in Git bleibt die Wahrheit.

## Probier es selbst

1. Halte die Anfrageschleife an und beobachte das Panel für den Traffic. Wie lange dauert es, bis es bei null ankommt, und warum fällt es nicht sofort ab?
2. Füge ein fünftes Panel mit dem freien Arbeitsspeicher deines Rechners hinzu, `node_memory_MemAvailable_bytes`, mit der Einheit `bytes`. Grafana übernimmt die geänderte Datei innerhalb einer Minute.
3. Führe `docker compose down --volumes` und dann `docker compose up --detach` aus. Was ist in Grafana noch da, und was ist weg?

Du hast alle Lektionen geschafft. Prüfe mit dem [Abschlussquiz](../quizzes/final-quiz.md), was du behalten hast, und finde unter [Zum Weiterlesen](../resources.md) Wege, wie du weitermachen kannst.
