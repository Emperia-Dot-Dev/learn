---
translationOf: 0bae0c6eeca9
title: Docker-Grundlagen
description: Verpacke eine Anwendung mit allem, was sie braucht, und führe sie auf jedem Rechner gleich aus.
duration: 3 Stunden
tags:
  - Docker
  - Container
  - DevOps
objectives:
  - Erklären, was ein Container ist und worin er sich von einer virtuellen Maschine unterscheidet
  - Container auf der Kommandozeile starten, untersuchen und stoppen
  - Ein Dockerfile schreiben, das ein kleines Image baut und den Cache gut nutzt
  - Eine Anwendung aus mehreren Containern mit Docker Compose beschreiben
prerequisites:
  - Grundkenntnisse im Umgang mit einem Terminal
  - Docker Desktop oder, unter Linux, Docker Engine
---

# Docker-Grundlagen

„Bei mir läuft es“ ist ein Witz, weil ihn alle schon erlebt haben. Der Code ist derselbe, aber die Version der Sprache, die Systembibliotheken oder eine Umgebungsvariable sind es nicht.

Docker löst das Problem, indem es den Code *zusammen mit* seiner Umgebung ausliefert. Du baust ein **Image** nur einmal, und jeder Rechner, der es ausführt, bekommt dieselben Dateien, dieselben Versionen und denselben Startbefehl.

## So funktioniert dieser Kurs

Lies die Lektionen beim ersten Mal der Reihe nach. Jede ist kurz und endet mit etwas, das du in deinem eigenen Terminal ausprobieren kannst. Beim Tippen der Befehle lernst du viel mehr als beim bloßen Lesen.

| Teil | Das machst du |
| --- | --- |
| [Einführung](modules/01-introduction.md) | Deinen ersten Container starten und verstehen, was dabei passiert ist |
| [Images und Container](modules/02-images-and-containers.md) | Den Lebenszyklus von Containern steuern und ihre Daten behalten |
| [Ein Dockerfile schreiben](modules/03-writing-a-dockerfile.md) | Deine eigene Anwendung verpacken |
| [Docker Compose](modules/04-docker-compose.md) | Mehrere Container als eine Anwendung ausführen |

Lass die [Befehlsübersicht](docker-command-reference.pdf) neben deinem Terminal offen. Sie passt auf eine Seite.

## Das große Ganze

Du tippst Befehle in den Docker-**Client**. Er schickt sie an den Docker-**Daemon**, ein Hintergrundprogramm, das die eigentliche Arbeit erledigt: Es baut Images, lädt sie aus einer **Registry** herunter und startet Container.

![Der Docker-Client schickt Befehle an den Docker-Daemon auf dem Host. Der Daemon lädt Images aus einer Registry und startet daraus Container.](docker-architecture.png)

> [!TIP]
> Prüfe vor dem Start, ob Docker bereit ist. `docker version` sollte einen Abschnitt *Client* und einen Abschnitt *Server* ausgeben. Fehlt *Server*, läuft der Daemon nicht.
