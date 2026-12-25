---
translationOf: 794d9988a325
title: Alerts
description: Schreib Alert-Regeln, sieh, warum `for` wichtig ist, und lass Alertmanager entscheiden, wer von einem Alert erfährt.
---

# Alerts

Ein Dashboard hilft nur, solange jemand draufschaut. Ein Alert dagegen kommt zu dir. Prometheus teilt die Arbeit in zwei Teile: Es wertet **Alert-Regeln** aus, PromQL-Abfragen, die nichts zurückgeben, solange alles in Ordnung ist, und schickt, was sie finden, an **Alertmanager**. Alertmanager fasst die Alerts zu Gruppen zusammen, hält die zurück, die du stummgeschaltet hast, und verschickt Benachrichtigungen.

## Alert-Regeln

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

- `expr` ist eine PromQL-Abfrage, und jede Zeitreihe, die sie zurückgibt, wird zu einem Alert. Vergleiche filtern: `up == 0` gibt nur die Targets zurück, die ausgefallen sind, an einem guten Tag also nichts.
- `labels` werden dem Alert hinzugefügt. `severity` ist nur eine Konvention, aber Alertmanager kann damit entscheiden, wohin ein Alert geht.
- `annotations` sind Text für die Menschen, die den Alert bekommen. `{{ $labels.job }}` und `{{ $value }}` werden für jeden Alert ausgefüllt, und `humanizePercentage` macht aus 0,1 die Angabe 10 %.

`for` entscheidet, wann ein Alert beginnt. Solange sein Ausdruck nichts zurückgibt, ist der Alert **inactive**. Sobald der Ausdruck eine Zeitreihe zurückgibt, wechselt der Alert in den Zustand **pending**, und erst wenn er bei jeder Auswertung während der gesamten Dauer von `for` weiterhin zutrifft, wird er **firing**. Ohne `for` würde ein einziger fehlgeschlagener Scrape während eines Neustarts jemanden um drei Uhr morgens aus dem Bett holen. Wähle die kürzeste Dauer, die die kurzen Aussetzer ignoriert, die dich nicht interessieren: Je länger sie ist, desto später erfährst du von echten Problemen.

## Die Regeln laden

Ersetze den Abschnitt `global` am Anfang von `prometheus/prometheus.yml` durch diese Zeilen und lass `scrape_configs` darunter stehen:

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

`evaluation_interval` legt fest, wie oft die Regeln geprüft werden, ohne diese Angabe einmal pro Minute. Der Pfad in `rule_files` ist relativ zur Konfigurationsdatei. Füge als Nächstes Alertmanager zu `compose.yaml` hinzu und gib ihm eine eigene Konfiguration:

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

Jeder Alert tritt bei der `route` ein und geht an einen **Receiver**. `group_by` steckt Alerts mit demselben Namen in eine einzige Benachrichtigung, damit zwanzig gleichzeitig ausgefallene Server eine Nachricht schicken und nicht zwanzig. Standardmäßig wartet Alertmanager bei einer neuen Gruppe 30 Sekunden auf weitere Alerts, bevor er etwas verschickt, und wiederholt einen ungelösten Alert alle vier Stunden. Der Receiver `default` benachrichtigt noch niemanden, und das reicht für den Anfang. Prüfe die Konfiguration von Prometheus und die Regeln, bevor du neu startest:

```bash
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose up --detach
docker compose restart prometheus
```

## Einem Alert beim Auslösen zusehen

Öffne <http://localhost:9090/alerts>. Die App lässt absichtlich eine von zehn Anfragen fehlschlagen, deshalb ist `HighErrorRate` sofort pending und fünf Minuten später firing. Stoppe jetzt die App mit `docker compose stop app`. Innerhalb einer Minute ist `TargetDown` pending, und eine Minute danach löst es aus. Alertmanager auf <http://localhost:9093> bekommt nur ausgelöste Alerts: Er zeigt jetzt `TargetDown` an und `HighErrorRate`, sobald dessen fünf Minuten um sind. Starte die App mit `docker compose start app` wieder, und `TargetDown` ist erledigt.

## Eine Benachrichtigung verschicken

Damit du in Slack von kritischen Alerts erfährst, fügst du eine untergeordnete Route und einen Receiver hinzu:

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

Ein Alert geht an die erste untergeordnete Route, die auf ihn passt, und sonst an den obersten Receiver. Die Webhook-URL, die dir Slack gibt, ist ein Passwort: Wer sie hat, kann in deinem Kanal posten. Schreib sie in `alertmanager/slack-url` statt in die Konfiguration und füge diese Datei zu `.gitignore` hinzu. E-Mail, PagerDuty und die meisten anderen Receiver haben ähnliche `_file`-Einstellungen für ihre Passwörter und Schlüssel. Führe `docker compose restart alertmanager` aus, um die neue Konfiguration zu laden.

## Probier es selbst

1. Erhöhe den Schwellenwert von `HighErrorRate` auf `0.2`, prüfe die Konfiguration und starte Prometheus neu. Was passiert mit dem Alert, und warum?
2. Schalte auf <http://localhost:9093> mit **New Silence** den Alert `TargetDown` für eine Stunde stumm und stoppe dann die App. Was siehst du in Prometheus, und was in Alertmanager?
3. Schreib eine Regel, die auslöst, wenn das 95. Perzentil der Latenz aus der letzten Lektion fünf Minuten lang über 0,4 Sekunden bleibt. Prüfe sie mit `docker compose exec prometheus promtool check rules /etc/prometheus/alerts.yml`.

Als Nächstes: [alles in Grafana darstellen](05-dashboards-with-grafana.md).
