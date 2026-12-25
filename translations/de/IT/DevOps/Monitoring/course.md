---
translationOf: 37977921e788
title: Monitoring mit Prometheus und Grafana
description: Miss, was deine Anwendungen und Server tun, sieh es auf einem Dashboard und bekomm einen Alert, bevor deine Nutzenden ein Problem bemerken.
duration: 4 Stunden
tags:
  - Prometheus
  - Grafana
  - Monitoring
  - DevOps
objectives:
  - Erklären, wie Prometheus Metriken sammelt und was dir Metriken verraten, das Logs nicht verraten
  - Einer Anwendung Counter und Histogramme hinzufügen und Labels vermeiden, die explodieren
  - PromQL-Abfragen für Anfrageraten, Fehlerquoten und Perzentile schreiben
  - Alert-Regeln, Alertmanager und ein Grafana-Dashboard einrichten, die alle in Dateien festgehalten sind
prerequisites:
  - Der Kurs Docker-Grundlagen oder Erfahrung mit Docker Compose
  - Docker Desktop oder, unter Linux, Docker Engine
  - Grundkenntnisse im Umgang mit einem Terminal
---

# Monitoring mit Prometheus und Grafana

Deine Anwendung läuft. Aber ist sie gesund? Wie viele Anfragen beantwortet sie pro Sekunde, wie viele davon schlagen fehl, und wie lange brauchen die langsamen? Wenn du das erst erfährst, weil sich jemand verärgert bei dir meldet, überwachst du sie noch nicht.

**Prometheus** beantwortet diese Fragen mit Zahlen. Alle paar Sekunden sammelt es Messwerte von deinen Programmen und Servern und bewahrt sie als Zeitreihen auf. Du kannst sie abfragen, in **Grafana** grafisch darstellen und Regeln schreiben, die dich warnen, wenn etwas schiefgeht.

## So funktioniert dieser Kurs

Lies die Lektionen der Reihe nach. Alle bauen an einem kleinen Projekt, einem Ordner mit einer Docker-Compose-Datei, die von einem Container auf fünf anwächst. Jeden Schritt tippst du in dein eigenes Terminal, du brauchst also weder einen Server noch ein Cloud-Konto.

| Teil | Das machst du |
| --- | --- |
| [Warum Monitoring](modules/01-why-monitor.md) | Prometheus und einen Exporter starten und deine ersten Metriken lesen |
| [Eine Anwendung instrumentieren](modules/02-instrumenting-an-application.md) | Einer kleinen Node.js-App Counter und ein Histogramm hinzufügen |
| [Abfragen mit PromQL](modules/03-querying-with-promql.md) | Aus rohen Countern Raten, Quoten und Perzentile machen |
| [Alerts](modules/04-alerts.md) | Alert-Regeln schreiben und Benachrichtigungen mit Alertmanager verteilen |
| [Dashboards mit Grafana](modules/05-dashboards-with-grafana.md) | Eine Datenquelle und ein Dashboard aus Dateien bereitstellen |

Die Demo-Anwendung stammt aus derselben Welt wie [Docker-Grundlagen](../Docker/course.md): ein paar Zeilen Node.js in einem Container. Mach zuerst diesen Kurs, wenn Compose-Dateien neu für dich sind. JavaScript musst du nicht können, um mitzukommen.

## Das große Ganze

Prometheus *holt* sich die Daten: Es besucht jedes **Target** nach einem Zeitplan und liest dort eine Seite mit Zahlen. Alles andere ist darum herum gebaut:

```mermaid
flowchart LR
    Prom[Prometheus] -- scrapt /metrics --> App[Deine Anwendung]
    Prom -- scrapt /metrics --> Node[node_exporter]
    Prom -- ausgelöste Alerts --> AM[Alertmanager]
    AM -- Benachrichtigungen --> People[Chat, E-Mail, Pager]
    Grafana -- PromQL-Abfragen --> Prom
```

- Deine **Anwendung** und die **Exporter** veröffentlichen ihre aktuellen Zahlen auf einer HTTP-Seite, meist `/metrics`.
- **Prometheus** scrapt diese Seiten, speichert die Messwerte, beantwortet Abfragen und wertet Alert-Regeln aus.
- **Alertmanager** nimmt die Alerts entgegen, fasst sie zu Gruppen zusammen und entscheidet, wer benachrichtigt wird und wie.
- **Grafana** stellt Prometheus Fragen in dessen Abfragesprache PromQL und zeichnet die Antworten.

> [!NOTE]
> Der Kurs verwendet Prometheus 3.17, node_exporter 1.13, Alertmanager 0.35, Grafana 13.4 und prom-client 15.1. Die Ideen sind seit Jahren stabil, neuere Versionen sollten also genauso funktionieren.
