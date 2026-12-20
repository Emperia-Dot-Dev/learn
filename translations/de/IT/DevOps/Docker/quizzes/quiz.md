---
translationOf: a86b9f4e50a8
title: Prüfe dein Wissen
description: Fünf Fragen zu Images, Containern und alltäglichen Befehlen.
---

## Question 1

Was ist Docker?

- [ ] Eine Programmiersprache
- [x] Eine Container-Plattform
- [ ] Ein Betriebssystem
- [ ] Eine Datenbank

Explanation: Docker baut und verteilt Anwendungen und führt sie in Containern aus.

## Question 2

Welcher Befehl listet die laufenden Container auf?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker build`
- [ ] `docker pull`

Explanation: `docker ps` zeigt nur laufende Container. Mit `--all` siehst du auch die gestoppten.

## Question 3

Du startest einen Container mit `--publish 8080:80`. Welche Adresse öffnest du im Browser auf deinem eigenen Rechner?

- [x] `http://localhost:8080`
- [ ] `http://localhost:80`
- [ ] `http://localhost:8080:80`

Explanation: Die Reihenfolge ist **Host:Container**. Port 8080 auf deinem Rechner wird an Port 80 im Container weitergeleitet.

## Question 4

Ein Container hat Dateien in sein eigenes Dateisystem geschrieben. Du entfernst ihn mit `docker rm`. Was passiert mit den Dateien?

- [ ] Sie werden in ein Volume verschoben
- [ ] Sie bleiben im Image
- [x] Sie werden mit dem Container gelöscht

Explanation: Die beschreibbare Schicht gehört zum Container. Verwende ein Volume für alles, was ihn überdauern soll.

## Question 5

Was gilt für Container, aber **nicht** für virtuelle Maschinen?

- [x] Sie nutzen den Kernel des Hosts mit
- [x] Sie starten meist in weniger als einer Sekunde
- [ ] Sie isolieren Software vom Host
- [ ] Sie starten ihr eigenes Betriebssystem

Explanation: Beide isolieren Software. Aber nur Container kommen dabei ohne einen eigenen Kernel aus, und genau das macht sie schnell und klein.
