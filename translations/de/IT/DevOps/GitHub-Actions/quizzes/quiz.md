---
translationOf: 3f7c9f53c01a
title: Prüfe dein Wissen
description: Fünf Fragen zu Workflows, Jobs, Caching und der Matrix.
---

## Question 1

Wo sucht GitHub nach den Workflows eines Repositorys?

- [ ] In einer Datei `workflow.yml` im Hauptverzeichnis des Repositorys
- [ ] Im Tab **Actions**, wo du sie eintippst
- [x] In YAML-Dateien im Ordner `.github/workflows/`
- [ ] Im Abschnitt `scripts` von `package.json`

Explanation: Jede `.yml`- oder `.yaml`-Datei in `.github/workflows/` ist ein Workflow. Weil die Dateien im Repository liegen, werden sie wie der Rest deines Codes geprüft, versioniert und in Branches bearbeitet. Der Tab **Actions** zeigt nur die Läufe an.

## Question 2

Welche dieser Aussagen stimmen?

- [x] Die Schritte eines Jobs laufen nacheinander
- [x] Jobs laufen gleichzeitig, es sei denn, einer braucht (`needs`) einen anderen
- [ ] Jeder Schritt läuft auf einer frischen virtuellen Maschine
- [ ] Ein einzelner Schritt kann sowohl `uses:` als auch `run:` haben

Explanation: Ein frischer Runner wird für jeden **Job** gestartet, nicht für jeden Schritt, deshalb teilen sich die Schritte eines Jobs seine Dateien. Ein Schritt führt entweder mit `uses:` eine Action aus oder mit `run:` Befehle, nie beides.

## Question 3

Der Workflow verwendet `actions/setup-node` mit `cache: npm`. Was wird zu Beginn des nächsten Laufs wiederhergestellt?

- [ ] Der Ordner `node_modules`, sodass `npm ci` entfallen kann
- [x] Der Download-Cache von npm, sodass `npm ci` installiert, ohne die Pakete erneut herunterzuladen
- [ ] Die Ergebnisse des vorherigen Testlaufs

Explanation: `setup-node` speichert den Ordner zwischen, in dem npm heruntergeladene Pakete aufbewahrt, mit einem Hash von `package-lock.json` als Schlüssel. `npm ci` läuft trotzdem und baut `node_modules` von Grund auf neu, aber aus Dateien, die schon auf dem Runner liegen.

## Question 4

Wie viele Jobs startet diese Matrix?

```yaml
strategy:
  matrix:
    node-version: [24, 26]
    os: [ubuntu-latest, windows-latest]
```

- [ ] 2
- [x] 4
- [ ] 1, der jede Kombination nacheinander ausführt

Explanation: Eine Matrix erzeugt einen Job für jede Kombination ihrer Werte: Zwei Versionen auf zwei Systemen ergeben vier Jobs, und sie laufen nebeneinander.

## Question 5

Der Job `test` hat `needs: format`, und der Job `format` schlägt fehl. Was passiert mit `test`?

- [ ] Er läuft trotzdem, da seine eigenen Schritte nicht fehlgeschlagen sind
- [ ] Er wartet, bis jemand `format` erneut ausführt
- [x] Er wird übersprungen

Explanation: `needs` bedeutet „erst, nachdem dieser Job erfolgreich war“. Schlägt der benötigte Job fehl, wird der abhängige Job übersprungen und der Lauf als fehlgeschlagen markiert. Führst du die fehlgeschlagenen Jobs später erneut aus, starten beide wieder.
