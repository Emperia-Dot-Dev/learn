---
translationOf: 86129d4a6b56
title: Docker Compose
description: Beschreibe eine Anwendung aus mehreren Containern in einer Datei und starte sie mit einem Befehl.
---

# Docker Compose

Echte Anwendungen bestehen aus Teilen: einem Webserver, einer Datenbank, vielleicht einem Cache. Jeden davon mit einem eigenen langen `docker run` zu starten, ist mühsam und fehleranfällig. **Compose** beschreibt den gesamten Aufbau in einer Datei.

## Eine Web-App und ihre Datenbank

```yaml title="compose.yaml"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:example@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: example
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:
```

Du kannst [diese Datei herunterladen](../compose.yaml) und anpassen. Führe dann in dem Ordner, in dem sie liegt, diese Befehle aus:

```bash
docker compose up --detach    # build, create and start everything
docker compose logs --follow  # combined logs
docker compose down           # stop and remove the containers
```

`down` behält benannte Volumes, die Datenbank bleibt also erhalten. Mit `--volumes` löschst du sie gleich mit.

## Container finden sich über ihren Namen

Sieh dir die Adresse in `DATABASE_URL` an: Der Host heißt dort nur `db`. Compose verbindet alle Dienste über ein privates Netzwerk, in dem **jeder Dienstname ein Hostname ist**.

Aus demselben Grund hat die Datenbank keinen Abschnitt `ports`. Der Web-Dienst erreicht sie über das private Netzwerk, und von außen muss niemand an sie heran.

> [!IMPORTANT]
> In einem Container bedeutet `localhost` *dieser Container*, nicht dein Rechner und auch nicht die anderen Dienste. `localhost` zu schreiben, wo ein Dienstname hingehört, ist der häufigste Fehler mit Compose.

## Warten, bis ein Dienst bereit ist

Ein gestarteter Container ist nicht unbedingt schon bereit. PostgreSQL braucht einen Moment, bis es Verbindungen annimmt. `healthcheck` sagt Docker, wie es das testen soll, und `condition: service_healthy` lässt `web` warten, bis der Test erfolgreich ist.

## Probier es selbst

1. Füge einen Dienst `cache` hinzu, der das Image `redis:8-alpine` verwendet.
2. Mit welchem Hostnamen und welchem Port würdest du dich vom Dienst `web` aus verbinden? Redis lauscht auf Port 6379.
3. Führe `docker compose down` aus und danach wieder `up`. Enthält die Datenbank ihre Daten noch?

Wenn du fertig bist, prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.
