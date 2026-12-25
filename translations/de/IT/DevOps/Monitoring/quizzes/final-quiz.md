---
translationOf: 2f34a21d86c8
title: Abschlussquiz
description: PromQL, Alerts, Alertmanager und Grafana. Schließe zuerst die Lektionen ab.
---

## Raten und Gauges

Prometheus scrapt alle 15 Sekunden. Welche dieser Abfragen liefern ein sinnvolles Ergebnis?

- [x] `rate(http_requests_total[5m])`
- [x] `max_over_time(node_memory_MemAvailable_bytes[1h])`
- [ ] `rate(node_memory_MemAvailable_bytes[5m])`
- [ ] `rate(http_requests_total[15s])`

Explanation: `rate()` ist für Counter gedacht. Bei einem Gauge wie dem freien Arbeitsspeicher sieht jeder Rückgang wie ein Neustart aus, und das Ergebnis bedeutet nichts. Gauges liest du, wie sie sind, oder mit den `_over_time`-Funktionen. Ein Bereich von 15 Sekunden enthält meist nur einen einzigen Messwert, und `rate()` braucht mindestens zwei. Verwende also einen Bereich von mindestens vier Scrape-Intervallen.

## Erst rate, dann sum

Welche Abfrage liefert die Gesamtzahl der Anfragen pro Sekunde über alle Zeitreihen?

- [ ] Erst sum, dann rate

  ```text
  rate(sum(http_requests_total)[5m])
  ```

- [x] Erst rate, dann sum

  ```text
  sum(rate(http_requests_total[5m]))
  ```

Explanation: `rate()` muss jeden Counter einzeln sehen, um zu bemerken, wenn einer davon wieder bei 0 beginnt. Die erste Abfrage ist nicht einmal gültiges PromQL: Ein Bereich in eckigen Klammern kann nur auf einen einfachen Selektor folgen.

## Ein leeres Perzentil

Diese Abfrage liefert nichts und eine Warnung. Warum?

```text
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])))
```

- [ ] Das Histogramm hat zu wenige Buckets
- [x] `sum` hat das Label `le` entfernt, das die Funktion braucht
- [ ] `histogram_quantile()` funktioniert nur mit Gauges

Explanation: `histogram_quantile()` liest die Grenzen der Buckets aus dem Label `le`. Ein einfaches `sum` wirft alle Labels weg, schreib also `sum by (le)`. Weniger Buckets würden die Schätzung ungenauer machen, aber sie würde trotzdem ein Ergebnis liefern.

## Alerts im Zustand pending

Eine Alert-Regel hat `for: 5m`. Ihr Ausdruck trifft drei Minuten lang zu, bei einer Auswertung nicht und dann wieder. Was passiert?

- [ ] Der Alert löst aus, sobald der Ausdruck insgesamt fünf Minuten lang zugetroffen hat
- [x] Der Alert wird wieder inactive, und die fünf Minuten beginnen von vorn
- [ ] Der Alert löst sofort aus, weil er schon pending war

Explanation: `for` verlangt, dass die Bedingung bei jeder Auswertung während der gesamten Dauer erfüllt ist. Eine einzige Auswertung ohne Ergebnis setzt den Alert auf inactive zurück. Genau das verhindert, dass kurze Aussetzer jemanden wecken.

## Prometheus und Alertmanager

Welche dieser Aufgaben übernimmt Alertmanager?

- [x] Alerts mit demselben Namen in eine einzige Benachrichtigung stecken
- [x] Benachrichtigungen an Slack, per E-Mail oder an einen Pager schicken
- [ ] Die Alert-Regeln auswerten
- [ ] Die Targets scrapen

Explanation: Prometheus scrapt die Targets, wertet die Regeln aus und schickt die Alerts, die es findet. Alertmanager sieht nie eine Metrik: Er gruppiert die Alerts, die er bekommt, schaltet sie stumm, leitet sie weiter und verschickt die Benachrichtigungen.

## Die Datenquelle in Grafana

Grafana und Prometheus laufen in derselben Compose-Datei, und die Datenquelle verwendet `access: proxy`. Welche URL funktioniert?

- [ ] `http://localhost:9090`
- [x] `http://prometheus:9090`
- [ ] `http://127.0.0.1:9090`

Explanation: Mit `access: proxy` schickt der Grafana-Server die Abfragen aus seinem eigenen Container. Dort sind `localhost` und `127.0.0.1` Grafana selbst. Über den Dienstnamen erreicht Grafana Prometheus im Compose-Netzwerk.
