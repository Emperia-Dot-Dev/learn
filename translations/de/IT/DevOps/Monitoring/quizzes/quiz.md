---
translationOf: 8cd80ab92f3a
title: Prüfe dein Wissen
description: Fünf Fragen zu Metriken, Scraping, Metriktypen und Labels.
---

## Metriken oder Logs

Du willst einen Alert, wenn mehr als 2 % der Zahlungen fehlschlagen. Was sollte der Zahlungsdienst aufzeichnen?

- [x] Einen Counter für Zahlungen, mit einem Label für das Ergebnis
- [ ] Eine Logzeile für jede fehlgeschlagene Zahlung, mit der ID der Kundschaft
- [ ] Einen Trace jeder Zahlung

Explanation: „Wie viele, und wie viele sind fehlgeschlagen?“ ist eine Frage für Metriken. Ein Counter kostet gleich viel, egal wie viele Zahlungen es gibt, und Prometheus kann ihn alle paar Sekunden mit einem Schwellenwert vergleichen. Logzeilen helfen herauszufinden, *warum* eine Zahlung fehlgeschlagen ist, aber um sie zu zählen, musst du Text speichern und durchsuchen, der mit jeder Zahlung wächst.

## Ein Target fällt aus

Ein Target antwortet nicht mehr. Was zeichnet Prometheus auf?

- [ ] Nichts: Das Target muss das Problem selbst melden
- [x] Den Wert 0 in der Zeitreihe `up` dieses Targets
- [ ] Die letzten Werte der Metriken des Targets, bis es wieder da ist

Explanation: Prometheus holt sich die Daten selbst, also bemerkt es den fehlgeschlagenen Scrape und hält das Ergebnis in `up` fest. Die anderen Zeitreihen des Targets werden als veraltet markiert und verschwinden aus den Abfragen, statt alte Werte so anzuzeigen, als wären sie aktuell.

## Einen anderen Container scrapen

Mit welchem Target in `prometheus/prometheus.yml` kann Prometheus den Dienst `node-exporter` aus derselben Compose-Datei scrapen?

- [ ] `localhost:9100`
- [x] `node-exporter:9100`
- [ ] `http://localhost:9100/metrics`

Explanation: Im Prometheus-Container ist `localhost` Prometheus selbst. Im Compose-Netzwerk ist jeder Dienstname ein Hostname, das Target besteht also aus dem Dienstnamen und dem Port. Ein Target hat kein `http://` und keinen Pfad: `/metrics` ist der Standard.

## Counter oder Gauge

Welche davon sollten Counter sein?

- [x] Die Zahl der Anfragen, die seit dem Programmstart beantwortet wurden
- [x] Die Zahl der gesendeten Bytes
- [ ] Der belegte Arbeitsspeicher
- [ ] Die Zahl der Anfragen, die gerade beantwortet werden

Explanation: Ein Counter steigt nur, er passt also zu Dingen, die geschehen. Belegter Arbeitsspeicher und laufende Anfragen sinken auch wieder, deshalb sind sie Gauges, auch wenn es beim letzten um Anfragen geht.

## Labels

Welche Labels an `http_requests_total` könnten die Zahl der Zeitreihen explodieren lassen?

- [x] `user_id`
- [x] `url`, mit Pfad und Query-String, so wie angefragt
- [ ] `code`, der HTTP-Statuscode
- [ ] `method`, etwa `GET` oder `POST`

Explanation: Jede einzelne Kombination von Label-Werten ist eine eigene Zeitreihe. Statuscodes und Methoden haben eine Handvoll Werte. Benutzer-IDs und rohe URLs haben keine Grenze, denn mit jeder Person und jedem Bot, die eine neue Adresse ausprobieren, kommt eine Zeitreihe hinzu. Solche Details gehören in Logs.
