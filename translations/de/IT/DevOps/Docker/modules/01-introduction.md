---
translationOf: 35ca02ebd355
title: Einführung in Container
description: Was ein Container ist, was er nicht ist und wie du deinen ersten startest.
---

# Einführung in Container

Ein **Container** ist ein gewöhnlicher Prozess auf deinem Computer, mit einem Unterschied: Das Betriebssystem zeigt ihm eine eigene, private Sicht auf die Welt. Er hat seine eigenen Dateien, sein eigenes Netzwerk und seine eigene Prozessliste, und deine kann er nicht sehen.

## Container sind keine virtuellen Maschinen

Beide isolieren Software, aber auf verschiedenen Ebenen. Eine virtuelle Maschine bildet Hardware nach und startet ein komplettes Betriebssystem. Ein Container nutzt den Kernel mit, der ohnehin schon läuft.

| | Container | Virtuelle Maschine |
| --- | --- | --- |
| Isoliert | Einen Prozess | Einen ganzen Computer |
| Kernel | Mit dem Host geteilt | Ein eigener |
| Startet in | Meist unter einer Sekunde | Sekunden bis Minuten |
| Typische Größe | Megabytes | Gigabytes |

Weil der Kernel geteilt wird, brauchen Linux-Container einen Linux-Kernel. Unter macOS und Windows lässt Docker Desktop dafür unauffällig eine kleine virtuelle Linux-Maschine laufen.

## Deinen ersten Container starten

```bash
docker run hello-world
```

Docker gibt eine kurze Nachricht aus. Dahinter sind vier Dinge passiert:

```mermaid
sequenceDiagram
    participant You as Du
    participant Daemon as Docker-Daemon
    participant Hub as Docker Hub
    You->>Daemon: docker run hello-world
    Daemon->>Daemon: Ist das Image schon da? Nein.
    Daemon->>Hub: hello-world herunterladen
    Hub-->>Daemon: Schichten des Images
    Daemon->>You: Container starten, Ausgabe anzeigen
```

Führe denselben Befehl noch einmal aus. Diesmal wird nichts heruntergeladen, denn das Image liegt jetzt auf deinem Rechner.

## Etwas Nützlicheres

Ein Webserver ist ein besseres Beispiel, weil er dauerhaft läuft:

```bash
docker run --detach --publish 8080:80 --name web nginx:alpine
```

Öffne <http://localhost:8080>, und du solltest die Begrüßungsseite von nginx sehen. Stück für Stück:

- `--detach` lässt den Container im Hintergrund laufen und gibt dir dein Terminal zurück.
- `--publish 8080:80` verbindet Port 8080 auf deinem Rechner mit Port 80 im Container. Die Reihenfolge ist immer **Host:Container**.
- `--name web` gibt ihm einen Namen, mit dem du ihn später ansprechen kannst.
- `nginx:alpine` ist das Image: erst der Name, dann ein *Tag*, das eine Version auswählt.

Stoppe und entferne ihn, wenn du fertig bist:

```bash
docker stop web
docker rm web
```

> [!NOTE]
> Die Kurzformen der Optionen bewirken dasselbe: `docker run -d -p 8080:80 --name web nginx:alpine`. Dieser Kurs schreibt sie aus, bis sie dir vertraut sind.

## Probier es selbst

1. Starte den nginx-Container noch einmal, diesmal auf Port 3000 deines Rechners.
2. Starte einen *zweiten* nginx-Container auf Port 3001, ohne den ersten zu stoppen.
3. Worin müssen sich die beiden Befehle unterscheiden, und warum?

Als Nächstes: [was ein Image wirklich ist](02-images-and-containers.md).
