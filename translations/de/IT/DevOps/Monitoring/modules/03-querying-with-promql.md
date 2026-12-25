---
translationOf: c107300136e7
title: Abfragen mit PromQL
description: Wähle Zeitreihen aus, mach aus Countern Raten, summiere sie und schätze Perzentile aus einem Histogramm.
---

# Abfragen mit PromQL

PromQL ist die Sprache, in der du Prometheus Fragen stellst. Auch Alert-Regeln und Grafana-Panels sind PromQL-Abfragen, alles aus dieser Lektion kommt also in den nächsten beiden wieder vor. Tippe die Abfragen auf <http://localhost:9090/query> ein: Der Tab **Table** zeigt die Werte in diesem Moment, und der Tab **Graph** zeigt sie im Zeitverlauf. Lass die Anfrageschleife aus der vorherigen Lektion weiterlaufen.

## Kenne den Typ deiner Metrik

Der Typ einer Metrik entscheidet, welche Fragen sinnvoll sind. Im Alltag sind drei Typen wichtig. Ein vierter, die Summary, berechnet Perzentile im Programm selbst, aber Summarys aus mehreren Instanzen lassen sich nicht kombinieren, deshalb sind Histogramme meist die bessere Wahl.

| Typ | Was er ist | Frag ihn mit |
| --- | --- | --- |
| Counter | Eine Zahl, die nur steigt und nach einem Neustart wieder bei 0 beginnt | `rate()` und `increase()` |
| Gauge | Ein Wert, der steigt und fällt | Dem Wert selbst oder `avg_over_time()` und `max_over_time()` |
| Histogramm | Ein Counter pro Bucket von Beobachtungen | `histogram_quantile()` |

## Zeitreihen auswählen

```text
http_requests_total{code="500"}
```

```text
http_requests_total{code="500", env="dev", instance="app:8080", job="app"}    120
```

Ein Metrikname allein liefert jede Zeitreihe mit diesem Namen, und die geschweiften Klammern filtern sie nach Labels. `=` und `!=` vergleichen exakt, `=~` und `!~` mit einem regulären Ausdruck: `{code=~"5.."}` passt auf jeden 5xx-Code. Das Ergebnis ist ein **Instant-Vektor**, ein Wert pro Zeitreihe zum Zeitpunkt der Abfrage.

## Range-Vektoren

Hängst du eine Dauer in eckigen Klammern an, `http_requests_total[1m]`, bekommst du stattdessen für jede Zeitreihe alle Messwerte der letzten Minute. Bei einem Scrape alle 15 Sekunden sind das vier Messwerte, zum Beispiel 967, 1017, 1072 und 1118 Anfragen. Ein Graph kann das nicht zeichnen, aber Funktionen können daraus eine nützliche Zahl pro Zeitreihe machen.

## Raten für Counter

```text
rate(http_requests_total[5m])
```

```text
{code="200", env="dev", instance="app:8080", job="app"}    3.47
{code="500", env="dev", instance="app:8080", job="app"}    0.34
```

`rate()` ist der durchschnittliche Anstieg pro Sekunde über den Bereich: hier etwa 3,5 erfolgreiche Anfragen und 0,34 Fehlschläge pro Sekunde. Fällt ein Counter, wertet `rate()` das als Neustart und zählt ab 0 weiter, Neustarts verderben das Ergebnis also nicht. `increase(http_requests_total[1h])` liefert stattdessen den gesamten Anstieg in der Stunde.

Wähle den Bereich mindestens viermal so lang wie das Scrape-Intervall. `rate()` braucht zwei Messwerte, und `rate(http_requests_total[15s])` hat meist nur einen, liefert also nichts. `[5m]` ist eine verbreitete Wahl: lang genug für einen glatten Verlauf, kurz genug, um schnell zu reagieren.

## Gauges, wie sie sind

Ein Gauge bedeutet schon für sich allein etwas: `node_memory_MemAvailable_bytes` ist der freie Arbeitsspeicher jetzt. Um auf einen Zeitraum zurückzublicken, verwende `avg_over_time(node_memory_MemAvailable_bytes[5m])` oder `min_over_time(node_memory_MemAvailable_bytes[1h])`.

Verwende `rate()` nicht auf einem Gauge. Jeder Rückgang sieht für die Funktion wie ein Neustart aus, und das Ergebnis ist eine große, bedeutungslose Zahl. Prometheus fügt dem Ergebnis einen Hinweis hinzu: Die Metrik sei „vielleicht kein Counter“.

## Zeitreihen summieren

```text
sum by (code) (rate(http_requests_total[5m]))
```

`sum` addiert Zeitreihen. Für sich allein liefert es eine einzige Zeitreihe ohne Labels, `by (code)` behält eine Summe pro Statuscode, und `without (code)` behält jedes Label außer `code`. `avg`, `min`, `max` und `count` funktionieren genauso. Damit kannst du die Fehlerquote berechnen:

```text
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
```

Die Antwort ist etwa 0,1, weil eine von zehn Anfragen fehlschlägt. Achte auf die Reihenfolge: **erst rate, dann sum**. `rate()` muss jeden Counter einzeln sehen, um Neustarts zu bemerken, und `rate(sum(http_requests_total)[5m])` ist nicht einmal gültiges PromQL.

## Perzentile aus einem Histogramm

Hier sind die Buckets des Histogramms der App:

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

Jeder Bucket zählt die Anfragen, die höchstens `le` Sekunden gedauert haben („less than or equal“, kleiner oder gleich), deshalb enthält jeder Bucket auch die kleineren. 659 der 1.289 Anfragen haben eine Viertelsekunde oder weniger gedauert, und alle eine halbe Sekunde oder weniger. Um das 95. Perzentil zu schätzen, also die Zeit, unter der 95 % der Anfragen bleiben, nimmst du die Rate jedes Buckets, summierst sie nach `le` und lässt `histogram_quantile()` das Ergebnis auswerten:

```text
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

Die Antwort ist etwa 0,47 Sekunden. `le` muss das `sum` überstehen, denn die Funktion braucht die Grenzen der Buckets. Die Schätzung geht davon aus, dass sich die Anfragen innerhalb eines Buckets gleichmäßig verteilen, sie ist also nur so genau wie deine Buckets. Der Durchschnitt, `rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])`, liegt hier bei etwa 0,25 Sekunden. Durchschnitte verstecken langsame Anfragen, deshalb wird die Latenz meist als Perzentil beobachtet.

## Häufige Fehler

| Fehler | Was du siehst | Lösung |
| --- | --- | --- |
| Ein Bereich, der kürzer ist als zwei Scrapes | Ein leeres Ergebnis | Mindestens das Vierfache des Scrape-Intervalls verwenden |
| `sum` ohne `le` vor `histogram_quantile()` | Ein leeres Ergebnis und eine Warnung zu `le` | `sum by (le)` |
| `rate()` auf einem Gauge | Große Zahlen, die nichts bedeuten | `avg_over_time()` und verwandte Funktionen |
| `sum` vor `rate()` | Ein Syntaxfehler | Erst rate, dann sum |

## Probier es selbst

1. Vergleiche im Tab Graph `sum(rate(http_requests_total[1m]))` mit derselben Abfrage über `[5m]`. Halte die Anfrageschleife für zwei Minuten an. Welche Linie reagiert zuerst, und welche ist glatter?
2. `node_cpu_seconds_total` zählt die Sekunden, die jede CPU in jedem Modus verbracht hat, etwa in `idle`. Schreib eine Abfrage für den Anteil der genutzten CPU-Zeit.
3. Schätze den Median der Latenz, also das 50. Perzentil, und vergleiche sie mit dem Durchschnitt.

<details>
<summary>Eine Lösung für Aufgabe 2</summary>

```text
1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m]))
```

</details>

Als Nächstes: [aus Abfragen Alerts machen](04-alerts.md).
