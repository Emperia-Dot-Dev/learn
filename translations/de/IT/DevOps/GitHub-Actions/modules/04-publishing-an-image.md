---
translationOf: ffe39ade6d49
title: Ein Image veröffentlichen
description: Veröffentliche ein Docker-Image in der GitHub Container Registry, sobald die Tests auf main bestehen, nur mit dem Token, das GitHub jedem Job gibt.
---

# Ein Image veröffentlichen

Bisher beantwortet der Workflow eine Frage: Ist diese Änderung gut? Continuous Delivery stellt die nächste: Wo ist der Build, den ich ausführen kann? In dieser Lektion veröffentlicht jeder Push auf `main`, der die Tests besteht, ein Docker-Image des Servers.

## Der Server und sein Dockerfile

Füge den Server aus Docker-Grundlagen hinzu, der jetzt die getestete Funktion verwendet, und das Dockerfile aus der Lektion [Ein Dockerfile schreiben](../../Docker/modules/03-writing-a-dockerfile.md). Kopiere auch die `.dockerignore` von dort, damit `node_modules` und `.git` nicht ins Image gelangen.

```js title="server.js"
import { createServer } from "node:http";
import { greet } from "./greet.js";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`${greet(process.env.HOSTNAME)}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

```dockerfile title="Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Bau und starte das Image einmal mit `docker build` und `docker run`, wie in jenem Kurs. Ein Dockerfile, das auf deinem Rechner fehlschlägt, schlägt auch auf dem Runner fehl, nur langsamer.

## Festlegen, wann welcher Job läuft

Füge den Auslösern Versions-Tags hinzu. Sie sind für die nächste Lektion gedacht, aber der Image-Job soll schon jetzt mit ihnen umgehen können:

```yaml title=".github/workflows/ci.yml"
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
```

Jedes Ereignis füllt den Kontext `github` mit anderen Werten:

| Was passiert ist | `github.event_name` | `github.ref` |
| --- | --- | --- |
| Ein Pull Request mit der Nummer 12 | `pull_request` | `refs/pull/12/merge` |
| Ein Push auf `main` | `push` | `refs/heads/main` |
| Ein Push des Tags `v1.0.0` | `push` | `refs/tags/v1.0.0` |

Ein Job mit `if:` läuft nur, wenn seine Bedingung wahr ist. Pull Requests müssen getestet, aber nie veröffentlicht werden, deshalb prüft der Image-Job `github.event_name == 'push'`. Ein Job, der nicht läuft, wird als übersprungen markiert, und das lässt den Lauf nicht fehlschlagen.

## Der Image-Job

Füge diesen Job in `ci.yml` unter `jobs:` hinzu:

```yaml title=".github/workflows/ci.yml"
  image:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

- Die GitHub Container Registry, `ghcr.io`, akzeptiert das eigene `GITHUB_TOKEN` des Jobs. Du musst also kein Passwort anlegen oder speichern. Das Token darf pushen, weil dieser Job `packages: write` verlangt. `contents: read` wird wiederholt, weil die Liste des Jobs die des Workflows ersetzt.
- `setup-buildx-action` richtet BuildKit ein, den Builder, den Docker für Builds in der CI empfiehlt.
- `metadata-action` ermittelt die Namen des Images. Ein Push auf `main` ergibt `main` sowie `sha-`, gefolgt vom kurzen Commit-Hash. Das Tag `v1.2.0` ergibt `1.2.0`, `latest` und das `sha-`-Tag. Außerdem schreibt die Action den Image-Namen in Kleinbuchstaben, was Docker verlangt und GitHub-Benutzernamen nicht garantieren.
- `id: meta` benennt den Schritt, damit ein späterer Schritt seine Ergebnisse als `steps.meta.outputs.tags` lesen kann.
- `build-push-action` baut das Dockerfile in `.` und pusht jedes Tag.

Nach dem ersten Push auf `main` erscheint das Image unter **Packages** in deinem Profil, verknüpft mit dem Repository. Prüfe seine Sichtbarkeit in den Einstellungen des Packages: Ein öffentliches Image kann jeder herunterladen, für ein privates ist eine Anmeldung nötig.

## Probier es selbst

1. Pushe auf `main` und öffne das Package. Welche Tags hat das Image?
2. Öffne einen Pull Request. Welche Jobs laufen, und welche werden übersprungen?
3. Entferne `packages: write` aus dem Image-Job und pushe auf `main`. Welcher Schritt schlägt jetzt fehl, und warum?

Als Nächstes: [ein Release deployen](05-deploying-a-release.md).
