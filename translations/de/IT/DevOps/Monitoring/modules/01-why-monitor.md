---
translationOf: af0ccb572904
title: Warum Monitoring
description: Metriken, Logs und Traces, wie Prometheus Zahlen sammelt, und ein erstes Prometheus, das sich selbst und deinen Rechner überwacht.
---

# Warum Monitoring

Ein Programm kann laufen und trotzdem kaputt sein. Vielleicht beantwortet es jede Anfrage mit einem Fehler, braucht zehn Sekunden pro Seite oder ist eine Stunde von einer vollen Festplatte entfernt. Monitoring heißt, diese Dinge ständig zu messen, damit dir ein Graph oder ein Alert davon erzählt, bevor es deine Nutzenden tun.

## Metriken, Logs und Traces

Drei Arten von Daten beschreiben ein laufendes System, und jede beantwortet eine andere Frage:

| | Metriken | Logs | Traces |
| --- | --- | --- | --- |
| Was sie sind | Zahlen, immer wieder gemessen | Eine Textzeile pro Ereignis | Der Weg einer Anfrage durch mehrere Dienste |
| Sie beantworten | Wie viele? Wie schnell? Wie voll? | Was genau ist hier passiert? | Wo hat diese Anfrage ihre Zeit verbracht? |
| Beispiel | 37 Anfragen pro Sekunde, 2 % fehlgeschlagen | `payment 4812 declined: card expired` | 80 ms in der API, 900 ms in der Datenbank |

Ein Counter für Anfragen braucht gleich viel Platz, egal ob deine Anwendung zehn Anfragen am Tag beantwortet oder zehntausend pro Sekunde. Deshalb sind Metriken günstig genug, um sie monatelang aufzubewahren, und schnell genug für Graphen und Alerts. Logs und Traces liest du, sobald dir eine Metrik gezeigt hat, wo du suchen musst. Prometheus kümmert sich nur um Metriken. Ein guter erster Satz Metriken sind die **vier goldenen Signale** aus dem Buch *Site Reliability Engineering* von Google: **Latenz** (wie lange Anfragen dauern), **Traffic** (wie viele ankommen), **Fehler** (wie viele fehlschlagen) und **Auslastung** (wie voll CPU, Arbeitsspeicher oder Festplatte sind). In der letzten Lektion baust du ein Dashboard mit einem Panel für jedes davon.

## Prometheus holt sich die Daten

Viele Monitoring-Werkzeuge warten darauf, dass Programme ihnen Daten schicken. Prometheus macht es umgekehrt. Jedes Programm veröffentlicht seine aktuellen Zahlen auf einer HTTP-Seite, meist `/metrics`, und Prometheus ruft diese Seite alle paar Sekunden ab. Das nennt man **Scraping**, und jedes Programm, das Prometheus scrapt, ist ein **Target**.

Dieses Abholen hat zwei nützliche Folgen. Prometheus merkt, wenn ein Target ausgefallen ist, denn dann schlägt der Scrape fehl: Es hält das Ergebnis jedes Scrapes in einer Metrik namens `up` fest, 1 für Erfolg und 0 für Fehlschlag. Und du kannst genau sehen, was Prometheus sieht, indem du dieselbe Seite selbst öffnest. Nur Jobs, die innerhalb von Sekunden enden, etwa ein nächtliches Backup-Skript, brauchen einen anderen Weg: Sie pushen an einen kleinen Server, das Pushgateway, das Prometheus wiederum scrapt.

## Prometheus starten

Erstelle für diesen Kurs einen Ordner namens `monitoring` mit zwei Dateien darin:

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

Ein **Job** ist eine Gruppe von Targets, die dasselbe tun. Der erste Job ist Prometheus selbst, das Metriken über seine eigene Arbeit veröffentlicht. Ohne `scrape_interval` würde es einmal pro Minute scrapen. Prometheus hat keine Anmeldeseite, deshalb veröffentlicht `127.0.0.1:` den Port nur auf deinem eigenen Rechner und nicht in jedem Netzwerk, mit dem dein Computer verbunden ist. Eingebunden wird der ganze Ordner `prometheus` statt der einzelnen Datei, damit der Container deine Änderungen auch dann sieht, wenn dein Editor beim Speichern die Datei ersetzt.

```bash
docker compose up --detach
```

Öffne <http://localhost:9090/query>, tippe `up` ein und drück auf **Execute**. Es gibt ein Ergebnis, `up{instance="localhost:9090", job="prometheus"}`, mit dem Wert 1: Der letzte Scrape hat funktioniert.

## Eine Metrikseite lesen

Sieh dir die Seite an, die Prometheus scrapt:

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

Jede Zeile besteht aus einem Metriknamen, einer Reihe von **Labels** in geschweiften Klammern und dem aktuellen Wert. Jede einzelne Kombination aus Name und Labels ist eine eigene **Zeitreihe**. Bei jedem Scrape fügt Prometheus jeder Zeitreihe auf der Seite einen Messwert hinzu, bestehend aus Zeitstempel und Wert.

## Einen Exporter hinzufügen

Die meiste Software veröffentlicht dieses Format nicht von selbst: weder der Linux-Kernel noch MySQL noch nginx. Ein **Exporter** ist ein kleines Programm, das die Statistiken von etwas anderem liest und sie als Metrikseite veröffentlicht. Der **node_exporter** des Prometheus-Projekts tut das für einen Linux-Rechner: CPU, Arbeitsspeicher, Festplatten und Netzwerk. Füge ihn in `compose.yaml` unter `services:` neben `prometheus` hinzu:

```yaml title="compose.yaml"
  node-exporter:
    image: prom/node-exporter:v1.13.1
    command:
      - --path.rootfs=/host
    pid: host
    volumes:
      - /:/host:ro
```

`pid: host` und das schreibgeschützte Einbinden von `/` lassen den Exporter die Prozesse und Dateisysteme des Hosts sehen, und `--path.rootfs` sagt ihm, wo sie liegen. Er hat keinen Abschnitt `ports`, weil nur Prometheus ihn erreichen muss. Bei Docker Desktop ist der Host die kleine virtuelle Linux-Maschine, in der deine Container laufen, die Zahlen beschreiben also diese Maschine und nicht deinen Mac oder PC. Füge dann am Ende von `prometheus/prometheus.yml` einen zweiten Job hinzu:

```yaml title="prometheus/prometheus.yml"
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
```

Die Adresse besteht aus dem Namen des Compose-Dienstes und dem Port des Exporters. Im Prometheus-Container ist `localhost` Prometheus selbst. Prometheus liest seine Konfiguration beim Start, also startest du den Exporter und startest Prometheus neu. Seine Daten liegen im Volume, es geht also nichts verloren:

```bash
docker compose up --detach
docker compose restart prometheus
```

Öffne <http://localhost:9090/targets>, die Seite **Target health** unter **Status**. Beide Jobs sollten **UP** sein. Frag `up` noch einmal ab: Jetzt gibt es zwei Zeitreihen, unterschieden durch die Labels `job` und `instance`, die Prometheus allem hinzufügt, was es scrapt.

## Probier es selbst

1. Frag `node_memory_MemAvailable_bytes` ab. Wie viele Gigabyte Arbeitsspeicher sind auf deinem Rechner frei?
2. Ändere das Target des Nodes auf `localhost:9100` und starte Prometheus neu. Was sagt die Seite Target health, und warum? Mach die Änderung danach rückgängig.
3. Führe `docker compose stop node-exporter` aus, warte eine halbe Minute und frag `up` ab. Was hat sich geändert? Starte den Exporter mit `docker compose start node-exporter` wieder.

Als Nächstes: [deine eigene Anwendung instrumentieren](02-instrumenting-an-application.md).
