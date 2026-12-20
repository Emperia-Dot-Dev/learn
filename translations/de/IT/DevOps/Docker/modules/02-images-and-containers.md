---
translationOf: 2889e03416ab
title: Images und Container
description: Der Lebenszyklus eines Containers, und wo seine Daten landen.
---

# Images und Container

Ein **Image** ist ein schreibgeschütztes Paket aus Dateien und ein wenig Konfiguration: welcher Befehl gestartet wird und welche Variablen gesetzt werden. Ein **Container** ist eine laufende Instanz eines Images.

Wenn du schon objektorientiert programmiert hast, kommt dir das Verhältnis bekannt vor. Das Image ist die Klasse, der Container ist das Objekt. Aus einem Image können beliebig viele Container entstehen.

## Der Lebenszyklus

```mermaid
stateDiagram-v2
    [*] --> Created: docker create
    Created --> Running: docker start
    [*] --> Running: docker run
    Running --> Exited: docker stop, oder der Prozess endet
    Exited --> Running: docker start
    Exited --> [*]: docker rm
```

Ein Container lebt genau so lange wie sein Hauptprozess. Endet dieser Prozess, stoppt der Container. Auf der Festplatte bleibt er aber bestehen, bis du ihn entfernst.

```bash
docker ps          # running containers
docker ps --all    # including the stopped ones
docker images      # images stored on this machine
```

## Ein Blick hinein

Drei Befehle beantworten die meisten Fragen zu einem Container, der sich merkwürdig verhält:

```bash
docker logs --follow web     # what is it printing?
docker exec -it web sh       # open a shell inside it
docker inspect web           # every detail, as JSON
```

`docker exec` startet einen *zusätzlichen* Prozess in einem laufenden Container. Wenn du diese Shell verlässt, läuft der Container weiter.

## Container sind Wegwerfware

Alles, was ein Container schreibt, landet in einer dünnen Schicht, die nur diesem einen Container gehört. Entfernst du den Container, verschwindet auch die Schicht.

Das ist so gewollt: Du kannst einen Container jederzeit wegwerfen und einen sauberen neuen starten. Es heißt aber auch, dass eine Datenbank einen anderen Platz für ihre Dateien braucht.

### Volumes

Ein **Volume** ist Speicherplatz, den Docker verwaltet und der jeden Container überdauert:

```bash
docker volume create pgdata
docker run --detach --name db \
  --env POSTGRES_PASSWORD=example \
  --volume pgdata:/var/lib/postgresql/data \
  postgres:17
```

Entferne den Container `db`, starte einen neuen mit demselben `--volume`, und die Daten sind noch da.

### Bind Mounts

Ein **Bind Mount** macht einen Ordner deines Rechners im Container sichtbar. Beim Entwickeln ist das ideal, weil Änderungen sofort ankommen:

```bash
docker run --rm --publish 8080:80 \
  --volume "$(pwd)/site:/usr/share/nginx/html:ro" \
  nginx:alpine
```

`:ro` macht den Ordner für den Container schreibgeschützt, und `--rm` entfernt den Container, sobald er stoppt.

> [!WARNING]
> `docker system prune --volumes` und `docker volume rm` löschen Daten endgültig. Sieh nach, was in einem Volume liegt, bevor du es entfernst.

## Probier es selbst

1. Starte den nginx-Container aus dem Beispiel zum Bind Mount mit einer eigenen `site/index.html`.
2. Ändere die Datei und lade die Seite neu.
3. Stoppe den Container und führe dann `docker ps --all` aus. Warum steht er nicht in der Liste?
